import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { StoreProvider } from './context/StoreContext';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { CartPage } from './pages/CartPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import {
  AboutPage,
  LeadershipMessagePage,
  ProjectsPage,
  ServicesPage,
  SolutionsPage,
  TeamPage,
} from './pages/CorporatePages';
import {
  CustomerDashboardPage,
  CustomerLoginPage,
  CustomerRegisterPage,
  OrderHistoryPage,
} from './pages/CustomerPortalPages';
import {
  BlogDetailsPage,
  BlogPage,
  ContactPage,
  FaqPage,
  PolicyPage,
} from './pages/EditorialPages';
import { HomePage } from './pages/HomePage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ProductsPage } from './pages/ProductsPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

const withPublicLayout = (element: React.ReactNode) => <PublicLayout>{element}</PublicLayout>;

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <StoreProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={withPublicLayout(<HomePage />)} />
                <Route path="/about" element={withPublicLayout(<AboutPage />)} />
                <Route path="/products" element={withPublicLayout(<ProductsPage />)} />
                <Route path="/products/:slug" element={withPublicLayout(<ProductDetailsPage />)} />
                <Route path="/categories" element={withPublicLayout(<CategoriesPage />)} />
                <Route path="/solutions" element={withPublicLayout(<SolutionsPage />)} />
                <Route path="/services" element={withPublicLayout(<ServicesPage />)} />
                <Route path="/projects" element={withPublicLayout(<ProjectsPage />)} />
                <Route path="/team" element={withPublicLayout(<TeamPage />)} />
                <Route path="/our-team" element={withPublicLayout(<TeamPage />)} />
                <Route path="/founder-message" element={withPublicLayout(<LeadershipMessagePage role="founder" />)} />
                <Route path="/director-message" element={withPublicLayout(<LeadershipMessagePage role="director" />)} />
                <Route path="/contact" element={withPublicLayout(<ContactPage />)} />
                <Route path="/blog" element={withPublicLayout(<BlogPage />)} />
                <Route path="/blog/:slug" element={withPublicLayout(<BlogDetailsPage />)} />
                <Route path="/faq" element={withPublicLayout(<FaqPage />)} />
                <Route path="/cart" element={withPublicLayout(<CartPage />)} />
                <Route path="/checkout" element={withPublicLayout(<CheckoutPage />)} />
                <Route path="/order-confirmation/:orderNumber" element={withPublicLayout(<OrderConfirmationPage />)} />
                <Route path="/track-order" element={withPublicLayout(<TrackOrderPage />)} />
                <Route path="/login" element={withPublicLayout(<CustomerLoginPage />)} />
                <Route path="/register" element={withPublicLayout(<CustomerRegisterPage />)} />
                <Route path="/account" element={withPublicLayout(<CustomerDashboardPage />)} />
                <Route path="/account/orders" element={withPublicLayout(<OrderHistoryPage />)} />
                <Route path="/privacy-policy" element={withPublicLayout(<PolicyPage type="privacy" />)} />
                <Route path="/terms" element={withPublicLayout(<PolicyPage type="terms" />)} />
                <Route path="/return-policy" element={withPublicLayout(<PolicyPage type="return" />)} />
                <Route path="/warranty-policy" element={withPublicLayout(<PolicyPage type="warranty" />)} />

                {/* Dedicated Enterprise Admin Panel */}
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/*" element={<AdminDashboardPage />} />
                <Route path="/admin-portal" element={<AdminDashboardPage />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </StoreProvider>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
