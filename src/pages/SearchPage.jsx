import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Star, Clock, SlidersHorizontal, X, Pill, AlertCircle, CheckCircle,
} from 'lucide-react';
import { getPharmacies, searchStock } from '../lib/queries';
import LoadError from '../components/LoadError';
import { normalizeSearchQuery } from '../lib/aiSearch';

const SORT_OPTIONS = [
  { value: 'availability', label: 'Best Availability' },
  { value: 'price_asc',    label: 'Price: Low to High' },
  { value: 'price_desc',   label: 'Price: High to Low' },
  { value: 'rating',       label: 'Highest Rated' },
  { value: 'name',         label: 'Pharmacy Name' },
];

function StarDisplay({ rating }) {
  return (
    <span className="stars">
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={12} fill={n <= Math.round(rating) ? 'currentColor' : 'none'} />
      ))}
      <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}> {rating}</span>
    </span>
  );
}

function PharmacyResultCard({ pharmacy, stockItem, requiredQty, onView }) {
  const sufficient = stockItem.quantity >= requiredQty;

  return (
    <div className={`result-card card ${sufficient ? '' : 'card-low'}`}>
      <div className="result-main">
        <div className="flex gap-3 items-start flex-1">
          <div className="pharm-avatar"><Pill size={18} /></div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold">{pharmacy.name}</h3>
              {pharmacy.isOpen24h && <span className="badge badge-success">24h Open</span>}
            </div>
            <p className="text-xs text-muted mt-1 flex items-center gap-1">
              <MapPin size={11} /> {pharmacy.address}
            </p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <StarDisplay rating={pharmacy.rating} />
              <span className="text-xs text-muted flex items-center gap-1">
                <Clock size={11} /> {pharmacy.isOpen24h ? 'Open 24h' : `${pharmacy.openTime}–${pharmacy.closeTime}`}
              </span>
            </div>
          </div>
        </div>

        <div className="result-stock-col">
          <div className="stock-qty-block">
            <div className={`stock-qty ${sufficient ? 'text-success' : 'text-danger'}`}>
              {stockItem.quantity}
            </div>
            <div className="text-xs text-muted">units in stock</div>
          </div>
          <div className="stock-price-block">
            <div className="stock-price">PKR {stockItem.price}</div>
            <div className="text-xs text-muted">per unit</div>
          </div>
          <div>
            {sufficient ? (
              <span className="badge badge-success"><CheckCircle size={11} /> Sufficient</span>
            ) : stockItem.quantity > 0 ? (
              <span className="badge badge-warning"><AlertCircle size={11} /> Partial</span>
            ) : (
              <span className="badge badge-danger"><X size={11} /> Out of Stock</span>
            )}
          </div>
          {sufficient && (
            <div className="text-xs text-muted">
              Total: <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>PKR {(stockItem.price * requiredQty).toLocaleString()}</span>
            </div>
          )}
          <button className="btn btn-primary btn-sm mt-2" onClick={() => onView(pharmacy.id)}>
            View Pharmacy
          </button>
        </div>
      </div>

      <div className="flex gap-4 mt-3 pt-3" style={{ borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
        <span className="text-xs text-muted">Batch: <span style={{ color: 'var(--text-primary)' }}>{stockItem.batchNo}</span></span>
        <span className="text-xs text-muted">Expiry: <span>{stockItem.expiryDate}</span></span>
        <span className="text-xs text-muted">City: <span style={{ color: 'var(--text-primary)' }}>{pharmacy.city}</span></span>
      </div>
    </div>
  );
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = (searchParams.get('q') || '').trim();
  const [requiredQty, setRequiredQty] = useState(1);
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [only24h, setOnly24h] = useState(false);
  const [sortBy, setSortBy] = useState('availability');
  const [showFilters, setShowFilters] = useState(false);
  const [places, setPlaces] = useState([]);
  const [found, setFound] = useState(null);

  // Results belong to one search. Until they match the current one, the page is loading.
  const searchKey = JSON.stringify([query, selectedCity, requiredQty]);
  const loading = found?.key !== searchKey;
  const correction = loading ? null : found.correction;

  useEffect(() => {
    getPharmacies().then(setPlaces, () => setPlaces([]));
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      let items = await searchStock(query, selectedCity, requiredQty);
      // Spelling and translation help is used only when the plain search finds nothing.
      let correction = query && items.length === 0 ? await normalizeSearchQuery(query) : null;
      if (correction) items = await searchStock(correction.term, selectedCity, requiredQty);
      if (items.length === 0) correction = null;
      return { items, correction };
    };
    load()
      .catch((error) => ({ items: [], error: error.message }))
      .then((result) => {
        if (active) setFound({ key: searchKey, ...result });
      });
    return () => {
      active = false;
    };
  }, [query, selectedCity, requiredQty, searchKey]);

  // Sort results
  const sortedResults = useMemo(() => {
    const wanted = (found?.items || []).filter(({ pharmacy }) =>
      (!selectedArea || pharmacy.area === selectedArea) &&
      (!only24h || pharmacy.isOpen24h));
    return wanted.sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':  return a.stock.price - b.stock.price;
        case 'price_desc': return b.stock.price - a.stock.price;
        case 'rating':     return b.pharmacy.rating - a.pharmacy.rating;
        case 'name':       return a.pharmacy.name.localeCompare(b.pharmacy.name);
        case 'availability':
        default: {
          const aOk = a.stock.quantity >= requiredQty ? 1 : 0;
          const bOk = b.stock.quantity >= requiredQty ? 1 : 0;
          return bOk - aOk || b.stock.quantity - a.stock.quantity;
        }
      }
    });
  }, [found, sortBy, requiredQty, selectedArea, only24h]);

  const sufficientCount = sortedResults.filter(r => r.stock.quantity >= requiredQty).length;

  const handleSearch = (e) => {
    e.preventDefault();
    const text = new FormData(e.currentTarget).get('q').trim();
    setSearchParams(text ? { q: text } : {});
  };

  const clearFilters = () => {
    setSelectedArea(''); setSelectedCity('');
    setOnly24h(false);
    setRequiredQty(1);
  };

  const hasFilters = selectedArea || selectedCity || only24h || requiredQty > 1;

  const unique = (values) => [...new Set(values)].sort();
  const cities = unique(places.map((p) => p.city));
  const areas = unique(places.filter((p) => !selectedCity || p.city === selectedCity).map((p) => p.area));

  if (!loading && found.error) return <LoadError message={found.error} />;

  return (
    <div className="page" style={{ paddingTop: 88 }}>
      {/* Top Search Bar */}
      <div className="search-top-bar">
        <div className="container">
          <form className="search-bar-row" onSubmit={handleSearch}>
            <div className="search-input-wrap" style={{ position: 'relative' }}>
              <Search size={18} className="si-icon" />
              <input
                key={query}
                name="q"
                className="input search-main-input"
                aria-label="Medicine name"
                placeholder="Medicine name or common use"
                maxLength={80}
                defaultValue={query}
              />
              {query && <button type="button" className="btn btn-icon si-clear" aria-label="Clear search" onClick={() => setSearchParams({})}><X size={16} /></button>}
            </div>
            <input
              type="number" min="1" max="9999"
              className="input qty-input"
              aria-label="Quantity needed"
              placeholder="Qty needed"
              value={requiredQty}
              onChange={e => setRequiredQty(Number(e.target.value) || 1)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
            <button type="button" className={`btn btn-secondary ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(f => !f)}>
              <SlidersHorizontal size={16} /> Filters {hasFilters && <span className="filter-dot" />}
            </button>
          </form>

          {correction && (
            <div className="ai-corrected-pill mt-3 animate-fadeIn">
              Showing results for <span className="font-bold text-accent">{correction.term}</span>{correction.byAi && ' · corrected by AI'}
            </div>
          )}

          {showFilters && (
            <div className="filter-panel animate-fadeIn">
              <div className="flex flex-wrap gap-3 items-center">
                <select className="select" style={{ width: 'auto', minWidth: 140 }} aria-label="City" value={selectedCity} onChange={e => { setSelectedCity(e.target.value); setSelectedArea(''); }}>
                  <option value="">All Cities</option>
                  {cities.map(c => <option key={c}>{c}</option>)}
                </select>
                <select className="select" style={{ width: 'auto', minWidth: 140 }} aria-label="Area" value={selectedArea} onChange={e => setSelectedArea(e.target.value)}>
                  <option value="">All Areas</option>
                  {areas.map(a => <option key={a}>{a}</option>)}
                </select>
                <label className="filter-toggle">
                  <input type="checkbox" checked={only24h} onChange={e => setOnly24h(e.target.checked)} />
                  <span>24h Open Only</span>
                </label>
                {hasFilters && <button className="btn btn-ghost btn-sm" onClick={clearFilters}><X size={14} /> Clear Filters</button>}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        {/* Results Header */}
        <div className="results-header">
          <div>
            {query ? (
              <>
                <h1 className="text-xl font-bold">Results for "<span className="text-brand">{query}</span>"</h1>
                <p className="text-sm text-muted mt-1">
                  {sortedResults.length} results found · <span className="text-success">{sufficientCount} have your required quantity ({requiredQty} units)</span>
                </p>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold">All Available Medicines</h1>
                <p className="text-sm text-muted mt-1">{sortedResults.length} stock entries across pharmacies</p>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <select className="select" style={{ width: 'auto' }} aria-label="Sort results" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <p className="text-xs text-muted mt-2">
          Listed by name and common use. This is not medical advice: ask a doctor or pharmacist before you take a medicine.
        </p>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2 mt-4 mb-6">
          {['Panadol', 'Paracetamol', 'Brufen', 'Amoxil', 'Zyrtec', 'Ventolin', 'Glucophage', 'Vitamin C'].map(tag => (
            <button key={tag} className={`chip ${query === tag ? 'active' : ''}`}
              onClick={() => setSearchParams({ q: tag })}>{tag}</button>
          ))}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
            <p className="text-muted text-sm">Searching pharmacies...</p>
          </div>
        ) : sortedResults.length === 0 ? (
          <div className="empty-state">
            <Search size={48} />
            <h3 className="text-lg font-semibold mt-4">No results found</h3>
            <p className="text-sm mt-2">Check the spelling, or try the generic name.</p>
          </div>
        ) : (
          <div className="results-list">
            {sortedResults.map((r, i) => (
              <div key={`${r.medicine.id}-${r.pharmacy.id}-${i}`} className="animate-fadeInUp" style={{ animationDelay: `${Math.min(i * 0.04, 0.4)}s` }}>
                <div className="result-medicine-label">
                  <Pill size={13} /> {r.medicine.name} <span className="text-muted">({r.medicine.genericName})</span>
                  {r.medicine.form && <span className="badge badge-neutral ml-2">{r.medicine.form} · {r.medicine.strength}</span>}
                  {r.medicine.category && <span className="badge badge-info ml-1">{r.medicine.category}</span>}
                </div>
                <PharmacyResultCard
                  pharmacy={r.pharmacy}
                  stockItem={r.stock}
                  requiredQty={requiredQty}
                  onView={(id) => navigate(`/pharmacy/${id}`)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .search-top-bar {
          background: var(--bg-secondary); border-bottom: 1px solid var(--border);
          padding: 16px 0; position: sticky; top: 64px; z-index: 50;
        }
        .search-bar-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        .search-input-wrap { position: relative; flex: 1; min-width: 200px; display: flex; align-items: center; }
        .si-icon { position: absolute; left: 14px; color: var(--accent); pointer-events: none; }
        .search-main-input { padding-left: 44px !important; padding-right: 44px !important; }
        .ai-corrected-pill {
          display: inline-flex; flex-wrap: wrap; gap: 6px; padding: 6px 14px; border-radius: 16px;
          font-size: 0.8rem; background: #eff6ff; border: 1px solid #bfdbfe; color: #2563eb; font-weight: 500;
        }
        .si-clear { position: absolute; right: 8px; color: var(--text-muted); }
        .qty-input { width: 120px; flex-shrink: 0; }
        .filter-panel { padding: 16px 0 8px; border-top: 1px solid var(--border); margin-top: 12px; }
        .filter-toggle { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.875rem; color: var(--text-secondary); user-select: none; }
        .filter-toggle input[type=checkbox] { accent-color: var(--accent); width: 16px; height: 16px; }
        .filter-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); display: inline-block; }
        .results-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; }
        .results-list { display: flex; flex-direction: column; gap: 20px; }
        .result-medicine-label { display: flex; align-items: center; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent); margin-bottom: 8px; flex-wrap: wrap; gap: 6px; }
        .result-card { position: relative; }
        .card-low { opacity: 0.75; }
        .pharm-avatar { width: 48px; height: 48px; border-radius: var(--radius-md); background: var(--accent-light); display: flex; align-items: center; justify-content: center; color: var(--accent); flex-shrink: 0; }
        .result-stock-col { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; min-width: 140px; flex-shrink: 0; }
        .stock-qty-block { text-align: right; }
        .stock-qty { font-size: 2rem; font-weight: 900; line-height: 1; }
        .stock-price-block { text-align: right; }
        .stock-price { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
        .result-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
        @media (max-width: 900px) {
          .search-top-bar { position: static; }
        }
        @media (max-width: 600px) {
          .result-main { flex-direction: column; gap: 16px; }
          .result-stock-col { flex-direction: row; flex-wrap: wrap; gap: 12px 16px; align-items: center; width: 100%; }
          .stock-qty-block, .stock-price-block { text-align: left; }
          .stock-qty { font-size: 1.5rem; }
          .search-input-wrap { flex-basis: 100%; }
          .qty-input { width: 88px; }
        }
      `}</style>
    </div>
  );
}
