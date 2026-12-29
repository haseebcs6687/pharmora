import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  // If auth state is still fetching, show a clean loading indicator
  if (loading) {
    return (
      <div className="page flex items-center justify-center" style={{ minHeight: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Redirect to landing if role does not match required role
  if (requiredRole && role !== requiredRole) {
    console.warn(`Access denied. User role: ${role}. Required role: ${requiredRole}`);
    return <Navigate to="/" replace />;
  }

  return children;
}
