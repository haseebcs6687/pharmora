import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Pill, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const data = await login(email, password);
      // Fetch user role to determine redirection
      const userRole = data?.user ? (await login(email, password)).role : null;
      // We will let the context finish updating and use the returned profile's role or query it directly
      // Wait, let's let AuthContext flow update, or check directly:
      // Actually, standard behaviour is to await login(), then grab role from the current context state, 
      // or check where role is returned by the hook's updated session.
      // Let's redirect in a settimeout/tick, or check the role directly from the public users table!
      // This is extremely safe:
      const { data: profile } = await login(email, password).then(async (d) => {
        // Wait, standard login resolves after user is set. Let's just fetch it:
        const { data: userProfile } = await import('../lib/supabase').then(m => 
          m.supabase.from('users').select('role').eq('id', d.user.id).single()
        );
        return { data: userProfile };
      });
      
      const role = profile?.role || 'patient';
      if (role === 'pharmacist') {
        navigate('/pharmacy-dash');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="auth-card animate-fadeIn">
        <div className="auth-logo">
          <div className="logo-icon"><Pill size={24} /></div>
          <h2>Phar<span className="text-accent">mora</span></h2>
          <p className="auth-subtitle">Pakistan's Real-Time Pharmacy Network</p>
        </div>

        <h3 className="auth-title">Welcome Back</h3>
        <p className="auth-desc">Sign in to your account to continue</p>

        {error && (
          <div className="auth-error animate-shake">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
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
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full mt-2" disabled={submitting}>
            {submitting ? (
              <span className="spinner spinner-white"></span>
            ) : (
              <>
                <LogIn size={16} /> Sign In
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register" className="auth-link">Create one now</Link>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f9fafb;
          padding: 24px;
        }
        .auth-card {
          width: 100%;
          max-width: 420px;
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
        .spinner-white {
          border-color: rgba(255,255,255,0.3);
          border-top-color: white;
          width: 18px;
          height: 18px;
        }
      `}</style>
    </div>
  );
}
