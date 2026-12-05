import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './components/admin/AdminRoute';
import { StoreLayout } from './components/layout/StoreLayout';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { useCatalog } from './context/catalogStore';
import { ShopProvider } from './context/ShopContext';
import { ToastProvider } from './context/ToastContext';
import { CheckoutPage } from './pages/CheckoutPage';
import { CheckoutResultPage } from './pages/CheckoutResultPage';
import { HomePage } from './pages/HomePage';
import {
  FaqPage,
  ReturnsPage,
  ShippingInfoPage,
  SizeGuidePage,
  WithdrawalPage,
} from './pages/InfoPages';
import { ProductPage } from './pages/ProductPage';

// Carga diferida del panel /admin para no sumar peso al bundle público de la tienda
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminPricesPage = lazy(() => import('./pages/admin/AdminPricesPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

function AdminFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg text-ink-soft text-sm">
      Cargando panel…
    </div>
  );
}

function AppRoutes() {
  const { storeConfig } = useCatalog();

  return (
    <ShopProvider
      freeShippingThreshold={storeConfig.freeShippingThreshold}
      transferDiscountPct={storeConfig.transferDiscountPct}
    >
      <Suspense fallback={<AdminFallback />}>
        <Routes>
          {/* Tienda pública */}
          <Route element={<StoreLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/producto/:slug" element={<ProductPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/resultado" element={<CheckoutResultPage />} />
            <Route path="/cambios" element={<ReturnsPage />} />
            <Route path="/envios" element={<ShippingInfoPage />} />
            <Route path="/preguntas-frecuentes" element={<FaqPage />} />
            <Route path="/arrepentimiento" element={<WithdrawalPage />} />
            <Route path="/guia-de-talles" element={<SizeGuidePage />} />
          </Route>

          {/* Panel de administración (/admin) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="categorias" element={<AdminCategoriesPage />} />
            <Route path="productos" element={<AdminProductsPage />} />
            <Route path="precios" element={<AdminPricesPage />} />
            <Route path="pedidos" element={<AdminOrdersPage />} />
            <Route path="configuracion" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ShopProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CatalogProvider>
            <AppRoutes />
          </CatalogProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
