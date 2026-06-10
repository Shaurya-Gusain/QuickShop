import { useLocation, Link, Navigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

function OrderSuccessPage() {
  const location = useLocation();
  const orderDetails = location.state;
  const { theme } = useTheme();

  // If the user tries to access success page directly without completing checkout, redirect to home
  if (!orderDetails || !orderDetails.orderId) {
    return <Navigate to="/" replace />;
  }

  const { orderId, name, total } = orderDetails;

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center select-none">
      {/* Decorative success animation / badge */}
      <div className={`w-20 h-20 rounded-none flex items-center justify-center mx-auto mb-8 border-4 ${
        theme === 'retro'
          ? 'bg-[#c0c0c0] border-t-white border-l-white border-r-[#808080] border-b-[#808080] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
          : 'bg-white border-black shadow-[4px_4px_0px_0px_#000]'
      }`}>
        <svg className="w-10 h-10 text-black stroke-current shrink-0" fill="none" strokeWidth="3" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className={`text-3xl font-black uppercase tracking-tighter mb-3 ${theme === 'retro' ? 'retro-rainbow' : 'text-black'}`}>Order Successful!</h1>
      <p className="text-gray-750 font-bold uppercase text-xs mb-8 leading-relaxed max-w-sm mx-auto">
        Thank you for your order, <span className="text-black font-black">{name.toUpperCase()}</span>! It is currently being processed.
      </p>

      {/* Summary card */}
      <div className={`p-6 text-left mb-8 space-y-4 border-3 ${
        theme === 'retro'
          ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
          : 'bg-white border-black shadow-[4px_4px_0px_0px_#000]'
      }`}>
        <h2 className={`font-black text-black text-lg uppercase ${
          theme === 'retro' ? 'font-sans' : 'border-b-2 border-black pb-2.5'
        }`}>Order Details</h2>
        {theme === 'retro' && <div className="hr-groove mb-4 mt-2" />}
        
        <div className="flex justify-between text-xs font-bold uppercase">
          <span className="text-gray-500">Order Reference:</span>
          <span className={`font-mono font-black px-2 py-0.5 text-[10px] ${
            theme === 'retro'
              ? 'text-black bg-[#ffff00] border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080]'
              : 'text-white bg-black border border-black'
          }`}>#{orderId}</span>
        </div>
        <div className="flex justify-between text-xs font-bold uppercase">
          <span className="text-gray-500">Recipient Name:</span>
          <span className="text-black font-black">{name}</span>
        </div>
        <div className="flex justify-between text-xs font-bold uppercase">
          <span className="text-gray-500">Payment Mode:</span>
          <span className="text-black font-black">Cash on Delivery (COD)</span>
        </div>
        
        <div>
          {theme === 'retro' ? (
            <div className="hr-groove mb-3" />
          ) : (
            <div className="border-t-2 border-black mb-3" />
          )}
          <div className="flex justify-between font-black text-sm uppercase pt-1">
            <span>Total Amount Paid:</span>
            <span className="text-lg font-mono">₹{parseFloat(total).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <p className="text-[10px] font-bold uppercase text-gray-500 mb-8 max-w-xs mx-auto">
        A delivery confirmation will be sent shortly. Please keep the exact amount ready upon delivery.
      </p>

      <Link
        to="/"
        className="dynamic-btn-primary py-3 px-8 text-sm no-underline inline-block font-bold"
      >
        Continue Shopping
      </Link>
    </div>
  );
}

export default OrderSuccessPage;
