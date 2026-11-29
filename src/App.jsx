import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import AppShell from './components/AppShell';

import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import OrdersPage from './pages/OrdersPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import WishlistPage from './pages/WishlistPage';
import SupportChatPage from './pages/SupportChatPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import AuthPage from './pages/AuthPage';
import { AddressListPage, AddressFormPage } from './pages/AddressesPage';
import ReviewPage from './pages/ReviewPage';

const HIDE_NAV_PATTERNS = [
  /^\/product\//,
  /^\/cart$/,
  /^\/checkout$/,
  /^\/payment-success$/,
  /^\/support$/,
  /^\/auth$/,
  /^\/addresses\/new$/,
  /^\/addresses\/[^/]+\/edit$/,
];

function AppRoutes() {
  const { pathname } = useLocation();
  const hideBottomNav = HIDE_NAV_PATTERNS.some((re) => re.test(pathname));

  return (
    <AppShell hideBottomNav={hideBottomNav}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/product/:id/review" element={<ReviewPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/payment-success" element={<PaymentSuccessPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:id/track" element={<OrderTrackingPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/support" element={<SupportChatPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/addresses" element={<AddressListPage />} />
        <Route path="/addresses/new" element={<AddressFormPage />} />
        <Route path="/addresses/:id/edit" element={<AddressFormPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </StoreProvider>
  );
}
