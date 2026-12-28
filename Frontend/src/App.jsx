import { Navbar } from "./Components/Navbar";
import Hero from "./Components/Hero";

import { ProductsCard } from "./Components/ProductsCard";

import {
  arrivals,
  arrivalsHeading,
  bestSellers,
  bestSellersHeading,
  trending,
  trendingHeading,
} from "./Components/array";

import { Advertisment } from "./Components/Advertisment";
import { WhyShopnest } from "./WhyShopnest";
import Newsletter from "./Components/Newsletter";
import Footer from "./Components/Footer";
import { Category } from "./Components/Category";

import { ProductDetailsPage } from "./Pages/ProductDetailsPage";
import { SearchResults } from "./Pages/SearchResults";
import Cart from "./Pages/Cart";

import { BrowserRouter, Route, Routes } from "react-router-dom";

import { ShopProvider } from "./Pages/ShopContext";
import Wishlist from "./Pages/WishList";
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import { AuthProvider } from "./Context/AuthContext";
import ProtectedRoute from "./Components/ProtectedRoute";
import { Checkout } from "./Pages/Checkout";
import OrderConfirmation from "./Pages/OrderConfirmation";
import OrderHistory from "./Pages/OrderHistory";
import AdminDashboard from "./admin/AdminDashboard";
import AddProductModal from "./admin/AdminModal";
import AdminRoute from "./Components/AdminRoute";

export const App = () => {
  return (
    <AuthProvider>
      <ShopProvider>
        <BrowserRouter>
          <Navbar />

          <Routes>
            {/* HOME */}
            <Route
              path="/"
              element={
                <>
                  <Hero />

                  <div className="max-w-[1200px] mx-auto">
                    <Category />

                    <ProductsCard
                      products={arrivals}
                      heading={arrivalsHeading}
                    />

                    <ProductsCard
                      products={trending}
                      heading={trendingHeading}
                    />

                    <ProductsCard
                      products={bestSellers}
                      heading={bestSellersHeading}
                    />

                    <Advertisment />

                    <WhyShopnest />

                    <Newsletter />
                  </div>

                  <Footer />
                </>
              }
            />

            {/* SEARCH */}
            <Route path="/search" element={<SearchResults />} />

            {/* PRODUCT DETAILS */}
            <Route path="/product/:id" element={<ProductDetailsPage />} />

            {/* CATEGORIES */}
            <Route path="/categories" element={<Category />} />
            <Route
              path="/order-confirmation/:id"
              element={<OrderConfirmation />}
            />
            <Route path="/order-history" element={<OrderHistory />} />

            {/* CART */}
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <Cart />
                </ProtectedRoute>
              }
            />
            {/* WISHLIST */}
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </ShopProvider>
    </AuthProvider>
  );
};

export default App;
