import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute, GuestRoute } from "./components/auth";
import { FullPageSpinner } from "./components/form/Spinner";

// ----------------------------------------
// Lazy Loaded Pages
// ----------------------------------------

// Auth Pages
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));

// Dashboard Pages
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));

// Error Pages
const UnauthorizedPage = lazy(() => import("./pages/UnauthorizedPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// ----------------------------------------
// Loading Fallback
// ----------------------------------------

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-secondary-50">
    <FullPageSpinner />
  </div>
);

// ----------------------------------------
// Router Configuration
// ----------------------------------------

const AppRouter = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ----------------------------------------
            Root Redirect
        ---------------------------------------- */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* ----------------------------------------
            Guest Routes (Unauthenticated Only)
        ---------------------------------------- */}
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />

        {/* ----------------------------------------
            Protected Routes (Authenticated Only)
        ---------------------------------------- */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* ----------------------------------------
            Error Routes
        ---------------------------------------- */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
