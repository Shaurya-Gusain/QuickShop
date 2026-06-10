import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function CheckoutPage() {
  const { cart, fetchCart } = useCart();
  const { authenticatedFetch } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    paymentMethod: 'COD',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const items = cart?.items || [];
  const grandTotal = cart?.total || 0;

  // Handle input changes dynamically
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle custom payment method card clicks
  const selectPaymentMethod = (method) => {
    setFormData((prev) => ({
      ...prev,
      paymentMethod: method,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      setError('Your cart is empty. Please add items to your cart first.');
      return;
    }

    if (!formData.name.trim() || !formData.address.trim() || !formData.phone.trim()) {
      setError('Please fill in all the required delivery details.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const response = await authenticatedFetch(`${API_BASE_URL}/api/checkout/`, {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          address: formData.address,
          phone: formData.phone,
          payment_method: formData.paymentMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to place the order. Please try again.');
      }

      // Order created successfully! Clear the cart locally by re-fetching
      await fetchCart();

      // Redirect to Order Success Page with order ID and details
      navigate('/order-success', {
        state: {
          orderId: data.order_id,
          name: formData.name,
          total: grandTotal,
        },
        replace: true, // Replace history to prevent back-button going to checkout
      });
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPaymentMethodClass = (method) => {
    const isActive = formData.paymentMethod === method;
    if (theme === 'retro') {
      return `p-4 border-2 cursor-pointer transition-none flex items-start gap-3 select-none ${
        isActive
          ? 'bg-[#c0c0c0] text-black border-[#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf] translate-x-[1px] translate-y-[1px]'
          : 'bg-[#c0c0c0] text-black border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf] hover:bg-[#d0d0d0]'
      }`;
    }
    return `p-4 border-2 cursor-pointer transition-all flex items-start gap-3 select-none ${
      isActive
        ? 'bg-black text-white border-black shadow-[4px_4px_0px_0px_#000] -translate-y-[2px]'
        : 'bg-white text-black border-black shadow-[2px_2px_0px_0px_#000] hover:bg-gray-50'
    }`;
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 mt-12 select-none">
        <div className="dynamic-card p-1">
          {theme === 'retro' && (
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
              <span>CHECKOUT WARNING</span>
              <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px] font-sans">X</div>
            </div>
          )}
          <div className="dynamic-card-inner p-10 bg-white text-center">
            <h2 className="text-2xl font-black text-black uppercase mb-2">Checkout is unavailable</h2>
            <p className="text-gray-500 font-bold uppercase text-xs mb-8">You don't have any items in your cart to checkout.</p>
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
      {/* Back to Cart link */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 select-none ${theme === 'retro' ? '' : 'border-b-4 border-black mb-8'}`}>
        <h1 className="text-3xl font-black text-black uppercase tracking-tight">
          Secure Checkout
        </h1>
        <Link to="/cart" className="dynamic-btn-secondary text-xs font-bold uppercase px-4 py-2.5 no-underline">
          &larr; Return to Cart
        </Link>
      </div>
      {theme === 'retro' && <div className="hr-groove mb-8" />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Checkout Form */}
        <div className={`lg:col-span-7 p-6 md:p-8 border-3 ${
          theme === 'retro'
            ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
            : 'bg-white border-black shadow-[4px_4px_0px_0px_#000]'
        }`}>
          <h2 className="text-lg font-black text-black uppercase tracking-wider mb-6 flex items-center gap-3">
            <span className={`w-8 h-8 rounded-none flex items-center justify-center font-black text-sm select-none shrink-0 ${
              theme === 'retro'
                ? 'bg-[#000080] text-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white font-mono'
                : 'bg-black text-white border-2 border-black'
            }`}>1</span>
            <span>Delivery Information</span>
          </h2>

          {error && (
            <div className={`mb-6 p-4 font-semibold text-xs uppercase ${
              theme === 'retro' ? 'border-2 border-red-600 bg-white text-red-650 font-mono' : 'border-4 border-black bg-white text-black'
            }`}>
              <span className="font-black">Error:</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label htmlFor="name" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                  Full Name <span className="text-red-600 font-sans">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full dynamic-input uppercase text-sm"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phone" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                  Phone Number <span className="text-red-600 font-sans">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +91 9876543210"
                  className="w-full dynamic-input uppercase text-sm"
                />
              </div>

              {/* Shipping Address */}
              <div>
                <label htmlFor="address" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                  Shipping Address <span className="text-red-600 font-sans">*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  required
                  rows="4"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street name, Appartment number, City, State, ZIP code"
                  className="w-full dynamic-input uppercase text-sm resize-none"
                ></textarea>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="mt-8">
              {theme === 'retro' ? (
                <div className="hr-groove mb-6" />
              ) : (
                <div className="border-t-2 border-black mb-6 pt-6" />
              )}
              <h2 className="text-lg font-black text-black uppercase tracking-wider mb-6 flex items-center gap-3">
                <span className={`w-8 h-8 rounded-none flex items-center justify-center font-black text-sm select-none shrink-0 ${
                  theme === 'retro'
                    ? 'bg-[#000080] text-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white font-mono'
                    : 'bg-black text-white border-2 border-black'
                }`}>2</span>
                <span>Payment Method</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Cash on Delivery (COD) Card */}
                <div
                  onClick={() => selectPaymentMethod('COD')}
                  className={getPaymentMethodClass('COD')}
                >
                  <div className="mt-1 shrink-0">
                    <div className={`w-4 h-4 border-2 flex items-center justify-center ${
                      theme === 'retro'
                        ? 'border-[#808080_#fff_#fff_#808080] bg-white'
                        : formData.paymentMethod === 'COD' ? 'border-white bg-white' : 'border-black bg-white'
                    }`}>
                      {formData.paymentMethod === 'COD' && <div className={`w-2 h-2 ${theme === 'retro' ? 'bg-[#000080]' : 'bg-black'}`}></div>}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-xs uppercase tracking-wider font-sans">Cash on Delivery (COD)</h3>
                    <p className="text-[10px] mt-1 font-semibold uppercase leading-tight opacity-80 font-sans">Pay with cash upon package arrival at your doorstep.</p>
                  </div>
                </div>

                {/* Card Payment Card */}
                <div
                  onClick={() => selectPaymentMethod('CARD')}
                  className={getPaymentMethodClass('CARD')}
                >
                  <div className="mt-1 shrink-0">
                    <div className={`w-4 h-4 border-2 flex items-center justify-center ${
                      theme === 'retro'
                        ? 'border-[#808080_#fff_#fff_#808080] bg-white'
                        : formData.paymentMethod === 'CARD' ? 'border-white bg-white' : 'border-black bg-white'
                    }`}>
                      {formData.paymentMethod === 'CARD' && <div className={`w-2 h-2 ${theme === 'retro' ? 'bg-[#000080]' : 'bg-black'}`}></div>}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-xs uppercase tracking-wider font-sans">Credit / Debit Card</h3>
                    <p className="text-[10px] mt-1 font-semibold uppercase leading-tight opacity-80 font-sans">Pay securely online using Visa, Mastercard, or RuPay.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Complete Purchase Button */}
            <div className="mt-6">
              {theme === 'retro' ? (
                <div className="hr-groove mb-6" />
              ) : (
                <div className="border-t-2 border-black mb-6" />
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full font-bold uppercase transition-all flex items-center justify-center cursor-pointer select-none ${
                  theme === 'retro'
                    ? 'bg-construction p-1 border-4 border-black hover:opacity-90 active:translate-x-[1px] active:translate-y-[1px]'
                    : 'dynamic-btn-primary py-4 text-sm mt-2'
                }`}
              >
                {theme === 'retro' ? (
                  <div className="w-full bg-black text-[#ffff00] py-3 px-4 font-black flex items-center justify-center gap-2">
                    {isSubmitting ? <span>PROCESSING ORDER...</span> : <span>CONFIRM & PLACE ORDER &mdash; ₹{parseFloat(grandTotal).toFixed(2)}</span>}
                  </div>
                ) : (
                  isSubmitting ? (
                    <span>Processing Order...</span>
                  ) : (
                    <>
                      <span>Confirm & Place Order</span>
                      <span className="opacity-40">|</span>
                      <span>₹{parseFloat(grandTotal).toFixed(2)}</span>
                    </>
                  )
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Order Details Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 border-4 ${
            theme === 'retro'
              ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
              : 'bg-white border-black shadow-[5px_5px_0px_0px_#000]'
          }`}>
            <h2 className={`text-xl font-black text-black uppercase tracking-tight mb-4 pb-2 ${
              theme === 'retro' ? 'border-b border-[#808080] font-sans' : 'border-b-2 border-black'
            }`}>Your Order</h2>

            {/* Item List Summary */}
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {items.map((item) => {
                const imageUrl = item.product_image && !item.product_image.startsWith('http')
                  ? `${API_BASE_URL}${item.product_image}`
                  : item.product_image;

                const price = parseFloat(item.product_price) || 0;
                const itemTotal = (price * item.quantity).toFixed(2);

                return (
                  <div key={item.id} className={`flex items-center gap-3 justify-between py-2 last:border-b-0 ${
                    theme === 'retro' ? 'border-b border-[#808080]' : 'border-b border-black'
                  }`}>
                    <div className="flex items-center gap-3 min-w-0">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={item.product_name}
                          className={`w-12 h-12 object-cover rounded-none border-2 shrink-0 ${
                            theme === 'retro'
                              ? '[border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]'
                              : 'border-black'
                          }`}
                        />
                      ) : (
                        <div className={`w-12 h-12 rounded-none flex items-center justify-center shrink-0 border-2 text-[10px] font-bold uppercase select-none ${
                          theme === 'retro'
                            ? 'bg-white [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]'
                            : 'bg-gray-50 border-black'
                        }`}>
                          No Image
                        </div>
                      )}
                      <div className="min-w-0 text-left">
                        <p className="font-black text-black text-sm truncate uppercase leading-tight">{item.product_name}</p>
                        <p className="text-[10px] font-bold text-gray-500 uppercase mt-0.5 font-mono">
                          Qty: <span className="text-black font-mono">{item.quantity}</span> &times; ₹{price.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="font-black text-black text-sm shrink-0 font-mono">
                      ₹{itemTotal}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals Summary */}
            <div className="mt-6">
              {theme === 'retro' ? (
                <div className="hr-groove mb-4" />
              ) : (
                <div className="border-t-2 border-black mb-4" />
              )}
              <div className="space-y-3 font-semibold text-sm">
                <div className="flex justify-between text-gray-700">
                  <span className="uppercase text-xs font-mono">Subtotal</span>
                  <span className="font-black text-black font-mono">₹{parseFloat(grandTotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span className="uppercase text-xs font-mono">Shipping</span>
                  <span className="text-black font-black uppercase font-mono">Free</span>
                </div>
                <div className={`pt-3 flex justify-between text-black font-black text-lg ${
                  theme === 'retro' ? 'border-t border-[#808080]' : 'border-t border-black'
                }`}>
                  <span className="uppercase">Grand Total</span>
                  <span className="font-mono">₹{parseFloat(grandTotal).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
