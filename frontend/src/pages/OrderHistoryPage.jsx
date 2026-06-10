import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function OrderHistoryPage() {
  const { user, loading: authLoading, authenticatedFetch } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (authLoading || !user) return;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await authenticatedFetch(`${API_BASE_URL}/api/orders/`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch order history');
        }
        
        const data = await response.json();
        setOrders(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Could not load your order history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, authLoading]);

  // Protect route
  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        {theme === 'retro' ? (
          <p className="retro-blink font-mono text-xl text-black font-bold uppercase tracking-wider">AUTHORIZING...</p>
        ) : (
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-black"></div>
        )}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Format date helper
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options).toUpperCase();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 select-none ${theme === 'retro' ? '' : 'border-b-4 border-black mb-8'}`}>
        <h1 className="text-3xl font-black text-black uppercase tracking-tight flex items-center gap-3">
          <svg className="w-8 h-8 text-black shrink-0" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <span>Order History</span>
        </h1>
        <Link to="/" className="dynamic-btn-secondary text-xs font-bold uppercase px-4 py-2.5 no-underline">
          &larr; Back to Catalog
        </Link>
      </div>
      {theme === 'retro' && <div className="hr-groove mb-8" />}

      {/* Error state */}
      {error && (
        <div className="dynamic-card p-1 mb-8 max-w-md">
          {theme === 'retro' && (
            <div className="bg-[#ff0000] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none">
              <span>ERROR</span>
              <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px]">X</div>
            </div>
          )}
          <div className="dynamic-card-inner p-6 bg-white text-left select-none">
            <p className="text-lg font-black uppercase text-black">Error loading orders</p>
            <p className="text-sm font-semibold uppercase text-black mt-1 font-mono">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="space-y-8">
          {[1, 2].map((n) => (
            <div key={n} className="bg-white border-3 border-black shadow-[4px_4px_0px_0px_#000] overflow-hidden animate-pulse rounded-none">
              <div className="bg-gray-100 p-6 flex flex-wrap gap-4 justify-between border-b-2 border-black">
                <div className="space-y-2">
                  <div className="h-4 w-28 bg-gray-300"></div>
                  <div className="h-4 w-36 bg-gray-300"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-20 bg-gray-300"></div>
                </div>
              </div>
              <div className="p-6 space-y-6">
                {[1, 2].map((i) => (
                  <div key={i} className="flex gap-4 items-center">
                    <div className="w-16 h-16 bg-gray-300 border border-black"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/3 bg-gray-300"></div>
                      <div className="h-3 w-1/4 bg-gray-300"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        /* Empty State */
        <div className="max-w-xl mx-auto px-4 py-16 mt-8 select-none">
          <div className="dynamic-card p-1 text-center">
            {theme === 'retro' && (
              <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
                <span>ORDER STATUS</span>
              </div>
            )}
            <div className="dynamic-card-inner p-10 bg-white flex flex-col items-center">
              <div className={`w-20 h-20 flex items-center justify-center mx-auto mb-6 ${
                theme === 'retro'
                  ? 'border-2 [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf] bg-[#c0c0c0]'
                  : 'bg-gray-50 border-2 border-black shadow-[3px_3px_0px_0px_#000]'
              }`}>
                <svg className="w-10 h-10 text-black" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-black uppercase tracking-tight mb-2">No orders placed yet</h2>
              <p className="text-gray-500 font-bold uppercase text-xs mb-8 max-w-sm mx-auto leading-relaxed">
                Looks like you haven't placed any orders. Start browsing our collection to find products that suit your needs!
              </p>
              <Link
                to="/"
                className="dynamic-btn-primary py-3.5 px-8 text-sm no-underline inline-block font-bold"
              >
                Start Shopping
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* Orders List */
        <div className="space-y-8">
          {orders.map((order) => (
            <div
              key={order.id}
              className={`border-3 ${
                theme === 'retro'
                  ? 'bg-[#c0c0c0] border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf]'
                  : 'bg-white border-black shadow-[4px_4px_0px_0px_#000]'
              } overflow-hidden rounded-none p-1`}
            >
              {theme === 'retro' && (
                <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
                  <span>ORDER RECEIPT</span>
                </div>
              )}
              {/* Order Card Header */}
              <div>
                <div className={`p-4 sm:p-5 flex flex-wrap gap-y-4 gap-x-8 justify-between items-center select-none ${
                  theme === 'retro' ? 'bg-[#c0c0c0]' : 'bg-gray-50'
                }`}>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-8 gap-y-2 text-xs font-bold uppercase">
                    <div>
                      <p className="text-gray-500">Date Placed</p>
                      <p className="font-black text-black mt-0.5 font-mono">{formatDate(order.created_at)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Order Reference</p>
                      <p className="dynamic-badge-black mt-0.5">
                        #{order.id}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Total Amount</p>
                      <p className="font-extrabold text-black text-sm mt-0.5 font-mono">₹{parseFloat(order.total_amount).toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <span className="dynamic-badge">
                      Successful
                    </span>
                  </div>
                </div>
                {theme === 'retro' ? (
                  <div className="hr-groove" />
                ) : (
                  <div className="border-b-2 border-black" />
                )}
              </div>

              {/* Order Items List */}
              <div className={`p-4 sm:p-5 divide-y-2 ${
                theme === 'retro' ? 'divide-[#808080] bg-white border-2 border-[#808080_#fff_#fff_#808080]' : 'divide-black'
              }`}>
                {order.items && order.items.length > 0 ? (
                  order.items.map((item) => {
                    const imageUrl = item.product_image && !item.product_image.startsWith('http')
                      ? `${API_BASE_URL}${item.product_image}`
                      : item.product_image;

                    const price = parseFloat(item.price) || 0;
                    const itemTotal = (price * item.quantity).toFixed(2);

                    return (
                      <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-5 first:pt-0 last:pb-0 gap-4 text-left">
                        <div className="flex items-start gap-4 min-w-0">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={item.product_name}
                              className={`w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-none border-2 shrink-0 ${
                                theme === 'retro'
                                  ? '[border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]'
                                  : 'border-black'
                              }`}
                            />
                          ) : (
                            <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-none border-2 flex items-center justify-center shrink-0 text-[10px] font-black uppercase select-none ${
                              theme === 'retro'
                                ? 'bg-white [border-color:#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf]'
                                : 'bg-gray-50 border-black'
                            }`}>
                              No Image
                            </div>
                          )}
                          <div className="min-w-0 pt-1">
                            <h3 className="font-black text-black text-base leading-snug uppercase">
                              {item.product_name}
                            </h3>
                            <p className="text-xs font-bold text-gray-500 mt-1.5 uppercase font-sans">
                              Qty: <span className="text-black font-extrabold font-mono">{item.quantity}</span> 
                              <span className="text-gray-300 mx-2">•</span> 
                              <span className="font-mono">₹{price.toFixed(2)} each</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0 shrink-0">
                          <span className="text-[10px] font-bold uppercase text-gray-400 sm:hidden">Item Total</span>
                          <span className="font-black text-black text-base font-mono">
                            ₹{itemTotal}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm font-bold uppercase text-gray-400 py-2">No items listed for this order.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrderHistoryPage;
