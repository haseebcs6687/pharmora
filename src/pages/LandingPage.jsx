import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Pill, MapPin, Star, ShieldCheck, ArrowRight,
  Store, ChevronRight, CheckCircle, Languages
} from 'lucide-react';
import { getMedicines, getPharmacies } from '../lib/queries';

const features = [
  { icon: Search, title: 'Compare Stock and Price', desc: 'Search by brand or generic name. See the quantity, price and expiry date that each pharmacy has listed.' },
  { icon: Languages, title: 'Spelling and Urdu Help', desc: 'Words like "bukhar" and misspelled brand names are matched to the catalogue. AI is asked only when a normal search finds nothing.' },
  { icon: ShieldCheck, title: 'Private Reservations', desc: 'Only you and the pharmacy you choose can see your name and phone number. The database enforces this.' },
];

// Fixed values, so the background does not jump on every render.
const DOTS = Array.from({ length: 20 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  animationDuration: `${6 + ((i * 7) % 10)}s`,
  animationDelay: `${(i * 3) % 8}s`,
  width: `${3 + (i % 5)}px`,
  height: `${3 + (i % 5)}px`,
  opacity: 0.15 + (i % 5) * 0.04,
}));

const howItWorks = [
  { step: '01', title: 'Search Your Medicine', desc: 'Type a brand or generic name', icon: Search },
  { step: '02', title: 'Compare Pharmacies', desc: 'See quantity and price at each pharmacy', icon: Pill },
  { step: '03', title: 'Send a Request', desc: 'The pharmacy confirms it, then you collect', icon: CheckCircle },
];

export default function LandingPage() {
  const [query, setQuery] = useState('');
  const [catalogue, setCatalogue] = useState({ pharmacies: [], medicines: [] });
  const { pharmacies, medicines } = catalogue;
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getPharmacies(), getMedicines()]).then(
      ([phs, meds]) => setCatalogue({ pharmacies: phs, medicines: meds }),
      (error) => console.warn('Catalogue not loaded:', error.message),
    );
  }, []);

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
          {DOTS.map((style, i) => <div key={i} className="dot" style={style} />)}
        </div>

        <div className="container">
          <div className="hero-content animate-fadeInUp">
            <h1 className="hero-title">
              Find Your Medicine.<br />
              <span style={{ color: 'var(--accent)' }}>Instantly.</span>
            </h1>
            <p className="hero-subtitle">
              Compare medicine stock and prices across pharmacies,
              then send a reservation request.
            </p>

            {/* Search Bar */}
            <form className="hero-search" onSubmit={handleSearch}>
              <div className="hero-search-inner">
                <Search size={20} className="search-icon-abs" />
                <input
                  className="hero-input"
                  aria-label="Medicine name"
                  placeholder="e.g. Panadol or bukhar"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary hero-search-btn">
                  Search <ArrowRight size={16} />
                </button>
              </div>
            </form>

            {/* Quick Tags */}
            <div className="flex flex-wrap gap-2 mt-4 justify-center">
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
      {pharmacies.length > 0 && <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {[
              { value: pharmacies.length, label: 'Pharmacies' },
              { value: medicines.length, label: 'Medicines' },
              { value: new Set(pharmacies.map((p) => p.city)).size, label: 'Cities' },
            ].map((s, i) => (
              <div key={i} className="stat-item animate-fadeInUp" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="stat-number">{s.value}</div>
                <div className="stat-label-text">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>}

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
            <p className="text-muted mt-2">For patients and pharmacies</p>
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
      {pharmacies.length > 0 && <section className="section">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold">Pharmacies</h2>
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
                  </div>
                </div>
                <h3 className="font-semibold">{ph.name}</h3>
                <p className="text-xs text-muted mt-1 flex items-center gap-1">
                  <MapPin size={11} /> {ph.area}, {ph.city}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--amber-500)' }}>
                    <Star size={11} fill="currentColor" /> {ph.rating}
                  </div>
                  <span className="text-xs text-muted">{ph.isOpen24h ? 'Open 24 hours' : ph.openTime + ' – ' + ph.closeTime}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>}

      {/* CTA BANNER */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2 className="text-3xl font-bold">Ready to find your medicine?</h2>
              <p className="text-muted mt-2">Search by brand name, generic name or common use.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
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
            <p className="text-xs text-muted">© 2026 Pharmora</p>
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
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; text-align: center; }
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
          .cta-banner { flex-direction: column; text-align: center; padding: 32px 20px; }
        }
        @media (max-width: 768px) {
          .hero-section { padding: 80px 0 48px; }
          .hero-title { font-size: 2rem; }
          .hero-search-btn { padding: 10px 14px; }
          .hero-input { min-width: 0; }
        }
      `}</style>
    </div>
  );
}
