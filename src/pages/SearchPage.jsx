import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, Filter, MapPin, Star, Clock, Package, SlidersHorizontal,
  ChevronDown, ChevronUp, ArrowUpDown, X, Pill, AlertCircle, CheckCircle, Map, List
} from 'lucide-react';
import { medicines } from '../data/medicines';
import { pharmacies, areas, cities } from '../data/pharmacies';
import { stockData } from '../data/stock';
import { searchStock } from '../lib/queries';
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

function PharmacyResultCard({ pharmacy, stockItem, medicine, requiredQty, onView }) {
  const sufficient = stockItem.quantity >= requiredQty;
  const isLow = stockItem.quantity > 0 && stockItem.quantity < 20 && stockItem.quantity < requiredQty;

  return (
    <div className={`result-card card ${sufficient ? '' : 'card-low'}`}>
      <div className="flex items-start justify-between gap-12">
        <div className="flex gap-3 items-start flex-1">
          <div className="pharm-avatar"><Pill size={18} /></div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold">{pharmacy.name}</h3>
              {pharmacy.isOpen24h && <span className="badge badge-success">24h Open</span>}
              {pharmacy.isEmergency && <span className="badge badge-danger">Emergency</span>}
            </div>
            <p className="text-xs text-muted mt-1 flex items-center gap-1">
              <MapPin size={11} /> {pharmacy.address}
            </p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <StarDisplay rating={pharmacy.rating} />
              <span className="text-xs text-muted">({pharmacy.reviews} reviews)</span>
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
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [inputValue, setInputValue] = useState(searchParams.get('q') || '');
  const [requiredQty, setRequiredQty] = useState(1);
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [only24h, setOnly24h] = useState(false);
  const [onlyEmergency, setOnlyEmergency] = useState(false);
  const [sortBy, setSortBy] = useState('availability');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const [aiCorrected, setAiCorrected] = useState('');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
    setInputValue(q);
  }, [searchParams]);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        let searchQuery = query;
        if (query.trim()) {
          const normalized = await normalizeSearchQuery(query);
          if (normalized.trim().toLowerCase() !== query.trim().toLowerCase()) {
            setAiCorrected(normalized);
            searchQuery = normalized;
          } else {
            setAiCorrected('');
          }
        } else {
          setAiCorrected('');
        }

        const data = await searchStock(searchQuery, selectedCity, requiredQty);
        
        if (data && data.length > 0) {
          const mapped = data.map(item => ({
            medicine: {
              id: item.medicine_id || item.medicine?.id,
              name: item.medicine?.name || 'Unknown',
              genericName: item.medicine?.generic_name || '',
              category: item.medicine?.category || '',
              form: item.medicine?.form || 'Tablet',
              strength: item.medicine?.strength || '500mg',
              symptoms: item.medicine?.symptoms || [],
            },
            pharmacy: {
              id: item.pharmacy_id || item.pharmacy?.id,
              name: item.pharmacy?.name || 'Unknown',
              address: item.pharmacy?.address || '',
              area: item.pharmacy?.address ? item.pharmacy.address.split(',').pop().trim() : '',
              city: item.pharmacy?.city || '',
              rating: item.pharmacy?.rating || 4.5,
              reviews: 45 + Math.floor(Math.random() * 200),
              isOpen24h: item.pharmacy?.is_24h || false,
              isEmergency: item.pharmacy?.is_24h || false,
              openTime: item.pharmacy?.hours ? item.pharmacy.hours.split('-')[0] : '8:00 AM',
              closeTime: item.pharmacy?.hours ? item.pharmacy.hours.split('-')[1] : '10:00 PM',
              phone: item.pharmacy?.phone || '',
            },
            stock: {
              quantity: item.quantity,
              price: Number(item.price) || 0,
              expiryDate: item.expiry_date || '',
              batchNo: item.batch_number || '',
              lowStockThreshold: item.low_stock_threshold || 10,
            },
          }));
          setResults(mapped);
        } else {
          loadLocalResults(searchQuery);
        }
      } catch (err) {
        console.error("Failed fetching Supabase search results:", err);
        loadLocalResults(query);
      }
      setLoading(false);
    };

    const loadLocalResults = (searchQuery) => {
      const q = searchQuery.toLowerCase();
      const matched = !searchQuery.trim() ? medicines : medicines.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.symptoms.some(s => s.toLowerCase().includes(q))
      );
      const out = [];
      matched.forEach(med => {
        stockData.forEach(s => {
          if (s.medicineId !== med.id) return;
          const ph = pharmacies.find(p => p.id === s.pharmacyId);
          if (!ph) return;
          if (selectedCity && ph.city.toLowerCase() !== selectedCity.toLowerCase()) return;
          if (only24h && !ph.isOpen24h) return;
          if (onlyEmergency && !ph.isEmergency) return;
          out.push({ medicine: med, pharmacy: ph, stock: s });
        });
      });
      setResults(out);
    };

    fetchResults();
  }, [query, selectedCity, only24h, onlyEmergency, requiredQty]);

  // Sort results
  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':  return a.stock.price - b.stock.price;
        case 'price_desc': return b.stock.price - a.stock.price;
        case 'rating':     return b.pharmacy.rating - a.pharmacy.rating;
        case 'name':       return a.pharmacy.name.localeCompare(b.pharmacy.name);
        case 'availability':
        default:
          const aOk = a.stock.quantity >= requiredQty ? 1 : 0;
          const bOk = b.stock.quantity >= requiredQty ? 1 : 0;
          return bOk - aOk || b.stock.quantity - a.stock.quantity;
      }
    });
  }, [results, sortBy, requiredQty]);

  const sufficientCount = sortedResults.filter(r => r.stock.quantity >= requiredQty).length;

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: inputValue });
  };

  const clearFilters = () => {
    setSelectedArea(''); setSelectedCity('');
    setOnly24h(false); setOnlyEmergency(false);
    setRequiredQty(1);
  };

  const hasFilters = selectedArea || selectedCity || only24h || onlyEmergency || requiredQty > 1;

  return (
    <div className="page" style={{ paddingTop: 88 }}>
      {/* Top Search Bar */}
      <div className="search-top-bar">
        <div className="container">
          <form className="search-bar-row" onSubmit={handleSearch}>
            <div className="search-input-wrap" style={{ position: 'relative' }}>
              <Search size={18} className="si-icon" />
              <input
                className="input search-main-input"
                placeholder="Search medicine by name, generic, or symptom..."
                style={{ paddingRight: '80px' }}
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
              />
              <span className="ai-badge-input">✦ AI</span>
              {inputValue && <button type="button" className="btn btn-icon si-clear" onClick={() => { setInputValue(''); setSearchParams({}); }} style={{ right: '55px' }}><X size={16} /></button>}
            </div>
            <input
              type="number" min="1" max="9999"
              className="input qty-input"
              placeholder="Qty needed"
              value={requiredQty}
              onChange={e => setRequiredQty(Number(e.target.value) || 1)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
            <button type="button" className={`btn btn-secondary ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(f => !f)}>
              <SlidersHorizontal size={16} /> Filters {hasFilters && <span className="filter-dot" />}
            </button>
          </form>

          {aiCorrected && (
            <div className="ai-corrected-pill mt-3 animate-fadeIn">
              Searching for: <span className="font-bold text-accent">{aiCorrected}</span> · AI corrected ✦
            </div>
          )}

          {showFilters && (
            <div className="filter-panel animate-fadeIn">
              <div className="flex flex-wrap gap-3 items-center">
                <select className="select" style={{ width: 'auto', minWidth: 140 }} value={selectedCity} onChange={e => setSelectedCity(e.target.value)}>
                  <option value="">All Cities</option>
                  {cities.map(c => <option key={c}>{c}</option>)}
                </select>
                <select className="select" style={{ width: 'auto', minWidth: 140 }} value={selectedArea} onChange={e => setSelectedArea(e.target.value)}>
                  <option value="">All Areas</option>
                  {areas.map(a => <option key={a}>{a}</option>)}
                </select>
                <label className="filter-toggle">
                  <input type="checkbox" checked={only24h} onChange={e => setOnly24h(e.target.checked)} />
                  <span>24h Open Only</span>
                </label>
                <label className="filter-toggle">
                  <input type="checkbox" checked={onlyEmergency} onChange={e => setOnlyEmergency(e.target.checked)} />
                  <span>Emergency Pharmacies</span>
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
            <div className="flex gap-1" style={{ background: 'var(--bg-secondary)', padding: 4, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <button className={`btn btn-icon btn-sm ${viewMode === 'list' ? 'btn-primary' : ''}`} onClick={() => setViewMode('list')}><List size={16} /></button>
              <button className={`btn btn-icon btn-sm ${viewMode === 'map' ? 'btn-primary' : ''}`} onClick={() => setViewMode('map')}><Map size={16} /></button>
            </div>
            <select className="select" style={{ width: 'auto' }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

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
        ) : viewMode === 'map' ? (
          <MapViewSection results={sortedResults} requiredQty={requiredQty} navigate={navigate} />
        ) : sortedResults.length === 0 ? (
          <div className="empty-state">
            <Search size={48} />
            <h3 className="text-lg font-semibold mt-4">No results found</h3>
            <p className="text-sm mt-2">Try a different medicine name, generic name, or symptom.</p>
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
                  medicine={r.medicine}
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
        .search-main-input { padding-left: 44px !important; padding-right: 36px !important; }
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
        @media (max-width: 600px) {
          .result-stock-col { flex-direction: row; flex-wrap: wrap; min-width: auto; align-items: center; width: 100%; }
          .stock-qty { font-size: 1.5rem; }
          .search-bar-row { flex-direction: column; }
          .qty-input { width: 100%; }
        }
      `}</style>
    </div>
  );
}

