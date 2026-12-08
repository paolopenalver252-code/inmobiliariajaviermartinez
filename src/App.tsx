import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { PageErrorBoundary } from './components/layout/PageErrorBoundary';
import HomePage from './pages/HomePage';

const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const PropertyPage = lazy(() => import('./pages/PropertyPage'));
const OwnersPage = lazy(() => import('./pages/OwnersPage'));
const ValuationPage = lazy(() => import('./pages/ValuationPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const SoldPage = lazy(() => import('./pages/SoldPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const IntegrationPage = lazy(() => import('./pages/IntegrationPage'));
const PersonalShopperPage = lazy(() => import('./pages/PersonalShopperPage'));

function Page({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <PageErrorBoundary resetKey={pathname}>
      <Suspense fallback={<div className="min-h-[80svh]" aria-busy="true" />}>{children}</Suspense>
    </PageErrorBoundary>
  );
}

/** Rutas con URLs descriptivas en español */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="inmuebles" element={<Page><CatalogPage /></Page>} />
        <Route path="comprar" element={<Page><CatalogPage operation="venta" /></Page>} />
        <Route path="alquilar" element={<Page><CatalogPage operation="alquiler" /></Page>} />
        <Route path="inmuebles/:slug" element={<Page><PropertyPage /></Page>} />
        <Route path="vender" element={<Page><OwnersPage /></Page>} />
        <Route path="valoracion" element={<Page><ValuationPage /></Page>} />
        <Route path="personal-shopper" element={<Page><PersonalShopperPage /></Page>} />
        <Route path="servicios" element={<Page><ServicesPage /></Page>} />
        <Route path="sobre-javier" element={<Page><AboutPage /></Page>} />
        <Route path="contacto" element={<Page><ContactPage /></Page>} />
        <Route path="vendidos" element={<Page><SoldPage /></Page>} />
        <Route path="favoritos" element={<Page><FavoritesPage /></Page>} />
        <Route path="integracion" element={<Page><IntegrationPage /></Page>} />
        <Route path="*" element={<Page><NotFoundPage /></Page>} />
      </Route>
    </Routes>
  );
}
