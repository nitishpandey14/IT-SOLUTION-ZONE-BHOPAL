import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminLayout from './components/AdminLayout';
import Login from './pages/auth/Login';
import SetupAdmin from './pages/auth/SetupAdmin';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Dashboard from './pages/dashboard/Dashboard';
import Products from './pages/products/Products';
import ProductForm from './pages/products/ProductForm';
import Categories from './pages/categories/Categories';
import CategoryForm from './pages/categories/CategoryForm';
import Services from './pages/services/Services';
import ServiceForm from './pages/services/ServiceForm';
import Enquiries from './pages/enquiries/Enquiries';
import Images from './pages/images/Images';
import WebsiteContent from './pages/website/WebsiteContent';
import Settings from './pages/settings/Settings';
import Profile from './pages/profile/Profile';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-primary gap-2 text-sm font-medium">
        <Loader2 className="w-5 h-5 animate-spin text-accent" />
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/setup-admin" element={<SetupAdmin />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="categories" element={<Categories />} />
          <Route path="categories/new" element={<CategoryForm />} />
          <Route path="categories/:id/edit" element={<CategoryForm />} />
          <Route path="services" element={<Services />} />
          <Route path="services/new" element={<ServiceForm />} />
          <Route path="services/:id/edit" element={<ServiceForm />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="images" element={<Images />} />
          <Route path="website-content" element={<WebsiteContent />} />
          <Route path="website-content/header" element={<WebsiteContent defaultTab="header" />} />
          <Route path="website-content/hero" element={<WebsiteContent defaultTab="hero" />} />
          <Route path="website-content/partners" element={<WebsiteContent defaultTab="partners" />} />
          <Route path="website-content/industries" element={<WebsiteContent defaultTab="industries" />} />
          <Route path="website-content/why-choose-us" element={<WebsiteContent defaultTab="why-choose-us" />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
