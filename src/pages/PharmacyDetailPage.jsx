import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Pill, MapPin, Star, Clock, Phone, ArrowLeft, Package,
  CheckCircle, AlertCircle, X, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPharmacies, getMedicines, getStockByPharmacy, createReservation } from '../lib/queries';
import { matchesMedicine } from '../lib/mappers';
import { pharmacies as samplePharmacies } from '../data/pharmacies';
import { medicines as sampleMedicines } from '../data/medicines';
import { stockData as sampleStock } from '../data/stock';

function StarDisplay({ rating }) {
  return (
    <span className="stars">
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={14} fill={n <= Math.round(rating) ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

async function loadPharmacy(id) {
  try {
    const [pharmacies, medicines, stock] = await Promise.all([
      getPharmacies(),
      getMedicines(),
      getStockByPharmacy(id),
    ]);
    return { pharmacy: pharmacies.find((p) => p.id === id), medicines, stock };
  } catch (error) {
    console.warn('Database not available, showing sample data:', error.message);
    return {
      pharmacy: samplePharmacies.find((p) => String(p.id) === id),
      medicines: sampleMedicines,
      stock: sampleStock.filter((s) => String(s.pharmacyId) === id),
    };
  }
}

export default function PharmacyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [details, setDetails] = useState(null);
  const [search, setSearch] = useState('');
  const [reserveItem, setReserveItem] = useState(null);
  const [reserveQty, setReserveQty] = useState(1);
  const [reserveState, setReserveState] = useState('idle'); // idle, saving or done
  const [reserveError, setReserveError] = useState('');
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');

  useEffect(() => {
    let active = true;
    loadPharmacy(id).then((loaded) => {
      if (active) setDetails({ id, ...loaded });
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (details?.id !== id) return (
    <div className="page flex items-center justify-center" style={{ minHeight: '80vh' }}>
      <div className="spinner" role="status" aria-label="Loading"></div>
    </div>
  );

  const { pharmacy, medicines, stock } = details;

  if (!pharmacy) return (
    <div className="page empty-state">
      <Pill size={48} />
      <p className="mt-4">Pharmacy not found.</p>
      <button className="btn btn-primary mt-4" onClick={() => navigate('/search')}>Back to Search</button>
    </div>
  );

  const filteredStock = stock.filter((s) => {
    const med = medicines.find((m) => m.id === s.medicineId);
    return med && matchesMedicine(med, search);
  });

  const openReservation = (med, item) => {
    setReserveItem({ med, stock: item });
    setReserveQty(1);
    setReserveState('idle');
    setReserveError('');
  };

  const handleReserve = async (event) => {
    event.preventDefault();
    setReserveState('saving');
    setReserveError('');
    try {
      await createReservation({
        pharmacyId: pharmacy.id,
        medicineId: reserveItem.stock.medicineId,
        quantity: reserveQty,
        name: userName,
        phone: userPhone,
      });
      setReserveState('done');
    } catch (error) {
      setReserveError(`Your reservation was not saved. ${error.message}`);
      setReserveState('idle');
    }
  };

  const daysToExpiry = (dateStr) => Math.ceil((new Date(dateStr) - new Date()) / 86400000);

  return (
    <div className="page" style={{ paddingTop: 88, paddingBottom: 60 }}>
      <div className="container">
        {/* Back */}
        <button className="btn btn-ghost mb-6" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Header Card */}
        <div className="phd-header card mb-6">
          <div className="phd-header-inner">
            <div className="phd-avatar"><Pill size={28} /></div>
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold">{pharmacy.name}</h1>
                {pharmacy.isOpen24h && <span className="badge badge-success">24h Open</span>}
                {pharmacy.isEmergency && <span className="badge badge-danger">Emergency</span>}
              </div>
              <p className="text-muted mt-1 flex items-center gap-1">
                <MapPin size={14} /> {pharmacy.address}
              </p>
              <div className="flex flex-wrap gap-4 mt-3">
                <div className="flex items-center gap-2 text-sm">
                  <StarDisplay rating={pharmacy.rating} />
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{pharmacy.rating}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted">
                  <Phone size={14} /> {pharmacy.phone}
                </div>
                <div className="flex items-center gap-1 text-sm text-muted">
                  <Clock size={14} /> {pharmacy.isOpen24h ? 'Open 24 Hours' : `${pharmacy.openTime} – ${pharmacy.closeTime}`}
                </div>
              </div>
            </div>
            <div className="phd-stats">
              <div className="phd-stat">
                <div className="phd-stat-val" style={{ color: 'var(--accent)' }}>{stock.length}</div>
                <div className="phd-stat-lbl">Medicines</div>
              </div>
              <div className="phd-stat">
                <div className="phd-stat-val text-success">{stock.filter(s => s.quantity > s.lowStockThreshold).length}</div>
                <div className="phd-stat-lbl">In Stock</div>
              </div>
              <div className="phd-stat">
                <div className="phd-stat-val text-warning">{stock.filter(s => s.quantity <= s.lowStockThreshold && s.quantity > 0).length}</div>
                <div className="phd-stat-lbl">Low Stock</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stock Table */}
        <div className="card">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h2 className="text-lg font-bold flex items-center gap-2"><Package size={18} /> Available Stock</h2>
            <input className="input" style={{ maxWidth: 240 }} placeholder="Search medicine..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Form / Strength</th>
                  <th>Quantity</th>
                  <th>Price (PKR)</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStock.map(s => {
                  const med = medicines.find(m => m.id === s.medicineId);
                  if (!med) return null;
                  const days = daysToExpiry(s.expiryDate);
                  const isLow = s.quantity > 0 && s.quantity <= s.lowStockThreshold;
                  const isOut = s.quantity === 0;
                  const nearExpiry = days < 90;
                  return (
                    <tr key={s.id}>
                      <td>
                        <div className="font-semibold text-sm">{med.name}</div>
                        <div className="text-xs text-muted">{med.genericName}</div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{med.form}</span>
                        <span className="text-xs text-muted ml-2">{med.strength}</span>
                      </td>
                      <td>
                        <span className={`font-bold text-lg ${isOut ? 'text-danger' : isLow ? 'text-warning' : 'text-success'}`}>
                          {s.quantity}
                        </span>
                      </td>
                      <td className="font-semibold">{s.price}</td>
                      <td>
                        <span className={nearExpiry ? 'text-warning' : 'text-muted'} style={{ fontSize: '0.8rem' }}>
                          {s.expiryDate}
                          {nearExpiry && <span className="ml-1">⚠</span>}
                        </span>
                      </td>
                      <td>
                        {isOut ? <span className="badge badge-danger"><X size={11} /> Out</span> :
                         isLow ? <span className="badge badge-warning"><AlertCircle size={11} /> Low</span> :
                                  <span className="badge badge-success"><CheckCircle size={11} /> Good</span>}
                      </td>
                      <td>
                        <button className="btn btn-primary btn-sm" disabled={isOut}
                          onClick={() => openReservation(med, s)}>
                          Reserve
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredStock.length === 0 && (
                  <tr><td colSpan={7} className="text-center text-muted" style={{ padding: 32 }}>No medicines found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Reserve Modal */}
      {reserveItem && (
        <div className="modal-overlay" onClick={() => setReserveItem(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            {reserveState === 'done' ? (
              <div className="text-center" style={{ padding: '20px 0' }}>
                <CheckCircle size={56} style={{ color: 'var(--emerald-500)', margin: '0 auto 16px' }} />
                <h3 className="text-xl font-bold">Request sent</h3>
                <p className="text-muted mt-2">{pharmacy.name} has to confirm it. Call {pharmacy.phone} before you go.</p>
                <button className="btn btn-primary mt-4" onClick={() => setReserveItem(null)}>Close</button>
              </div>
            ) : !user ? (
              <div className="text-center" style={{ padding: '20px 0' }}>
                <h3 className="text-xl font-bold">Sign in to reserve</h3>
                <p className="text-muted mt-2">The pharmacy needs to know who the medicine is for.</p>
                <Link to="/login" state={{ from: `/pharmacy/${id}` }} className="btn btn-primary mt-4">Sign in</Link>
              </div>
            ) : (
              <form onSubmit={handleReserve}>
                <div className="modal-header">
                  <h3 className="modal-title">Reserve Medicine</h3>
                  <button type="button" className="btn btn-icon" aria-label="Close" onClick={() => setReserveItem(null)}><X size={20} /></button>
                </div>
                <div className="card mb-4" style={{ background: 'var(--bg-secondary)' }}>
                  <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{reserveItem.med.name}</div>
                  <div className="text-sm text-muted">{reserveItem.med.genericName} · {reserveItem.med.form} · {reserveItem.med.strength}</div>
                  <div className="flex gap-4 mt-3">
                    <div><div className="text-xs text-muted">Available</div><div className="font-bold text-success">{reserveItem.stock.quantity} units</div></div>
                    <div><div className="text-xs text-muted">Price/unit</div><div className="font-bold" style={{ color: 'var(--text-primary)' }}>PKR {reserveItem.stock.price}</div></div>
                    <div><div className="text-xs text-muted">Expiry</div><div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{reserveItem.stock.expiryDate}</div></div>
                  </div>
                </div>
                <div className="form-group">
                  <label className="label">Quantity Required</label>
                  <input type="number" className="input" min="1" max={reserveItem.stock.quantity} required
                    value={reserveQty || ''} onChange={e => setReserveQty(Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="label">Your Name</label>
                  <input className="input" placeholder="Enter your name" minLength={2} maxLength={80} value={userName} onChange={e => setUserName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="label">Phone Number</label>
                  <input type="tel" className="input" placeholder="e.g. 0300-1234567" value={userPhone} onChange={e => setUserPhone(e.target.value)} required />
                </div>
                <div className="flex items-center justify-between mt-2 mb-4 p-4" style={{ background: 'var(--accent-light)', border: '1px solid rgba(37,99,235,0.15)', borderRadius: 'var(--radius-md)' }}>
                  <span className="text-muted text-sm">Total Amount</span>
                  <span className="font-bold text-xl" style={{ color: 'var(--accent)' }}>PKR {(reserveItem.stock.price * reserveQty).toLocaleString()}</span>
                </div>
                {reserveError && <div className="alert alert-danger mb-4" role="alert"><AlertCircle size={18} /> {reserveError}</div>}
                <button type="submit" className="btn btn-primary w-full btn-lg" disabled={reserveState === 'saving'}>
                  <ShieldCheck size={18} /> {reserveState === 'saving' ? 'Sending...' : 'Send reservation request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        .phd-header-inner { display: flex; gap: 20px; align-items: flex-start; flex-wrap: wrap; }
        .phd-avatar { width: 64px; height: 64px; border-radius: var(--radius-lg); background: var(--accent-light); display: flex; align-items: center; justify-content: center; color: var(--accent); flex-shrink: 0; }
        .phd-stats { display: flex; gap: 24px; padding-left: 24px; border-left: 1px solid var(--border); flex-shrink: 0; }
        .phd-stat { text-align: center; }
        .phd-stat-val { font-size: 1.75rem; font-weight: 900; }
        .phd-stat-lbl { font-size: 0.75rem; color: var(--text-secondary); }
        .text-center { text-align: center; }
        .ml-1 { margin-left: 4px; }
        .ml-2 { margin-left: 8px; }
        @media (max-width: 640px) { .phd-stats { border-left: none; border-top: 1px solid var(--border); padding-left: 0; padding-top: 16px; width: 100%; justify-content: space-around; } }
      `}</style>
    </div>
  );
}
