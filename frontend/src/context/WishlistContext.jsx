import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const { user, authenticatedFetch } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch the wishlist items from the backend
  const fetchWishlist = async () => {
    if (!user) {
      setWishlist([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const response = await authenticatedFetch(`${API_BASE_URL}/api/wishlist/`);
      if (!response.ok) {
        throw new Error('Failed to fetch wishlist');
      }
      const data = await response.json();
      setWishlist(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching wishlist:', err);
      setError('Could not load your wishlist.');
    } finally {
      setLoading(false);
    }
  };

  // Add an item to the wishlist
  const addToWishlist = async (productId) => {
    if (!user) return false;
    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/api/wishlist/add/`, {
        method: 'POST',
        body: JSON.stringify({ product: productId }),
      });

      if (!response.ok) {
        throw new Error('Failed to add item to wishlist');
      }

      // Re-fetch wishlist to get full product metadata and the generated wishlist item ID
      await fetchWishlist();
      return true;
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      return false;
    }
  };

  // Remove an item from the wishlist using the WishList record's ID
  const removeFromWishlist = async (wishlistItemId) => {
    if (!user) return false;
    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/api/wishlist/remove/${wishlistItemId}/`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to remove item from wishlist');
      }

      // Optimistically update local state for a snappy user experience
      setWishlist((prev) => prev.filter((item) => item.id !== wishlistItemId));
      return true;
    } catch (err) {
      console.error('Error removing from wishlist:', err);
      return false;
    }
  };

  // Helper check to see if a specific product ID is wishlisted
  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.product?.id === productId);
  };

  // Toggle wishlist state for a product
  const toggleWishlist = async (productId) => {
    if (!user) {
      return { success: false, requireAuth: true };
    }

    const existingItem = wishlist.find((item) => item.product?.id === productId);
    if (existingItem) {
      const success = await removeFromWishlist(existingItem.id);
      return { success, action: 'removed' };
    } else {
      const success = await addToWishlist(productId);
      return { success, action: 'added' };
    }
  };

  // Automatically fetch/clear wishlist whenever user changes
  useEffect(() => {
    fetchWishlist();
  }, [user]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        error,
        fetchWishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
