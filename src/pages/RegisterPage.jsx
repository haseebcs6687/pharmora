import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Pill, UserPlus, AlertCircle, ShieldAlert, CheckCircle, User, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('patient'); // 'patient' or 'pharmacist'
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await register(email, password, selectedRole);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="auth-card animate-fadeIn">
        <div className="auth-logo">
          <div className="logo-icon"><Pill size={24} /></div>
          <h2>Phar<span className="text-accent">mora</span></h2>
          <p className="auth-subtitle">Pakistan's Real-Time Pharmacy Network</p>
        </div>

        {success ? (
          <div className="auth-success-state animate-fadeIn text-center">
            <div className="success-icon"><CheckCircle size={40} /></div>
            <h3>Registration Successful!</h3>
            <p className="text-muted text-sm mt-2">
              Your account has been successfully created as a <strong>{selectedRole === 'pharmacist' ? 'Pharmacist' : 'Patient'}</strong>.
            </p>
            <p className="text-accent text-sm font-semibold mt-4">
              Redirecting you to login...
            </p>
          </div>
        ) : (
          <>
            <h3 className="auth-title">Create Account</h3>
            <p className="auth-desc">Get started with Pharmora today</p>

            {error && (
              <div className="auth-error animate-shake">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              {/* Role Selection Cards */}
              <div className="form-group">
                <label className="label">Select Account Type</label>
                <div className="role-cards-grid">
                  <button
                    type="button"
                    className={`role-card ${selectedRole === 'patient' ? 'active' : ''}`}
                    onClick={() => setSelectedRole('patient')}
                    disabled={submitting}
                  >
                    <div className="role-icon-badge"><User size={18} /></div>
                    <span className="role-title">Patient</span>
                    <span className="role-desc">Search meds & manage refills</span>
                  </button>

                  <button
                    type="button"
                    className={`role-card ${selectedRole === 'pharmacist' ? 'active' : ''}`}
                    onClick={() => setSelectedRole('pharmacist')}
                    disabled={submitting}
                  >
                    <div className="role-icon-badge"><Store size={18} /></div>
                    <span className="role-title">Pharmacist</span>
                    <span className="role-desc">Manage stock & reservations</span>
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="label" htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="form-group">
                <label className="label" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="form-group">
                <label className="label" htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="input"
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2" disabled={submitting}>
                {submitting ? (
                  <span className="spinner spinner-white"></span>
                ) : (
                  <>
                    <UserPlus size={16} /> Register Account
                  </>
                )}
              </button>
            </form>

            <div className="auth-footer">
              Already have an account? <Link to="/login" className="auth-link">Sign in instead</Link>
            </div>
          </>
        )}
      </div>

      <style>{`
        .register-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f9fafb;
          padding: 24px;
        }
        .auth-card {
          width: 100%;
          max-width: 480px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }
        .auth-logo {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 28px;
        }
        .logo-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: var(--accent);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin-bottom: 12px;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
        }
        .auth-logo h2 {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--text-primary);
          margin: 0;
        }
        .text-accent {
          color: var(--accent);
        }
        .auth-subtitle {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 4px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .auth-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 4px 0;
          text-align: center;
        }
        .auth-desc {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin: 0 0 24px 0;
          text-align: center;
        }
        .auth-error {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #fef2f2;
          border: 1px solid #fee2e2;
          color: #ef4444;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          margin-bottom: 20px;
          font-weight: 500;
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .role-cards-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin-top: 6px;
        }
        .role-card {
          border: 1px solid #e5e7eb;
          background: #ffffff;
          border-radius: 12px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }
        .role-card:hover {
          border-color: #cbd5e1;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.04);
        }
        .role-card.active {
          border-color: var(--accent);
          background: rgba(37, 99, 235, 0.02);
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
        }
        .role-icon-badge {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          margin-bottom: 8px;
          transition: all 0.2s ease;
        }
        .role-card.active .role-icon-badge {
          background: var(--accent);
          color: #ffffff;
        }
        .role-title {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .role-desc {
          font-size: 0.72rem;
          color: var(--text-secondary);
          margin-top: 4px;
          line-height: 1.2;
        }
        .auth-footer {
          margin-top: 24px;
          font-size: 0.875rem;
          color: var(--text-secondary);
          text-align: center;
        }
        .auth-link {
          color: var(--accent);
          font-weight: 600;
          text-decoration: none;
          transition: var(--transition);
        }
        .auth-link:hover {
          color: #1d4ed8;
          text-decoration: underline;
        }
        .auth-success-state {
          padding: 24px 0;
        }
        .success-icon {
          color: #10b981;
          margin-bottom: 16px;
        }
        .success-icon svg {
          animation: scaleUp 0.3s ease;
        }
        @keyframes scaleUp {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
