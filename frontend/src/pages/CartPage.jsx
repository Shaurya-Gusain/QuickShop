import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function CartPage() {
  const { cart, loading, error, updateQuantity, removeFromCart } = useCart();
  const { theme } = useTheme();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        {theme === 'retro' ? (
          <p className="retro-blink font-mono text-xl text-black font-bold uppercase tracking-wider">LOADING CART DATA...</p>
        ) : (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-black text-lg font-bold uppercase tracking-wider animate-pulse">Loading your shopping cart...</p>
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
            <p className="text-lg font-black uppercase text-black">Error loading cart</p>
            <p className="text-sm font-semibold uppercase text-black mt-1 font-mono">{error}</p>
          </div>
        </div>
        <Link to="/" className="dynamic-btn-primary py-2.5 px-6 text-xs no-underline font-bold">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const items = cart?.items || [];
  const grandTotal = cart?.total || 0;

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 mt-12 select-none">
        <div className="dynamic-card p-1">
          {theme === 'retro' && (
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none">
              <span>SHOPPING CART</span>
              <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px]">X</div>
            </div>
          )}
          <div className="dynamic-card-inner p-10 bg-white flex flex-col items-center">
            <div className={`w-20 h-20 flex items-center justify-center mx-auto mb-6 ${
              theme === 'retro'
                ? 'border-2 [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf] bg-[#c0c0c0]'
                : 'bg-gray-50 border-2 border-black shadow-[3px_3px_0px_0px_#000]'
            }`}>
              <svg className="w-10 h-10 text-black" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h2 className="text-2xl font-black text-black uppercase tracking-tight mb-2">Your cart is empty</h2>
            <p className="text-gray-600 font-bold uppercase text-xs mb-8">Looks like you haven't added anything to your cart yet.</p>
            <Link to="/" className="dynamic-btn-primary py-3.5 px-8 text-sm no-underline font-bold">
              Start Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 select-none ${theme === 'retro' ? '' : 'border-b-4 border-black mb-8'}`}>
        <h1 className="text-3xl font-black text-black uppercase tracking-tight">
          Shopping Cart
        </h1>
        <Link to="/" className="dynamic-btn-secondary text-xs font-bold uppercase px-4 py-2.5 no-underline">
          &larr; Continue Shopping
        </Link>
      </div>
      {theme === 'retro' && <div className="hr-groove mb-8" />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-5">
          {items.map((item) => {
            const imageUrl = item.product_image && !item.product_image.startsWith('http')
              ? `${API_BASE_URL}${item.product_image}`
              : item.product_image;

            const price = parseFloat(item.product_price) || 0;
            const subtotal = (price * item.quantity).toFixed(2);

            return (
              <div
                key={item.id}
                className={`p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-3 ${
                  theme === 'retro'
                    ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
                    : 'bg-white border-black shadow-[4px_4px_0px_0px_#000]'
                }`}
              >
                {/* Product Info */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={item.product_name}
                      className={`w-20 h-20 object-cover rounded-none border-2 shrink-0 ${
                        theme === 'retro'
                          ? '[border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]'
                          : 'border-black'
                      }`}
                    />
                  ) : (
                    <div className={`w-20 h-20 rounded-none flex items-center justify-center shrink-0 border-2 text-xs font-bold uppercase select-none ${
                      theme === 'retro'
                        ? 'bg-white [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]'
                        : 'bg-gray-50 border-black'
                    }`}>
                      No Image
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="text-lg font-black text-black uppercase truncate leading-tight">{item.product_name}</h2>
                    <p className="text-black font-extrabold text-sm mt-1 font-mono">₹{price.toFixed(2)} each</p>
                  </div>
                </div>

                {/* Actions & Quantity */}
                <div className={`flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 ${
                  theme === 'retro'
                    ? 'border-t sm:border-t-0 border-[#808080]'
                    : 'border-t-2 sm:border-t-0 border-black'
                }`}>
                  {/* Quantity Controls */}
                  <div className={`flex items-center rounded-none ${
                    theme === 'retro'
                      ? 'border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white bg-[#c0c0c0]'
                      : 'border-2 border-black'
                  }`}>
                    <button
                      onClick={() => updateQuantity(item.id, 'decrease')}
                      className={`px-3 py-1.5 font-extrabold cursor-pointer select-none ${
                        theme === 'retro'
                          ? 'bg-[#c0c0c0] hover:bg-[#d0d0d0] text-black border-r border-[#808080] active:translate-x-[0.5px] active:translate-y-[0.5px]'
                          : 'hover:bg-black hover:text-white text-black transition-colors'
                      }`}
                      title="Decrease quantity"
                    >
                      &minus;
                    </button>
                    <span className={`px-4 py-1.5 font-black text-black min-w-[2.5rem] text-center ${
                      theme === 'retro'
                        ? 'bg-white border-r border-[#808080]'
                        : 'bg-gray-50 border-l-2 border-r-2 border-black'
                    }`}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, 'increase')}
                      className={`px-3 py-1.5 font-extrabold cursor-pointer select-none ${
                        theme === 'retro'
                          ? 'bg-[#c0c0c0] hover:bg-[#d0d0d0] text-black active:translate-x-[0.5px] active:translate-y-[0.5px]'
                          : 'hover:bg-black hover:text-white text-black transition-colors'
                      }`}
                      title="Increase quantity"
                    >
                      &#43;
                    </button>
                  </div>

                  {/* Item Subtotal */}
                  <div className="text-right shrink-0">
                    <p className="text-lg font-black text-black font-mono">₹{subtotal}</p>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 mt-2 block ml-auto cursor-pointer select-none ${
                        theme === 'retro'
                          ? 'border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] bg-[#c0c0c0] hover:bg-[#d0d0d0] text-black active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white'
                          : 'border border-black hover:bg-black hover:text-white bg-white transition-all'
                      }`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary Sidebar */}
        <div className={`p-6 h-fit border-4 ${
          theme === 'retro'
            ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
            : 'bg-white border-black shadow-[5px_5px_0px_0px_#000]'
        }`}>
          <h2 className={`text-xl font-black text-black uppercase tracking-tight ${
            theme === 'retro' ? 'font-sans' : 'border-b-2 border-black pb-2'
          }`}>Order Summary</h2>
          {theme === 'retro' && <div className="hr-groove mb-4 mt-2" />}
          
          <div>
            <div className="space-y-3 pb-4 font-semibold text-sm">
              <div className="flex justify-between text-gray-700">
                <span className="uppercase">Total Items</span>
                <span className="font-extrabold text-black font-mono">{items.reduce((count, item) => count + item.quantity, 0)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span className="uppercase">Shipping</span>
                <span className="text-black font-extrabold uppercase font-mono">Free</span>
              </div>
            </div>
            {theme === 'retro' ? (
              <div className="hr-groove mb-4" />
            ) : (
              <div className="border-b-2 border-black mb-4" />
            )}
          </div>

          <div className="flex justify-between text-black font-black text-xl py-4">
            <span className="uppercase">Grand Total</span>
            <span className="font-mono">₹{parseFloat(grandTotal).toFixed(2)}</span>
          </div>

          <Link
            to="/checkout"
            className="w-full dynamic-btn-primary py-4 text-sm no-underline mt-2 font-bold"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
