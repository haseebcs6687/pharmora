import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import SearchPage from './pages/SearchPage';
import PharmacyDetailPage from './pages/PharmacyDetailPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import PharmacyDashboardPage from './pages/PharmacyDashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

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
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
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
                <PharmacyDashboardPage />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
