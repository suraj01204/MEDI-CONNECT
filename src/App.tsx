import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { RESERVED_ROUTES, resolveSubdomainSlug } from './lib/tenant';
import { CentralLayout } from './components/layout/CentralLayout';
import { ToastContainer } from './components/ui/ToastContainer';
import { HomePage } from './pages/HomePage';
import { PharmaciesPage } from './pages/PharmaciesPage';
import { MedicinesPage } from './pages/MedicinesPage';
import { PlansPage } from './pages/PlansPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { StorefrontPage } from './pages/StorefrontPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { VerifyStorePage } from './pages/VerifyStorePage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

/**
 * Local dev fallback handler for direct /:slug URLs (e.g. /apollo-care).
 * Redirects unknown slugs safely to central homepage.
 */
const SlugFallbackRoute: React.FC = () => {
  const { slug } = useParams();
  const { db } = useApp();
  const clean = (slug ?? '').toLowerCase();

  if (!clean || RESERVED_ROUTES.has(clean)) {
    return <Navigate to="/" replace />;
  }
  const match = db.pharmacies.find((p) => p.slug === clean);
  if (match) {
    return <StorefrontPage slugOverride={match.slug} />;
  }
  return <Navigate to="/" replace />;
};

const AppRouter: React.FC = () => {
  const subdomainSlug = resolveSubdomainSlug();

  // Subdomain multi-tenant mode: apollo-care.mediconnect.in -> dedicated pharmacy storefront only
  if (subdomainSlug) {
    return (
      <>
        <ScrollToTop />
        <Routes>
          <Route path="*" element={<StorefrontPage slugOverride={subdomainSlug} />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Dedicated pharmacy storefront route (local dev & preview fallback) */}
        <Route path="/store/:slug" element={<StorefrontPage />} />

        {/* Central MediConnect Platform routes */}
        <Route
          path="/"
          element={
            <CentralLayout>
              <HomePage />
            </CentralLayout>
          }
        />
        <Route
          path="/pharmacies"
          element={
            <CentralLayout>
              <PharmaciesPage />
            </CentralLayout>
          }
        />
        <Route
          path="/medicines"
          element={
            <CentralLayout>
              <MedicinesPage />
            </CentralLayout>
          }
        />
        <Route
          path="/plans"
          element={
            <CentralLayout>
              <PlansPage />
            </CentralLayout>
          }
        />
        <Route
          path="/about"
          element={
            <CentralLayout>
              <AboutPage />
            </CentralLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <CentralLayout>
              <ContactPage />
            </CentralLayout>
          }
        />
        <Route
          path="/register"
          element={
            <CentralLayout>
              <RegisterPage />
            </CentralLayout>
          }
        />
        <Route
          path="/login"
          element={
            <CentralLayout>
              <LoginPage />
            </CentralLayout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <CentralLayout>
              <OwnerDashboardPage />
            </CentralLayout>
          }
        />
        <Route
          path="/admin"
          element={
            <CentralLayout>
              <AdminDashboardPage />
            </CentralLayout>
          }
        />
        <Route
          path="/verify-store"
          element={
            <CentralLayout>
              <VerifyStorePage />
            </CentralLayout>
          }
        />

        {/* Direct /:slug pharmacy storefront fallback (e.g. /apollo-care) */}
        <Route path="/:slug" element={<SlugFallbackRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRouter />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
