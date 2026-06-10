import { Link, useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { theme } = useTheme();

  if (!product) return null;

  const isWishlisted = isInWishlist(product.id);

  // Format the image source dynamically by prepending API_BASE_URL if it is relative
  const imageUrl = product.image && !product.image.startsWith('http')
    ? `${API_BASE_URL}${product.image}`
    : product.image;

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await toggleWishlist(product.id);
    if (result?.requireAuth) {
      navigate('/login');
    }
  };

  return (
    <Link to={`/product/${product.id}`} className="no-underline block h-full">
      <div className="dynamic-card h-full flex flex-col justify-between relative group p-1 select-none">
        {theme === 'retro' && (
          <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
            <span className="truncate max-w-[80%] uppercase font-black font-sans">{product.name}</span>
          </div>
        )}
        <div className="dynamic-card-inner p-3 flex-grow flex flex-col justify-between bg-white">
          <div>
            <div className="relative mb-3 overflow-hidden border-2 border-black rounded-none aspect-[4/3] bg-gray-50">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-bold uppercase select-none">
                  No Image
                </div>
              )}
              <button
                onClick={handleWishlistClick}
                className={`absolute top-2 right-2 p-1.5 cursor-pointer z-10 transition-all ${
                  theme === 'retro'
                    ? 'border-2 [border-color:#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf] bg-[#c0c0c0] text-black active:[border-color:#808080_#fff_#fff_#808080] active:translate-x-[1px] active:translate-y-[1px]'
                    : 'border-2 border-black bg-white text-black hover:bg-black hover:text-white'
                }`}
                title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <svg
                  className={`w-4 h-4 transition-all duration-100 ${
                    isWishlisted
                      ? 'fill-black stroke-black'
                      : 'fill-none stroke-current'
                  }`}
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                >
                  <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
            <h2 className="text-base font-black text-black uppercase tracking-tight text-left line-clamp-2 leading-tight">
              {product.name}
            </h2>
          </div>
          {theme === 'retro' ? <div className="hr-groove mt-3" /> : <div className="mt-3 pt-2 border-t-2 border-black" />}
          <div className="flex justify-between items-baseline">
            <span className="text-sm font-bold uppercase text-gray-500 font-mono">Price</span>
            <span className="text-lg font-extrabold text-black font-mono">₹{parseFloat(product.price).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;