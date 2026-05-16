import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store';
import Loader from './Loader';

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, isLoading, fetchCurrentUser } = useAuthStore();

  useEffect(() => {
    // Fetch current user if token exists but user data is not loaded
    const token = localStorage.getItem('token');
    if (token && !isAuthenticated) {
      fetchCurrentUser();
    }
  }, [isAuthenticated, fetchCurrentUser]);

  const token = localStorage.getItem('token');

  // While a token exists but auth hasn't been confirmed yet, wait on the
  // loader instead of redirecting. Redirecting here causes a /login flash and
  // can race with PublicRoute into a bounce loop. The effect above verifies
  // the token; a bad token gets cleared + redirected by the axios 401 handler.
  if (isLoading || (token && !isAuthenticated)) {
    return <Loader fullScreen message="Authenticating..." />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render children if authenticated
  return <>{children}</>;
};

export default ProtectedRoute;

// Public Route - Redirect to dashboard if already logged in
export const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};