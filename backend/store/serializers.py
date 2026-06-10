from rest_framework import serializers
from .models import Product, Category, CartItem, Cart, Order, OrderItem, WishList, Review
from django.contrib.auth.models import User

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"

class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only = True)

    class Meta:
        model = Product
        fields = '__all__'

class CartItemSerializer(serializers.ModelSerializer):
    # product = ProductSerializer(read_only=True)
    product_name=serializers.CharField(source='product.name', read_only=True)
    product_image=serializers.ImageField(source='product.image', read_only=True)
    product_price=serializers.ReadOnlyField(source='product.price')
    class Meta:
        model = CartItem
        fields = '__all__'

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.ReadOnlyField(source="subtotal")
    class Meta:
        model = Cart
        fields = '__all__'

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']
    
class RegisterSerializer(serializers.ModelSerializer):
    password= serializers.CharField(write_only=True)
    password2= serializers.CharField(write_only=True)
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2']
    
    def validate(self, data):
        password = data.get('password')
        password2 = data.get('password2')
        if password != password2:
            raise serializers.ValidationError({'error':'password do not match'})
        return data 
    
    def create(self, validated_data):
        username = validated_data['username']
        email = validated_data.get('email')
        password = validated_data['password']
        user = User.objects.create_user(username=username, email=email, password=password)
        return user

class OrderItemSerializer(serializers.ModelSerializer):
    product_name= serializers.CharField(source='product.name', read_only=True)
    product_image=serializers.ImageField(source='product.image', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product_name', 'product_image', 'quantity', 'price']
        

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True,source='orderitem_set')
    class Meta:
        model = Order
        fields = ['id','created_at','total_amount','items']


class WishListSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    class Meta:
        model = WishList
        fields = '__all__'


class WishlistAddSerializer(serializers.ModelSerializer):
    class Meta:
        model = WishList
        fields = ['product']

    def validate(self, data):
        user = self.context['request'].user
        if WishList.objects.filter(user=user, product=data['product']).exists():
            raise serializers.ValidationError("this product is already in your wishlist")
        return data

    def create(self, validated_data):
        user = self.context['request'].user
        return WishList.objects.create(user=user,**validated_data)


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    class Meta:
        model = Review
        fields = ['id','username','rating','comment','added_at']

class ReviewAddSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['rating','comment']
    def validate_rating(self, value):
        if value not in [1,2,3,4,5]:
            raise serializers.ValidationError({"error":"rating must be between 1 to 5"})
        return value
    def create(self,validated_data):
        user = self.context['request'].user
        product = self.context['product']
        return Review.objects.create(user=user,product=product,**validated_data)