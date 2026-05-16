import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore, useProfileStore } from '@/store';
import  ProtectedRoute, {PublicRoute } from '@/components/common/ProtectedRoute';
import Navbar from '@/components/common/Navbar';
import Sidebar from '@/components/common/Sidebar';
import Footer from '@/components/common/Footer';
import Loader from '@/components/common/Loader';
import CaregiverBanner from '@/components/common/CaregiverBanner';

// Pages are lazy-loaded so each route only pulls its own code (and heavy deps
// like recharts) when the user actually navigates there. This keeps the
// initial bundle small and the app responsive on first paint.
const Home = lazy(() => import('@/pages/Home'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const HealthMetrics = lazy(() => import('@/pages/HealthMetrices'));
const Medicines = lazy(() => import('@/pages/Medicines'));
const Appointments = lazy(() => import('@/pages/Appointments'));
const HealthRecords = lazy(() => import('@/pages/HealthRecords'));
const Profile = lazy(() => import('@/pages/Profile'));
const Family = lazy(() => import('@/pages/Family'));
const AcceptInvite = lazy(() => import('@/pages/AcceptInvite'));
const LabResults = lazy(() => import('@/pages/LabResults'));
const Diabetes = lazy(() => import('@/pages/Diabetes'));
const HealthReport = lazy(() => import('@/pages/HealthReport'));
const EcoHealth = lazy(() => import('@/pages/EcoHealth'));
const Routine = lazy(() => import('@/pages/Routine'));
const Doctors = lazy(() => import('@/pages/Doctors'));
const Teleconsult = lazy(() => import('@/pages/Teleconsult'));
const Precautions = lazy(() => import('@/pages/Precautions'));
const NotFound = lazy(() => import('@/pages/NotFound'));

// Layout component for authenticated pages
const AuthenticatedLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <CaregiverBanner />
            {children}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

const App = () => {
  const { isAuthenticated, isLoading, fetchCurrentUser } = useAuthStore();
  const { fetchProfiles, fetchPendingInvites } = useProfileStore();

  // Fetch current user on app load if token exists
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !isAuthenticated) {
      fetchCurrentUser();
    }
  }, [isAuthenticated, fetchCurrentUser]);

  // Once authenticated, hydrate profile state.
  useEffect(() => {
    if (isAuthenticated) {
      fetchProfiles();
      fetchPendingInvites();
    }
  }, [isAuthenticated]);

  // Show loader while checking authentication
  if (isLoading) {
    return <Loader fullScreen message="Loading..." />;
  }

  return (
    <Router>
      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#363636',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            borderRadius: '0.75rem',
            padding: '1rem',
          },
          success: {
            iconTheme: {
              primary: '#22c55e',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <Suspense fallback={<Loader fullScreen message="Loading..." />}>
        <Routes>
          <Route
            path="/"
            element={
              <PublicRoute>
                <Home />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Dashboard />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/health-metrics"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <HealthMetrics />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/medicines"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Medicines />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Appointments />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/health-records"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <HealthRecords />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/lab-results"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <LabResults />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/diabetes"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Diabetes />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/health-report"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <HealthReport />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/eco"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <EcoHealth />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/routine"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Routine />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctors"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Doctors />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teleconsult/:id"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Teleconsult />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/precautions"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Precautions />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Profile />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/family"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Family />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/invites/:token"
            element={
              <ProtectedRoute>
                <AcceptInvite />
              </ProtectedRoute>
            }
          />

          {/* Catch all - 404 */}
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
};

export default App;
