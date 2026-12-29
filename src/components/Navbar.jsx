import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Pill, Search, LayoutDashboard, Store, Menu, X, ChevronRight, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const navLinks = [
    { to: '/search', label: 'Find Medicine', icon: Search },
    { to: '/patient', label: 'My Requests', icon: LayoutDashboard },
    { to: '/pharmacy-dash', label: 'For Pharmacies', icon: Store },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-inner">
          {/* Logo */}
          <Link to="/" className="nav-logo">
            <div className="nav-logo-icon">
              <Pill size={20} />
            </div>
            <span className="nav-logo-text">Phar<span style={{ color: 'var(--accent)' }}>mora</span></span>
          </Link>

          {/* Desktop Links */}
          <div className="nav-links hide-mobile">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className={`nav-link ${isActive(to) ? 'active' : ''}`}>
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>

          {/* CTA / Auth */}
          <div className="nav-cta hide-mobile">
            {user ? (
              <div className="nav-auth-row">
                <span className="nav-user-email">{user.email}</span>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  <LogOut size={15} /> Logout
                </button>
              </div>
            ) : (
              <>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/login')}>
                  <LogIn size={15} /> Login
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/search')}>
                  <Search size={15} /> Search Medicine
                </button>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button className="btn btn-icon hide-desktop" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} style={{ color: 'var(--text-secondary)' }}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="nav-mobile-menu">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className="nav-mobile-link" onClick={() => setMenuOpen(false)}>
                <Icon size={18} />
                {label}
                <ChevronRight size={16} className="ml-auto" />
              </Link>
            ))}
            {user ? (
              <>
                <div className="nav-mobile-user">{user.email}</div>
                <button className="btn btn-secondary w-full mt-3" onClick={() => { handleLogout(); setMenuOpen(false); }}>
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-primary w-full mt-3" onClick={() => { navigate('/login'); setMenuOpen(false); }}>
                  <LogIn size={16} /> Login
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <style>{`
        .navbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          background: rgba(255,255,255,0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          height: 72px;
        }
        .nav-inner {
          display: flex; align-items: center; justify-content: space-between;
          height: 72px; gap: 32px;
        }
        .nav-logo {
          display: flex; align-items: center; gap: 10px;
          text-decoration: none;
        }
        .nav-logo-icon {
          width: 36px; height: 36px; border-radius: 10px;
          background: var(--accent);
          display: flex; align-items: center; justify-content: center;
          color: white; flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(37,99,235,0.25);
        }
        .nav-logo-text { font-size: 1.25rem; font-weight: 800; color: var(--text-primary); }
        .nav-links { display: flex; align-items: center; gap: 4px; flex: 1; }
        .nav-link {
          display: flex; align-items: center; gap: 7px;
          padding: 8px 14px; border-radius: var(--radius-md);
          font-size: 0.875rem; font-weight: 500;
          color: var(--text-secondary); transition: var(--transition);
        }
        .nav-link:hover { color: var(--text-primary); background: var(--bg-secondary); }
        .nav-link.active { color: var(--accent); background: var(--accent-light); }
        .nav-cta { display: flex; gap: 8px; align-items: center; }
        .nav-auth-row { display: flex; align-items: center; gap: 12px; }
        .nav-user-email { font-size: 0.85rem; color: var(--text-secondary); font-weight: 500; }
        .nav-mobile-user { padding: 12px 16px; font-size: 0.85rem; color: var(--text-secondary); font-weight: 500; text-align: center; border-top: 1px solid var(--border); margin-top: 8px; }
        .hide-desktop { display: none; }
        .nav-mobile-menu {
          padding: 16px 0 24px;
          display: flex; flex-direction: column; gap: 4px;
          animation: fadeIn 0.2s ease;
        }
        .nav-mobile-link {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 16px; border-radius: var(--radius-md);
          font-size: 0.95rem; font-weight: 500;
          color: var(--text-secondary); transition: var(--transition);
        }
        .nav-mobile-link:hover { background: var(--bg-secondary); color: var(--text-primary); }
        .ml-auto { margin-left: auto; }
        @media (max-width: 768px) {
          .hide-mobile { display: none !important; }
          .hide-desktop { display: flex !important; }
          .navbar { height: auto; min-height: 64px; }
          .nav-inner { height: 64px; }
        }
      `}</style>
    </nav>
  );
}
