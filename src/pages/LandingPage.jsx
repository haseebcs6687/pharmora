import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Pill, MapPin, Clock, Star, ShieldCheck, Zap, ArrowRight,
  Store, BarChart3, Bell, Users, ChevronRight, CheckCircle
} from 'lucide-react';
import { pharmacies } from '../data/pharmacies';
import { medicines } from '../data/medicines';
import { stockData } from '../data/stock';

const features = [
  { icon: Search, title: 'Real-Time Stock Search', desc: 'Search by brand or generic name. See exactly how many units each pharmacy has available right now.' },
  { icon: MapPin, title: 'Map & Distance Sorting', desc: 'Find pharmacies near you on an interactive map. Sort by distance, price, or customer rating.' },
  { icon: ShieldCheck, title: 'Verified Pharmacies', desc: 'Every pharmacy on Pharmora is verified, rated, and reviewed by real patients across Pakistan.' },
];

const howItWorks = [
  { step: '01', title: 'Search Your Medicine', desc: 'Type a brand or generic name', icon: Search },
  { step: '02', title: 'See Live Stock', desc: 'Compare quantity & price across pharmacies', icon: Pill },
  { step: '03', title: 'Reserve & Go', desc: 'Reserve your dose and collect from pharmacy', icon: CheckCircle },
];