function MapViewSection({ results, requiredQty, navigate }) {
  const uniquePharmacies = useMemo(() => {
    const seen = new Set();
    return results.filter(r => {
      if (seen.has(r.pharmacy.id)) return false;
      seen.add(r.pharmacy.id);
      return true;
    });
  }, [results]);

  return (
    <div className="map-placeholder">
      <div className="map-placeholder-inner">
        <Map size={40} style={{ color: 'var(--accent)', marginBottom: 12 }} />
        <h3 className="font-semibold text-lg">Interactive Map View</h3>
        <p className="text-muted text-sm mt-2 mb-6">Showing {uniquePharmacies.length} pharmacies with available stock</p>
        <div className="map-pin-list">
          {uniquePharmacies.map(({ pharmacy: ph }) => (
            <button key={ph.id} className="map-pin-item" onClick={() => navigate(`/pharmacy/${ph.id}`)}>
              <MapPin size={14} style={{ color: 'var(--accent)' }} />
              <span className="font-medium text-sm">{ph.name}</span>
              <span className="text-xs text-muted">{ph.area}, {ph.city}</span>
              <span className="stars ml-auto"><Star size={11} fill="currentColor" /> {ph.rating}</span>
            </button>
          ))}
        </div>
      </div>
      <style>{`
        .map-placeholder { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 48px; text-align: center; }
        .map-placeholder-inner { max-width: 560px; margin: 0 auto; }
        .map-pin-list { display: flex; flex-direction: column; gap: 8px; text-align: left; }
        .map-pin-item { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-radius: var(--radius-md); background: var(--bg-card); border: 1px solid var(--border); cursor: pointer; transition: var(--transition); }
        .map-pin-item:hover { border-color: var(--accent); background: var(--accent-light); }
        .ml-auto { margin-left: auto; }
        .ai-badge-input {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: #eff6ff; color: #2563eb; font-size: 0.65rem; font-weight: 700;
          padding: 2px 6px; border-radius: 4px; border: 1px solid #bfdbfe;
          pointer-events: none; z-index: 10;
        }
        .ai-corrected-pill {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; border-radius: 9999px; font-size: 0.8rem;
          background: #eff6ff; border: 1px solid #bfdbfe; color: #2563eb;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}
