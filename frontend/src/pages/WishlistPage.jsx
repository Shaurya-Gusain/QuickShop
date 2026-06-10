import { useState } from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { wishlist, loading: wishlistLoading, error, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [addingIds, setAddingIds] = useState({});
  const { theme } = useTheme();

  const handleAddToCart = async (productId) => {
    setAddingIds((prev) => ({ ...prev, [productId]: true }));
    await addToCart(productId);
    setTimeout(() => {
      setAddingIds((prev) => ({ ...prev, [productId]: false }));
    }, 800);
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        {theme === 'retro' ? (
          <p className="retro-blink font-mono text-xl text-black font-bold uppercase tracking-wider">CHECKING AUTHORIZATION...</p>
        ) : (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-black text-lg font-bold uppercase tracking-wider animate-pulse">Checking authorization...</p>
          </>
        )}
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (wishlistLoading && wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        {theme === 'retro' ? (
          <p className="retro-blink font-mono text-xl text-black font-bold uppercase tracking-wider">LOADING WISHLIST DATA...</p>
        ) : (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-black text-lg font-bold uppercase tracking-wider animate-pulse">Loading your wishlist...</p>
          </>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-left">
        <div className="dynamic-card p-1 mb-8 max-w-md">
          {theme === 'retro' && (
            <div className="bg-[#ff0000] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none">
              <span>ERROR</span>
              <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px]">X</div>
            </div>
          )}
          <div className="dynamic-card-inner p-6 bg-white text-left select-none">
            <p className="text-lg font-black uppercase text-black">Error loading wishlist</p>
            <p className="text-sm font-semibold uppercase text-black mt-1 font-mono">{error}</p>
          </div>
        </div>
        <Link to="/" className="dynamic-btn-primary py-2.5 px-6 text-xs no-underline font-bold">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
      {/* Header section with back link */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 select-none ${theme === 'retro' ? '' : 'border-b-4 border-black mb-8'}`}>
        <h1 className="text-3xl font-black text-black uppercase tracking-tight flex items-center gap-3">
          <svg className="w-8 h-8 text-black shrink-0" fill="black" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <span>My Wishlist</span>
        </h1>
        <Link to="/" className="dynamic-btn-secondary text-xs font-bold uppercase px-4 py-2.5 no-underline">
          &larr; Back to Catalog
        </Link>
      </div>
      {theme === 'retro' && <div className="hr-groove mb-8" />}

      {wishlist.length === 0 ? (
        /* Empty State */
        <div className="max-w-xl mx-auto px-4 py-16 mt-8 select-none">
          <div className="dynamic-card p-1 text-center">
            {theme === 'retro' && (
              <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
                <span>WISHLIST STATUS</span>
              </div>
            )}
            <div className="dynamic-card-inner p-10 bg-white flex flex-col items-center">
              <div className={`w-20 h-20 flex items-center justify-center mx-auto mb-6 ${
                theme === 'retro'
                  ? 'border-2 [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf] bg-[#c0c0c0]'
                  : 'bg-gray-50 border-2 border-black shadow-[3px_3px_0px_0px_#000]'
              }`}>
                <svg className="w-10 h-10 text-black fill-current" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-black uppercase tracking-tight mb-2">Your wishlist is empty</h2>
              <p className="text-gray-500 font-bold uppercase text-xs mb-8 max-w-sm mx-auto leading-relaxed">
                Save products you like here to purchase them later. Start exploring our catalog now!
              </p>
              <Link to="/" className="dynamic-btn-primary py-3.5 px-8 text-sm no-underline inline-block font-bold">
                Explore Products
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* Wishlist Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((item) => {
            const product = item.product;
            if (!product) return null;

            const imageUrl = product.image && !product.image.startsWith('http')
              ? `${API_BASE_URL}${product.image}`
              : product.image;

            const price = parseFloat(product.price) || 0;
            const isAdding = addingIds[product.id] || false;

            return (
              <div
                key={item.id}
                className="dynamic-card flex flex-col justify-between relative group p-1 select-none"
              >
                {theme === 'retro' && (
                  <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
                    <span className="truncate max-w-[80%] uppercase font-black font-sans">{product.name}</span>
                  </div>
                )}
                
                <div className="dynamic-card-inner p-3 flex-grow flex flex-col justify-between bg-white relative">
                  {/* Remove button (Heart icon) overlay top-right */}
                  <button
                    onClick={() => removeFromWishlist(item.id)}
                    className={`absolute top-2 right-2 z-10 p-1.5 cursor-pointer transition-all ${
                      theme === 'retro'
                        ? 'border-2 [border-color:#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf] bg-[#c0c0c0] text-black active:[border-color:#808080_#fff_#fff_#808080] active:translate-x-[1px] active:translate-y-[1px]'
                        : 'border-2 border-black bg-white text-black hover:bg-black hover:text-white'
                    }`}
                    title="Remove from wishlist"
                  >
                    <svg
                      className="w-4 h-4 fill-black stroke-black"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </button>

                  {/* Product Detail Link Wrapper */}
                  <Link to={`/product/${product.id}`} className="no-underline flex flex-col h-full">
                    {/* Product Image */}
                    <div className={`w-full aspect-[4/3] bg-gray-50 overflow-hidden shrink-0 mb-3 border-2 ${
                      theme === 'retro'
                        ? '[border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]'
                        : 'border-black'
                    }`}>
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-bold uppercase select-none font-mono">
                          No Image
                        </div>
                      )}
                    </div>

                    {/* Product Meta */}
                    <div className="flex-1 flex flex-col justify-between text-left">
                      <div>
                        {product.category && (
                          <div className="mb-2">
                            <span className="dynamic-badge text-[9px] py-0.5">
                              {product.category.name}
                            </span>
                          </div>
                        )}
                        <h2 className="text-base font-black text-black uppercase tracking-tight line-clamp-2 leading-tight">
                          {product.name}
                        </h2>
                      </div>
                    </div>
                  </Link>

                  {/* Add to Cart & Price Row */}
                  <div className="mt-4">
                    {theme === 'retro' ? (
                      <div className="hr-groove mb-3" />
                    ) : (
                      <div className="border-t-2 border-black pt-3 mb-3" />
                    )}
                    <div className="flex justify-between items-baseline mb-3 font-semibold text-xs uppercase">
                      <span className="text-gray-505 font-mono">Price</span>
                      <span className="text-lg font-extrabold text-black font-mono">
                        ₹{price.toFixed(2)}
                      </span>
                    </div>
                    <button
                      onClick={() => handleAddToCart(product.id)}
                      disabled={isAdding}
                      className="w-full dynamic-btn-primary py-2.5 text-xs font-bold font-sans animate-none"
                    >
                      {isAdding ? '✓ Added!' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default WishlistPage;
