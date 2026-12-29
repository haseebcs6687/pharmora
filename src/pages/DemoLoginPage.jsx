import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Store, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';

/** Replaces the sign-in and register pages in demo mode, so nobody types a real password. */
export default function DemoLoginPage() {
  const { loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const enter = (role) => {
    const home = role === 'pharmacist' ? '/pharmacy-dash' : '/patient';
    const from = location.state?.from;
    loginAsDemo(role);
    navigate(role === 'patient' && from?.startsWith('/pharmacy/') ? from : home);
  };

  return (
    <div className="page container" style={{ paddingTop: 120, maxWidth: 480, textAlign: 'center' }}>
      <h1 className="text-2xl font-bold">Try the demo</h1>
      <p className="text-muted mt-2 mb-6">
        No account needed. Send a request as a patient, then switch to the pharmacist to confirm it.
        Reloading the page resets everything.
      </p>
      <button className="btn btn-primary w-full btn-lg" onClick={() => enter('patient')}>
        <User size={18} /> Continue as patient
      </button>
      <button className="btn btn-secondary w-full btn-lg mt-3" onClick={() => enter('pharmacist')}>
        <Store size={18} /> Continue as pharmacist
      </button>
    </div>
  );
}
