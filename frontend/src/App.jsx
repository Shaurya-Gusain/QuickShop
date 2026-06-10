import {BrowserRouter as Router, Route, Routes} from 'react-router-dom';
import ProductList from "./pages/ProductList";
import ProductDetails from "./pages/ProductDetails";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import WishlistPage from "./pages/WishlistPage";
import Header from "./components/Header";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";

function AppContent() {
  const { theme } = useTheme();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className={`${theme === 'retro' ? 'bg-transparent' : 'bg-gray-50'} flex-grow min-h-[calc(100vh-4rem)]`}>
        <Routes>
          <Route path="/" element={<ProductList />}/>
          <Route path="/product/:id" element={<ProductDetails />}/>
          <Route path="/cart" element={<CartPage />}/>
          <Route path="/checkout" element={<CheckoutPage />}/>
          <Route path="/order-success" element={<OrderSuccessPage />}/>
          <Route path="/login" element={<LoginPage />}/>
          <Route path="/register" element={<RegisterPage />}/>
          <Route path="/orders" element={<OrderHistoryPage />}/>
          <Route path="/wishlist" element={<WishlistPage />}/>
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function Footer() {
  const { theme } = useTheme();
  
  if (theme === 'retro') {
    return (
      <footer className="w-full bg-[#c0c0c0] p-6 border-t-4 border-double border-white flex flex-col items-center justify-center gap-4 text-center select-none font-mono">
        <div className="flex items-center gap-1.5 bg-black border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white px-4 py-2 text-[#00ff00] text-lg font-black tracking-widest">
          <span>VISITORS:</span>
          <span>0001997</span>
        </div>
        <div className="text-xs text-black font-bold uppercase tracking-wider">
          Best viewed with Netscape Navigator 4.0 &middot; 800x600 Resolution &middot; Since 1995
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-white border-t-4 border-black p-6 flex flex-col items-center justify-center gap-2 text-center font-bold">
      <div className="text-sm tracking-tight text-black">
        QUICKSHOP &copy; {new Date().getFullYear()} &mdash; NO LIMITS, NO EXCUSES.
      </div>
      <div className="text-xs text-gray-500 uppercase tracking-widest">
        Built for Speed and Efficiency.
      </div>
    </footer>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Router>
              <AppContent />
            </Router>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;