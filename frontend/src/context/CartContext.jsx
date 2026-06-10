import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user, authenticatedFetch } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch the cart details from the backend
  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await authenticatedFetch(`${API_BASE_URL}/api/cart/`);
      if (!response.ok) {
        throw new Error('Failed to fetch cart');
      }
      const data = await response.json();
      setCart(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError('Could not load your shopping cart.');
    } finally {
      setLoading(false);
    }
  };

  // Add an item to the cart
  const addToCart = async (productId) => {
    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/api/cart/add/`, {
        method: 'POST',
        body: JSON.stringify({ product_id: productId }),
      });

      if (!response.ok) {
        throw new Error('Failed to add item to cart');
      }

      const data = await response.json();
      // Update our global state with the updated cart returned by the backend
      setCart(data.cart);
    } catch (err) {
      console.error('Error adding to cart:', err);
      alert('Could not add item to cart. Please try again.');
    }
  };

  // Remove an item from the cart
  const removeFromCart = async (itemId) => {
    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/api/cart/remove/`, {
        method: 'POST',
        body: JSON.stringify({ item_id: itemId }),
      });

      if (!response.ok) {
        throw new Error('Failed to remove item');
      }

      const data = await response.json();
      // Update our global state with the updated cart returned by the backend
      setCart(data.cart);
    } catch (err) {
      console.error('Error removing item:', err);
      alert('Could not remove item. Please try again.');
    }
  };

  // Update item quantity (+/-)
  const updateQuantity = async (itemId, action) => {
    const currentItem = cart?.items?.find((item) => item.id === itemId);
    if (!currentItem) return;

    const currentQuantity = currentItem.quantity;
    const newQuantity = action === 'increase' ? currentQuantity + 1 : currentQuantity - 1;

    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/api/cart/update/`, {
        method: 'POST',
        body: JSON.stringify({ item_id: itemId, quantity: newQuantity }),
      });

      if (!response.ok) {
        throw new Error('Failed to update quantity');
      }

      const data = await response.json();
      // Update our global state with the updated cart returned by the backend
      setCart(data.cart);
    } catch (err) {
      console.error('Error updating quantity:', err);
      alert('Could not update quantity. Please try again.');
    }
  };

  // Re-fetch cart dynamically whenever the user logs in or logs out
  useEffect(() => {
    fetchCart();
  }, [user]);

  // Compute total unique items in cart for navigation badge
  const cartItemCount = cart?.items?.reduce((count, item) => count + item.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        fetchCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        cartItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to consume the Cart Context easily
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
