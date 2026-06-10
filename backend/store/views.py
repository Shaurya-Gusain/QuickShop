from django.db import transaction
from rest_framework.response import Response
from rest_framework.decorators import api_view,permission_classes
from django.contrib.auth.models import User
from rest_framework.permissions import AllowAny,IsAuthenticated
from rest_framework import status
from .models import Product, Category, Cart, CartItem, Order, OrderItem, WishList, Review
from .serializers import ProductSerializer, CategorySerializer, CartSerializer, UserSerializer, RegisterSerializer, OrderSerializer, WishListSerializer, WishlistAddSerializer,ReviewSerializer,ReviewAddSerializer


def _get_or_create_cart(request):
    """
    Helper function to safely retrieve or create the active cart.
    If the user is authenticated, retrieves/creates the cart for request.user.
    Additionally, it merges any items from the guest cart (user=None) into the 
    authenticated user's cart and clears the guest cart.
    Otherwise, retrieves/creates a guest cart (user=None).
    """
    if request.user.is_authenticated:
        user_cart = Cart.objects.filter(user=request.user).first()
        if not user_cart:
            user_cart = Cart.objects.create(user=request.user)
            
        # Merge guest cart if it exists and has items
        guest_cart = Cart.objects.filter(user=None).first()
        if guest_cart and guest_cart.items.exists():
            for item in guest_cart.items.all():
                # Check if this product already exists in the user's cart
                user_item, created = CartItem.objects.get_or_create(cart=user_cart, product=item.product)
                if not created:
                    user_item.quantity += item.quantity
                else:
                    user_item.quantity = item.quantity
                user_item.save()
            # Clear items from the guest cart
            guest_cart.items.all().delete()
            
        return user_cart
    else:
        cart = Cart.objects.filter(user=None).first()
        if not cart:
            cart = Cart.objects.create(user=None)
        return cart


