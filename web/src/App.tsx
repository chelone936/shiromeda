import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { authApi } from './api/services';
import { tokenStorage } from './utils/storage';
import { store, type RootState } from './store';
import { setUser, setLoading, logout } from './store/authSlice';
import { MainLayout } from './layouts/MainLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import AccountPage from './pages/AccountPage';
import NegotiationPage from './pages/NegotiationPage';
import PreorderPage from './pages/PreorderPage';
import CreateProductPage from './pages/CreateProductPage';
import SellerOffersPage from './pages/SellerOffersPage';
import MyListingsPage from './pages/MyListingsPage';

function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
  const loading = useSelector((s: RootState) => s.auth.loading);

  useEffect(() => {
    const init = async () => {
      try {
        const token = tokenStorage.getAccessToken();
        if (token) {
          const { data } = await authApi.profile();
          dispatch(setUser(data));
        } else {
          dispatch(setLoading(false));
        }
      } catch {
        tokenStorage.clearTokens();
        dispatch(logout());
      }
    };
    init();
  }, [dispatch]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  return <>{children}</>;
}

function ProtectedRoutes() {
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="shop" element={<HomePage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="product/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="negotiation/:productId" element={<NegotiationPage />} />
        <Route path="negotiation/:productId/:threadId" element={<NegotiationPage />} />
        <Route path="preorder" element={<PreorderPage />} />
        <Route path="preorder/:productId" element={<PreorderPage />} />
        <Route path="seller/offers" element={<SellerOffersPage />} />
        <Route path="seller/listings" element={<MyListingsPage />} />
        <Route path="seller/create-product" element={<CreateProductPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/shop" replace />} />
    </Routes>
  );
}

function AppRoutes() {
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);

  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to="/shop" replace /> : <LandingPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/shop" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/shop" replace /> : <RegisterPage />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AuthBootstrap>
          <AppRoutes />
        </AuthBootstrap>
      </BrowserRouter>
    </Provider>
  );
}
