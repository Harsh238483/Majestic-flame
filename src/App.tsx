import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SearchProvider } from "@/contexts/SearchContext";
import { Header } from "@/components/Layout/Header";
import { Footer } from "@/components/Layout/Footer";
import Simple3DBackground from "@/components/Simple3DBackground";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Auth from "./pages/Auth";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import FAQ from "./pages/FAQ";
import Shipping from "./pages/Shipping";
import Report from "./pages/Report";
import StaffTerms from "./pages/StaffTerms";
import Hiring from "./pages/Hiring";
import Guidelines from "./pages/Guidelines";
import Wishlist from "./pages/Wishlist";
import Profile from "./pages/Profile";
import Orders from "./pages/Orders";
import OrderTracking from "./pages/OrderTracking";
import Product from "./pages/Product";
import NotFound from "./pages/NotFound";
import LearnMore from "./pages/LearnMore";

const queryClient = new QueryClient();

const ConditionalFooter = () => {
  const location = useLocation();
  return location.pathname === '/' ? <Footer /> : null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <SearchProvider>
                  <div className="min-h-screen bg-background flex flex-col relative">
                    {/* Simple 3D Background */}
                    <Simple3DBackground />
                    
                    <Header />
                    <main className="flex-1 animate-route relative z-10">
                      <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/shop" element={<Shop />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/privacy" element={<Privacy />} />
                      <Route path="/faq" element={<FAQ />} />
                      <Route path="/shipping" element={<Shipping />} />
                      <Route path="/report" element={<Report />} />
                      <Route path="/learn-more" element={<LearnMore />} />
                      <Route path="/staff-terms" element={<StaffTerms />} />
                      <Route path="/guidelines" element={<Guidelines />} />
                      <Route path="/apply-staff" element={<Hiring />} />
                      <Route path="/wishlist" element={<Wishlist />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/track" element={<OrderTracking />} />
                      <Route path="/product/:id" element={<Product />} />
                      <Route path="/auth" element={<Auth />} />
                      <Route path="*" element={<NotFound />} />
                      </Routes>
                    </main>
                    <ConditionalFooter />
                  </div>
                </SearchProvider>
              </BrowserRouter>
            </TooltipProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;