@api_view(['GET'])
def get_products(request):
    products = Product.objects.all()
    search = request.query_params.get('search', None)
    if search:
        products = products.filter(name__icontains=search)

    category_id = request.query_params.get('category', None)
    if category_id:
        products = products.filter(category__id=category_id)
    
    serializer = ProductSerializer(products, many=True, context={"request": request})
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
def get_product(request, id):
    """
    Retrieve details of a specific product by its ID.
    Returns 404 if the product does not exist.
    """
    try:
        product = Product.objects.get(id=id)
        serializer = ProductSerializer(product, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)
    except (Product.DoesNotExist, ValueError):
        return Response({
            "detail": "Product not found"
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
def get_categories(request):
    """
    Retrieve a list of all product categories.
    """
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
def get_cart(request):
    """
    Retrieve the current guest or authenticated user's cart.
    If no cart exists, one is created automatically.
    """
    cart = _get_or_create_cart(request)
    serializer = CartSerializer(cart)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
def add_to_cart(request):
    """
    Add a product to the guest or authenticated user's cart.
    Expects 'product_id' in the POST request body.
    Increments quantity if the product is already in the cart.
    """
    product_id = request.data.get('product_id')
    if not product_id:
        return Response({"detail": "product_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        product = Product.objects.get(id=product_id)
    except (Product.DoesNotExist, ValueError):
        return Response({"detail": "Product not found"}, status=status.HTTP_404_NOT_FOUND)
        
    cart = _get_or_create_cart(request)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)
    if not created:
        item.quantity += 1
        item.save()
        
    return Response({
        "message": "Item added to cart", 
        "cart": CartSerializer(cart).data
    }, status=status.HTTP_200_OK) 


@api_view(['POST'])
def update_cart_quantity(request):
    """
    Update the quantity of a specific item in the cart.
    Expects 'item_id' and 'quantity' in the POST request body.
    Deletes the item if quantity is set to less than 1.
    """
    item_id = request.data.get('item_id')
    quantity = request.data.get('quantity')
    
    if not item_id or quantity is None:
        return Response({'error': 'item_id and quantity are required'}, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        quantity = int(quantity)
    except (ValueError, TypeError):
        return Response({'error': 'quantity must be an integer'}, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        item = CartItem.objects.get(id=item_id)
        
        # Ensure the cart item belongs to the current user (guest or authenticated)
        expected_user = request.user if request.user.is_authenticated else None
        if item.cart and item.cart.user != expected_user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
            
        cart = item.cart
        if cart is None:
            cart = _get_or_create_cart(request)
            item.cart = cart
            item.save()
            
        if quantity < 1:
            item.delete()
        else:
            item.quantity = quantity
            item.save()
    except (CartItem.DoesNotExist, ValueError):
        return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
        
    return Response({
        "message": "Cart quantity updated successfully", 
        "cart": CartSerializer(cart).data 
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
def remove_from_cart(request):
    """
    Remove a specific item from the cart.
    Expects 'item_id' in the POST request body.
    """
    item_id = request.data.get('item_id')
    if not item_id:
        return Response({"detail": "item_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        item = CartItem.objects.get(id=item_id)
        
        # Ensure the cart item belongs to the current user (guest or authenticated)
        expected_user = request.user if request.user.is_authenticated else None
        if item.cart and item.cart.user != expected_user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
            
        cart = item.cart
        if cart is None:
            cart = _get_or_create_cart(request)
        item.delete()
    except (CartItem.DoesNotExist, ValueError):
        cart = _get_or_create_cart(request)
        
    return Response({
        'message': 'Item removed from cart',
        'cart': CartSerializer(cart).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    """
    Create a new order from the items in the guest cart.
    Expects 'name', 'address', and 'phone' in the POST request body.
    Clears the cart upon successful order placement.
    Uses an atomic transaction to ensure data integrity.
    """
    try:
        data = request.data
        name = data.get('name')
        address = data.get('address')
        phone = data.get('phone')
        payment_method = data.get('payment_method', 'COD')

        if not name or not address or not phone:
            return Response(
                {'error': 'Name, address, and phone are required for delivery'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart = Cart.objects.filter(user=request.user).first()
        if not cart or not cart.items.exists():
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Using Decimal objects directly from subtotal to avoid floating-point precision issues
        total = sum(item.subtotal for item in cart.items.all())

        with transaction.atomic():
            order = Order.objects.create(
                user=request.user,
                total_amount=total,
            )

            for item in cart.items.all():
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    price=item.product.price
                )

            # Clear all items from the cart
            cart.items.all().delete()
            
    except Exception as e:
        return Response(
            {'error': f'Failed to create order: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    return Response({
        "message": "Order created successfully",
        "order_id": order.id,
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_order(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_wishlist(request):
    queryset = WishList.objects.filter(user=request.user)
    serializer = WishListSerializer(queryset, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_wishlist(request):
    serializer = WishlistAddSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_from_wishlist(request, item_id):
    try:
        item = WishList.objects.get(id=item_id, user=request.user)
    except WishList.DoesNotExist:
        return Response({'error': 'item not found'}, status=status.HTTP_404_NOT_FOUND)
    
    item.delete()
    return Response({'message': 'removed from wishlist'}, status=status.HTTP_200_OK)


# @api_view(['GET'])
# @permission_classes([AllowAny])
# def get_reviews(request, product_id):
#     reviews = Review.objects.filter(product=product_id)
#     serializer = ReviewSerializer(reviews, many=True)
#     return Response(serializer.data, status=status.HTTP_200_OK)

# @api_view(['POST'])
# @permission_classes([IsAuthenticated])
# def add_review(request, product_id):
#     try:
#         product = Product.objects.get(id=product_id)
#     except Product.DoesNotExist:
#         return Response({'error': 'product not found'}, status=status.HTTP_404_NOT_FOUND)
    
#     serializer = ReviewAddSerializer(data=request.data, context={'request': request, 'product': product})
#     if serializer.is_valid():
#         serializer.save()
#         return Response({'message': 'review added'}, status=status.HTTP_201_CREATED)
#     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_reviews(request, product_id):
    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)
    
    reviews = Review.objects.filter(product_id = product_id)
    serializer = ReviewSerializer(reviews, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_review(request, product_id):
    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({'error': 'product not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = ReviewAddSerializer(data=request.data, context={'request': request, 'product':product})
    if serializer.is_valid():
        serializer.save()
        return Response({'message': 'review added'}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_review(request, review_id):
    try:
        review = Review.objects.get(id=review_id)
    except Review.DoesNotExist:
        return Response({'error': 'review not found'}, status=status.HTTP_404_NOT_FOUND)
    if review.user != request.user:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    review.delete()
    return Response({'message': 'Review deleted successfully'}, status=status.HTTP_200_OK)