export default function LandingPage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="page">
      {/* HERO */}
      <section className="hero-section">
        {/* Floating dots background */}
        <div className="floating-dots">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="dot"
              style={{
                left: `${Math.random() * 100}%`,
                animationDuration: `${6 + Math.random() * 10}s`,
                animationDelay: `${Math.random() * 8}s`,
                width: `${3 + Math.random() * 5}px`,
                height: `${3 + Math.random() * 5}px`,
                opacity: 0.15 + Math.random() * 0.2,
              }}
            />
          ))}
        </div>

        <div className="container">
          <div className="hero-content animate-fadeInUp">
            <h1 className="hero-title">
              Find Your Medicine.<br />
              <span style={{ color: 'var(--accent)' }}>Instantly.</span>
            </h1>
            <p className="hero-subtitle">
              Search any medicine and see real-time stock levels across pharmacies near you.
              Compare prices, check quantities, and reserve with one tap.
            </p>

            {/* Search Bar */}
            <form className="hero-search" onSubmit={handleSearch}>
              <div className="hero-search-inner">
                <Search size={20} className="search-icon-abs" />
                <input
                  className="hero-input"
                  placeholder="Search medicine (e.g. Panadol, Paracetamol, fever...)"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary hero-search-btn">
                  Search <ArrowRight size={16} />
                </button>
              </div>
            </form>

            {/* Quick Tags */}
            <div className="flex flex-wrap gap-2 mt-4">
              {['Panadol', 'Paracetamol', 'Brufen', 'Zyrtec', 'Ventolin'].map(tag => (
                <button key={tag} className="chip"
                  onClick={() => navigate(`/search?q=${tag}`)}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {[
              { value: '8+', label: 'Partner Pharmacies' },
              { value: '20+', label: 'Medicines Listed' },
              { value: '3', label: 'Cities Covered' },
              { value: '24/7', label: 'Emergency Access' },
            ].map((s, i) => (
              <div key={i} className="stat-item animate-fadeInUp" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="stat-number">{s.value}</div>
                <div className="stat-label-text">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="text-3xl font-bold">How Pharmora Works</h2>
            <p className="text-muted mt-2">Find and reserve medicine in 3 simple steps</p>
          </div>
          <div className="grid-3 mt-8">
            {howItWorks.map(({ step, title, desc, icon: Icon }, i) => (
              <div key={i} className="hiw-card card animate-fadeInUp" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="hiw-step">{step}</div>
                <div className="hiw-icon-wrap"><Icon size={28} /></div>
                <h3 className="font-semibold text-lg mt-3">{title}</h3>
                <p className="text-muted text-sm mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES - 3 icon cards */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header">
            <h2 className="text-3xl font-bold">Everything You Need</h2>
            <p className="text-muted mt-2">Powerful tools for patients and pharmacies alike</p>
          </div>
          <div className="grid-3 mt-8">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <div key={i} className="card feature-card animate-fadeInUp" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="feature-icon">
                  <Icon size={24} />
                </div>
                <h3 className="font-semibold mt-4">{title}</h3>
                <p className="text-muted text-sm mt-2" style={{ lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PHARMACIES PREVIEW */}
      <section className="section">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold">Partner Pharmacies</h2>
              <p className="text-muted mt-1">Trusted pharmacies on the Pharmora network</p>
            </div>
            <button className="btn btn-secondary" onClick={() => navigate('/search')}>
              View All <ChevronRight size={16} />
            </button>
          </div>
          <div className="grid-4">
            {pharmacies.slice(0, 4).map((ph, i) => (
              <div key={ph.id} className="card pharmacy-preview-card animate-fadeInUp"
                style={{ animationDelay: `${i * 0.1}s`, cursor: 'pointer' }}
                onClick={() => navigate(`/pharmacy/${ph.id}`)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="pp-icon"><Pill size={20} /></div>
                  <div>
                    {ph.isOpen24h && <span className="badge badge-success">24h</span>}
                    {ph.isEmergency && <span className="badge badge-danger ml-1">Emergency</span>}
                  </div>
                </div>
                <h3 className="font-semibold">{ph.name}</h3>
                <p className="text-xs text-muted mt-1 flex items-center gap-1">
                  <MapPin size={11} /> {ph.area}, {ph.city}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--amber-500)' }}>
                    <Star size={11} fill="currentColor" /> {ph.rating} ({ph.reviews})
                  </div>
                  <span className="text-xs text-muted">{ph.isOpen24h ? 'Open Now' : ph.openTime + ' – ' + ph.closeTime}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2 className="text-3xl font-bold">Ready to find your medicine?</h2>
              <p className="text-muted mt-2">Join thousands of patients using Pharmora across Pakistan.</p>
            </div>
            <div className="flex gap-3">
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/search')}>
                <Search size={18} /> Search Medicine
              </button>
              <button className="btn btn-secondary btn-lg" onClick={() => navigate('/pharmacy-dash')}>
                <Store size={18} /> I'm a Pharmacy
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="footer-logo-icon">
                <Pill size={14} color="white" />
              </div>
              <span className="font-bold" style={{ color: 'var(--text-primary)' }}>Pharmora</span>
            </div>
            <p className="text-xs text-muted">© 2026 Pharmora. Pakistan's Real-Time Pharmacy Network.</p>
          </div>
        </div>
      </footer>

      <style>{`
        .hero-section {
          padding: 120px 0 80px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .floating-dots {
          position: absolute; inset: 0; pointer-events: none; overflow: hidden;
        }
        .dot {
          position: absolute; bottom: -10px;
          background: var(--accent);
          border-radius: 50%;
          animation: floatDot linear infinite;
        }
        .hero-content { max-width: 720px; margin: 0 auto; position: relative; z-index: 1; }
        .hero-title { font-size: 64px; font-weight: 700; line-height: 1.1; margin-bottom: 20px; color: var(--text-primary); }
        .hero-subtitle { font-size: 1.15rem; color: var(--text-secondary); line-height: 1.8; max-width: 560px; margin: 0 auto 32px; }
        .hero-search {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          padding: 6px;
          box-shadow: var(--shadow-md);
          max-width: 600px;
          margin: 0 auto;
        }
        .hero-search-inner { display: flex; align-items: center; gap: 8px; position: relative; }
        .search-icon-abs { position: absolute; left: 16px; color: var(--accent); flex-shrink: 0; }
        .hero-input { flex: 1; background: none; border: none; outline: none; color: var(--text-primary); font-size: 0.95rem; padding: 10px 10px 10px 46px; }
        .hero-input::placeholder { color: var(--text-muted); }
        .hero-search-btn { flex-shrink: 0; border-radius: var(--radius-lg); }
        .stats-section { padding: 48px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); background: var(--bg-secondary); }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; text-align: center; }
        .stat-number { font-size: 2.5rem; font-weight: 800; color: var(--accent); }
        .stat-label-text { font-size: 0.85rem; margin-top: 4px; color: var(--text-secondary); }
        .section-header { text-align: center; }
        .hiw-card { text-align: center; }
        .hiw-step { font-size: 3rem; font-weight: 800; color: var(--accent); line-height: 1; }
        .hiw-icon-wrap { width: 56px; height: 56px; border-radius: var(--radius-md); background: var(--accent-light); display: flex; align-items: center; justify-content: center; color: var(--accent); margin: 12px auto 0; }
        .feature-card { text-align: left; }
        .feature-icon { width: 48px; height: 48px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; background: var(--accent-light); color: var(--accent); }
        .pp-icon { width: 44px; height: 44px; border-radius: var(--radius-md); background: var(--accent-light); display: flex; align-items: center; justify-content: center; color: var(--accent); }
        .pharmacy-preview-card:hover { transform: translateY(-4px); }
        .ml-1 { margin-left: 4px; }
        .cta-banner { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 48px; display: flex; align-items: center; justify-content: space-between; gap: 32px; }
        .footer { padding: 32px 0; border-top: 1px solid var(--border); background: var(--bg-secondary); }
        .footer-logo-icon { width: 28px; height: 28px; border-radius: 8px; background: var(--accent); display: flex; align-items: center; justify-content: center; }
        @media (max-width: 900px) {
          .hero-title { font-size: 2.5rem; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .cta-banner { flex-direction: column; text-align: center; }
        }
        @media (max-width: 768px) {
          .hero-section { padding: 80px 0 48px; }
          .hero-title { font-size: 2rem; }
          .hero-search-btn { display: none; }
        }
      `}</style>
    </div>
  );
}
