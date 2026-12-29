import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import SearchPage from './pages/SearchPage';
import PharmacyDetailPage from './pages/PharmacyDetailPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';
import DemoLoginPage from './pages/DemoLoginPage';
import { AuthProvider } from './context/AuthContext';
import { isDemo } from './lib/config';

// Loaded on demand: the chart library is large and only this page needs it.
const PharmacyDashboardPage = lazy(() => import('./pages/PharmacyDashboardPage'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/pharmacy/:id" element={<PharmacyDetailPage />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={isDemo ? <DemoLoginPage /> : <LoginPage />} />
          <Route path="/register" element={isDemo ? <DemoLoginPage /> : <RegisterPage />} />
          
          {/* Patient Routes - Protected */}
          <Route 
            path="/patient" 
            element={
              <ProtectedRoute requiredRole="patient">
                <PatientDashboardPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Pharmacist Routes - Protected */}
          <Route 
            path="/pharmacy-dash" 
            element={
              <ProtectedRoute requiredRole="pharmacist">
                <Suspense fallback={<div className="page loading-spinner"><div className="spinner" /></div>}>
                  <PharmacyDashboardPage />
                </Suspense>
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<div className="page empty-state"><p>Page not found.</p><Link to="/" className="btn btn-primary mt-4">Go home</Link></div>} />
        </Routes>
        {isDemo && (
          <div className="demo-bar">Demo: pharmacies, prices and stock are made up. No real pharmacy is contacted.</div>
        )}
      </BrowserRouter>
    </AuthProvider>
  );
}
