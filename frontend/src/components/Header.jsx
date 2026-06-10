import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';

function Header() {
  const { cartItemCount } = useCart();
  const { user, logout } = useAuth();
  const { wishlist } = useWishlist();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className={`${theme === 'retro' ? 'bg-[#c0c0c0] border-b-2 [border-color:#808080] [box-shadow:0_2px_0_#fff]' : 'bg-white border-b-4 border-black'} sticky top-0 z-50 select-none`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Site Title / Logo */}
        <Link to="/" className="flex items-center gap-2 text-xl font-black text-black tracking-tighter uppercase no-underline">
          <svg className="w-6 h-6 text-black shrink-0" fill="none" stroke="currentColor" strokeWidth="3.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span className="tracking-tight font-black">QuickShop</span>
        </Link>

        {/* Navigation & Cart & Auth Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <span className={`text-xs font-bold text-black px-3 py-1.5 bg-white ${theme === 'retro' ? 'border-2 [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]' : 'border-2 border-black'}`}>
                HI, {user.username.toUpperCase()}
              </span>
              <Link
                to="/orders"
                className="dynamic-btn-secondary text-xs font-bold uppercase px-3 py-1.5 no-underline"
              >
                My Orders
              </Link>
              <button
                onClick={logout}
                className="dynamic-btn-secondary text-xs font-bold uppercase px-3 py-1.5"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="dynamic-btn-primary text-xs font-bold uppercase px-4 py-2 no-underline"
            >
              Sign In
            </Link>
          )}

          {/* Theme Switcher Button */}
          <button
            onClick={toggleTheme}
            className={`relative flex items-center justify-center p-2 cursor-pointer transition-all ${
              theme === 'retro'
                ? 'border-2 [border-color:#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf] bg-[#c0c0c0] text-black active:[border-color:#808080_#fff_#fff_#808080] active:translate-x-[1px] active:translate-y-[1px]'
                : 'border-2 border-black bg-white hover:bg-black text-black hover:text-white'
            }`}
            aria-label="Toggle Theme"
            title="Toggle Retro/Brutalist Theme"
          >
            <svg
              className="w-5 h-5 text-current"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>

          {/* Wishlist Link */}
          {user && (
            <Link
              to="/wishlist"
              className={`relative flex items-center justify-center p-2 transition-all ${
                theme === 'retro'
                  ? 'border-2 [border-color:#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf] bg-[#c0c0c0] text-black active:[border-color:#808080_#fff_#fff_#808080] active:translate-x-[1px] active:translate-y-[1px]'
                  : 'border-2 border-black bg-white hover:bg-black text-black hover:text-white'
              }`}
              aria-label="View Wishlist"
            >
              <svg
                className="w-5 h-5 text-current"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              {wishlist.length > 0 && (
                <span className={`absolute -top-2 -right-2 w-5.5 h-5.5 flex items-center justify-center text-[9px] font-black ${
                  theme === 'retro'
                    ? 'bg-yellow-300 text-black border border-black'
                    : 'bg-black text-white border-2 border-white'
                }`}>
                  {wishlist.length}
                </span>
              )}
            </Link>
          )}

          {/* Cart Link */}
          <Link
            to="/cart"
            className={`relative flex items-center justify-center p-2 transition-all ${
              theme === 'retro'
                ? 'border-2 [border-color:#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf] bg-[#c0c0c0] text-black active:[border-color:#808080_#fff_#fff_#808080] active:translate-x-[1px] active:translate-y-[1px]'
                : 'border-2 border-black bg-white hover:bg-black text-black hover:text-white'
            }`}
            aria-label="View Cart"
          >
            <svg
              className="w-5 h-5 text-current"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            {cartItemCount > 0 && (
              <span className={`absolute -top-2 -right-2 w-5.5 h-5.5 flex items-center justify-center text-[9px] font-black ${
                theme === 'retro'
                  ? 'bg-yellow-300 text-black border border-black'
                  : 'bg-black text-white border-2 border-white'
              }`}>
                {cartItemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
