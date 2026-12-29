import React, { useState, useEffect } from 'react';
import {
  Store, Package, BarChart3, ClipboardList, Plus, Trash2, Edit2,
  AlertTriangle, CheckCircle, X, TrendingUp, Clock, Pill, Save
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  addStock, deleteStock, getMedicines, getMyPharmacies, getReservationsByPharmacy,
  getStockByPharmacy, updateReservationStatus, updateStock,
} from '../lib/queries';
import { matchesMedicine } from '../lib/mappers';
import { suggestStockReorder } from '../lib/aiSearch';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Store },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'reservations', label: 'Reservations', icon: ClipboardList },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg, color }}><Icon size={20} /></div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

const EMPTY_ITEM = { medicineId: '', quantity: '', price: '', expiryDate: '', batchNo: '', lowStockThreshold: 10 };

export default function PharmacyDashboardPage() {
  const [pharmacies, setPharmacies] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [stockSearch, setStockSearch] = useState('');
  const [showAddStock, setShowAddStock] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [phStock, setPhStock] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [reloadCount, setReloadCount] = useState(0);

  const [newItem, setNewItem] = useState(EMPTY_ITEM);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiSuggesting, setAiSuggesting] = useState(false);

  useEffect(() => {
    Promise.all([getMyPharmacies(), getMedicines()])
      .then(([mine, meds]) => {
        setMedicines(meds);
        setPharmacies(mine);
        setSelectedPharmacyId(mine[0]?.id || '');
      })
      .catch((err) => {
        setPharmacies([]);
        setError(`Could not load your pharmacy. ${err.message}`);
      });
  }, []);

  useEffect(() => {
    if (!selectedPharmacyId) return undefined;
    let active = true;
    Promise.all([getStockByPharmacy(selectedPharmacyId), getReservationsByPharmacy(selectedPharmacyId)])
      .then(([stock, requests]) => {
        if (!active) return;
        setPhStock(stock);
        setReservations(requests);
      })
      .catch((err) => {
        if (!active) return;
        setPhStock([]);
        setReservations([]);
        setError(`Could not load stock and reservations. ${err.message}`);
      });
    return () => {
      active = false;
    };
  }, [selectedPharmacyId, reloadCount]);

  /** Runs a change, then reloads from the database, so the screen shows only what was stored. */
  const save = async (change) => {
    setError('');
    try {
      await change();
    } catch (err) {
      setError(`Not saved. ${err.message}`);
      return false;
    }
    setReloadCount((count) => count + 1);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    return true;
  };

  const lowStock = phStock.filter(s => s.quantity <= s.lowStockThreshold && s.quantity > 0);
  const outStock = phStock.filter(s => s.quantity === 0);

  const filteredStock = phStock.filter((s) => {
    const med = medicines.find((m) => m.id === s.medicineId);
    return med && matchesMedicine(med, stockSearch);
  });

  const handleAiSuggestion = async () => {
    setAiSuggesting(true);
    setAiSuggestion('');
    setError('');
    try {
      setAiSuggestion(
        await suggestStockReorder(
          lowStock.map((s) => ({
            name: medicines.find((m) => m.id === s.medicineId)?.name || 'Unknown medicine',
            quantity: s.quantity,
            threshold: s.lowStockThreshold,
            sold: s.sold,
          })),
        ),
      );
    } catch (err) {
      setError(`No suggestion. ${err.message}`);
    } finally {
      setAiSuggesting(false);
    }
  };

  const handleAddStock = async (event) => {
    event.preventDefault();
    if (await save(() => addStock(selectedPharmacyId, newItem))) {
      setNewItem(EMPTY_ITEM);
      setShowAddStock(false);
    }
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (await save(() => updateStock(editItem))) setEditItem(null);
  };

  const handleDeleteStock = (id) => save(() => deleteStock(id));
  const handleReservationAction = (id, status) => save(() => updateReservationStatus(id, status));

  if (!pharmacies) return (
    <div className="page flex items-center justify-center" style={{ minHeight: '80vh' }}>
      <div className="spinner" role="status" aria-label="Loading"></div>
    </div>
  );

  if (pharmacies.length === 0) return (
    <div className="page empty-state">
      <Store size={48} />
      <p className="mt-4">{error || 'Your account is not linked to a pharmacy yet. Ask an administrator to link it.'}</p>
    </div>
  );

  const soldTotals = {};
  for (const s of phStock) {
    const category = medicines.find((m) => m.id === s.medicineId)?.category || 'Other';
    soldTotals[category] = (soldTotals[category] || 0) + s.sold;
  }
  const soldByCategory = Object.entries(soldTotals)
    .map(([category, sold]) => ({ category, sold }))
    .sort((a, b) => b.sold - a.sold);
  const share = (count) => `${phStock.length ? (count / phStock.length) * 100 : 0}%`;

  const totalValue = phStock.reduce((a, s) => a + s.price * s.quantity, 0);

  return (
    <div className="page" style={{ paddingTop: 88, paddingBottom: 60 }}>
      <div className="container">
        {/* Header / Pharmacy Selector */}
        <div className="pharm-dash-header mb-6">
          <div className="flex items-center gap-3">
            <div className="phd2-icon"><Store size={22} /></div>
            <div>
              <h1 className="text-xl font-bold">Pharmacy Dashboard</h1>
              <p className="text-muted text-sm">Manage your stock and reservations</p>
            </div>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            {saved && <span className="badge badge-success animate-fadeIn"><CheckCircle size={12} /> Saved!</span>}
            <select className="select" style={{ width: 'auto', minWidth: 200 }} aria-label="Pharmacy" value={selectedPharmacyId} onChange={e => setSelectedPharmacyId(e.target.value)}>
              {pharmacies.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>

        {error && <div className="alert alert-danger mb-6" role="alert"><AlertTriangle size={18} /> {error}</div>}

        {/* Tabs */}
        <div className="tabs mb-6">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`tab ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>
              <Icon size={15} /> {label}
              {id === 'reservations' && reservations.filter(r => r.status === 'pending').length > 0 && (
                <span className="badge badge-danger" style={{ padding: '1px 6px', fontSize: '0.65rem' }}>
                  {reservations.filter(r => r.status === 'pending').length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ===== OVERVIEW ===== */}
        {activeTab === 'overview' && (
          <div className="animate-fadeIn">
            <div className="grid-4 mb-6">
              <StatCard icon={Package} label="Total Medicines" value={phStock.length} color="var(--accent)" bg="rgba(20,184,166,0.1)" />
              <StatCard icon={AlertTriangle} label="Low Stock" value={lowStock.length} color="var(--amber-400)" bg="rgba(245,158,11,0.1)" />
              <StatCard icon={X} label="Out of Stock" value={outStock.length} color="var(--red-400)" bg="rgba(239,68,68,0.1)" />
              <StatCard icon={TrendingUp} label="Inventory Value" value={`PKR ${(totalValue/1000).toFixed(0)}K`} color="var(--emerald-400)" bg="rgba(16,185,129,0.1)" />
            </div>

            {/* Low Stock Alerts */}
            {lowStock.length > 0 && (
              <div className="alert alert-warning mb-6">
                <AlertTriangle size={18} />
                <div>
                  <strong>Low Stock Alert</strong> — {lowStock.length} medicines are below threshold:&nbsp;
                  {lowStock.map(s => <span key={s.id} className="badge badge-warning ml-1">{medicines.find(m=>m.id===s.medicineId)?.name} ({s.quantity})</span>)}
                </div>
              </div>
            )}

            {/* Top Medicines */}
            <div className="card">
              <h3 className="font-semibold mb-4">Most Sold Medicines</h3>
              <div className="top-med-list">
                {[...phStock].sort((a,b) => b.sold - a.sold).slice(0, 5).map((s, i) => {
                  const med = medicines.find(m => m.id === s.medicineId);
                  const maxSold = Math.max(1, ...phStock.map(x => x.sold));
                  return (
                    <div key={s.id} className="top-med-item">
                      <span className="top-med-rank">{i+1}</span>
                      <span className="flex-1 font-medium text-sm">{med?.name}</span>
                      <div className="progress-bar flex-1" style={{ maxWidth: 180 }}>
                        <div className="progress-bar-fill" style={{ width: `${(s.sold/maxSold)*100}%`, background: 'var(--accent)' }} />
                      </div>
                      <span className="text-sm font-semibold text-brand">{s.sold} sold</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ===== INVENTORY ===== */}
        {activeTab === 'inventory' && (
          <div className="animate-fadeIn">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h2 className="font-semibold text-lg flex items-center gap-2"><Package size={18} /> Stock Management</h2>
              <div className="flex gap-2 items-center flex-wrap">
                <button 
                  className="btn btn-secondary btn-sm flex items-center gap-1.5" 
                  onClick={handleAiSuggestion} 
                  disabled={aiSuggesting || lowStock.length === 0}
                  style={{ background: 'rgba(37,99,235,0.05)', color: 'var(--accent)', border: '1px solid rgba(37,99,235,0.2)', padding: '8px 12px', fontSize: '0.8rem', height: '36px' }}
                >
                  {aiSuggesting ? <span className="spinner" style={{ width: 12, height: 12, borderTopColor: 'var(--accent)' }}></span> : '✦'} Suggest Reorder
                </button>
                <input className="input" style={{ width: 200, height: '36px' }} placeholder="Search medicine..." value={stockSearch} onChange={e => setStockSearch(e.target.value)} />
                <button className="btn btn-primary btn-sm" style={{ height: '36px' }} onClick={() => setShowAddStock(true)}><Plus size={16} /> Add Stock</button>
              </div>
            </div>

            {/* Smart Reorder Info Card */}
            {aiSuggestion && (
              <div className="card mb-4 animate-fadeIn" style={{ background: '#f8fafc', borderColor: '#e2e8f0', padding: '16px 20px', borderRadius: '12px' }}>
                <div className="flex items-start gap-3">
                  <div className="logo-icon" style={{ background: 'var(--accent)', color: 'white', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Pill size={16} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-accent" style={{ fontSize: '0.85rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Reorder Suggestion
                    </h4>
                    <p className="text-sm" style={{ color: '#334155', lineHeight: '1.5', fontWeight: 500 }}>
                      {aiSuggestion}
                    </p>
                  </div>
                  <button className="btn btn-icon btn-sm" onClick={() => setAiSuggestion('')} style={{ color: 'var(--text-secondary)', padding: 4, height: 'auto' }}>
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Add Stock Form */}
            {showAddStock && (
              <form className="card mb-4 animate-fadeInUp" style={{ borderColor: 'var(--border-active)' }} onSubmit={handleAddStock}>
                <h3 className="font-semibold mb-4">Add New Stock Entry</h3>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="label">Medicine</label>
                    <select className="select" required value={newItem.medicineId} onChange={e => setNewItem(n => ({...n, medicineId: e.target.value}))}>
                      <option value="">Select medicine...</option>
                      {medicines.map(m => <option key={m.id} value={m.id}>{m.name} ({m.genericName})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="label">Quantity</label>
                    <input type="number" className="input" placeholder="Units" required min="0" value={newItem.quantity} onChange={e => setNewItem(n => ({...n, quantity: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Price per Unit (PKR)</label>
                    <input type="number" className="input" placeholder="e.g. 35" required min="0" step="0.01" value={newItem.price} onChange={e => setNewItem(n => ({...n, price: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Expiry Date</label>
                    <input type="date" className="input" required value={newItem.expiryDate} onChange={e => setNewItem(n => ({...n, expiryDate: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Batch No.</label>
                    <input className="input" placeholder="e.g. B201" required value={newItem.batchNo} onChange={e => setNewItem(n => ({...n, batchNo: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Low Stock Threshold</label>
                    <input type="number" className="input" required min="0" value={newItem.lowStockThreshold} onChange={e => setNewItem(n => ({...n, lowStockThreshold: e.target.value}))} />
                  </div>
                </div>
                <div className="flex gap-3 mt-2">
                  <button type="submit" className="btn btn-primary"><Save size={16} /> Save</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAddStock(false)}>Cancel</button>
                </div>
              </form>
            )}

            {/* Edit Modal */}
            {editItem && (
              <div className="modal-overlay" onClick={() => setEditItem(null)}>
                <form className="modal" onClick={e => e.stopPropagation()} onSubmit={handleSaveEdit}>
                  <div className="modal-header">
                    <h3 className="modal-title">Edit Stock — {medicines.find(m => m.id === editItem.medicineId)?.name}</h3>
                    <button type="button" className="btn btn-icon" aria-label="Close" onClick={() => setEditItem(null)}><X size={20} /></button>
                  </div>
                  <div className="grid-2">
                    <div className="form-group"><label className="label">Quantity</label><input type="number" className="input" required min="0" value={editItem.quantity} onChange={e => setEditItem(ei => ({...ei, quantity: e.target.value}))} /></div>
                    <div className="form-group"><label className="label">Price (PKR)</label><input type="number" className="input" required min="0" step="0.01" value={editItem.price} onChange={e => setEditItem(ei => ({...ei, price: e.target.value}))} /></div>
                    <div className="form-group"><label className="label">Expiry Date</label><input type="date" className="input" required value={editItem.expiryDate} onChange={e => setEditItem(ei => ({...ei, expiryDate: e.target.value}))} /></div>
                    <div className="form-group"><label className="label">Low Stock Threshold</label><input type="number" className="input" required min="0" value={editItem.lowStockThreshold} onChange={e => setEditItem(ei => ({...ei, lowStockThreshold: e.target.value}))} /></div>
                  </div>
                  <button type="submit" className="btn btn-primary w-full mt-2"><Save size={16} /> Save Changes</button>
                </form>
              </div>
            )}

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch</th>
                    <th>Qty</th>
                    <th>Price (PKR)</th>
                    <th>Expiry</th>
                    <th>Threshold</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStock.map(s => {
                    const med = medicines.find(m => m.id === s.medicineId);
                    if (!med) return null;
                    const isLow = s.quantity > 0 && s.quantity <= s.lowStockThreshold;
                    const isOut = s.quantity === 0;
                    const days = Math.ceil((new Date(s.expiryDate) - new Date()) / 86400000);
                    return (
                      <tr key={s.id}>
                        <td><div className="font-semibold text-sm">{med.name}</div><div className="text-xs text-muted">{med.genericName}</div></td>
                        <td className="text-xs text-muted">{s.batchNo}</td>
                        <td><span className={`font-bold text-lg ${isOut ? 'text-danger' : isLow ? 'text-warning' : 'text-success'}`}>{s.quantity}</span></td>
                        <td className="font-medium">{s.price}</td>
                        <td><span className={days < 90 ? 'text-warning' : 'text-muted'} style={{ fontSize: '0.8rem' }}>{s.expiryDate}{days < 90 && ' ⚠'}</span></td>
                        <td className="text-sm text-muted">{s.lowStockThreshold}</td>
                        <td>
                          {isOut ? <span className="badge badge-danger">Out</span> :
                           isLow ? <span className="badge badge-warning">Low</span> :
                                    <span className="badge badge-success">Good</span>}
                        </td>
                        <td>
                          <div className="flex gap-2">
                            <button className="btn btn-secondary btn-sm btn-icon" aria-label={`Edit ${med.name}`} onClick={() => setEditItem({...s})}><Edit2 size={14} /></button>
                            <button className="btn btn-danger btn-sm btn-icon" aria-label={`Delete ${med.name}`} onClick={() => window.confirm(`Delete ${med.name} from stock?`) && handleDeleteStock(s.id)}><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredStock.length === 0 && <tr><td colSpan={8} className="text-center text-muted" style={{ padding: 32 }}>No stock entries</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== RESERVATIONS ===== */}
        {activeTab === 'reservations' && (
          <div className="animate-fadeIn">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><ClipboardList size={18} /> Patient Reservations</h2>
            {reservations.length === 0 ? (
              <div className="empty-state"><ClipboardList size={48} /><p className="mt-4">No reservations for this pharmacy</p></div>
            ) : (
              <div className="res-list">
                {reservations.map(r => (
                  <div key={r.id} className="card res-card">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold">{r.patientName}</span>
                          <span className="text-muted text-sm">{r.patientPhone}</span>
                          <span className={`badge ${r.status === 'pending' ? 'badge-warning' : r.status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>
                            {r.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-sm flex-wrap">
                          <span className="text-brand font-medium flex items-center gap-1"><Pill size={13} /> {r.medicineName}</span>
                          <span className="badge badge-neutral">{r.quantity} units</span>
                          <span className="text-muted text-xs flex items-center gap-1"><Clock size={11} /> Requested: {new Date(r.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                      {r.status === 'pending' && (
                        <div className="flex gap-2">
                          <button className="btn btn-success btn-sm" onClick={() => handleReservationAction(r.id, 'confirmed')}>
                            <CheckCircle size={14} /> Confirm
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReservationAction(r.id, 'rejected')}>
                            <X size={14} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== ANALYTICS ===== */}
        {activeTab === 'analytics' && (
          <div className="animate-fadeIn">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <h2 className="font-semibold text-lg flex items-center gap-2"><BarChart3 size={18} /> Analytics</h2>
            </div>

            <div className="card mb-6">
              <h3 className="font-semibold mb-4 text-sm">Units Sold by Category</h3>
              <ResponsiveContainer width="100%" height={Math.max(120, soldByCategory.length * 36)}>
                <BarChart data={soldByCategory} layout="vertical" barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={110} />
                  <Tooltip formatter={(value) => [`${value} units`, 'Sold']} />
                  <Bar dataKey="sold" fill="#2563eb" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs text-muted mt-2">From the sold count of each stock row. Sales per day are not recorded.</p>
            </div>

            {/* Stock Summary */}
            <div className="card">
              <h3 className="font-semibold mb-4 text-sm">Stock Health Summary</h3>
              <div className="grid-3">
                <div>
                  <div className="text-xs text-muted mb-1">Well Stocked</div>
                  <div className="progress-bar mb-1"><div className="progress-bar-fill" style={{ width: share(phStock.length - lowStock.length - outStock.length), background: 'var(--emerald-500)' }} /></div>
                  <div className="text-sm font-semibold text-success">{phStock.length - lowStock.length - outStock.length} medicines</div>
                </div>
                <div>
                  <div className="text-xs text-muted mb-1">Low Stock</div>
                  <div className="progress-bar mb-1"><div className="progress-bar-fill" style={{ width: share(lowStock.length), background: 'var(--amber-500)' }} /></div>
                  <div className="text-sm font-semibold text-warning">{lowStock.length} medicines</div>
                </div>
                <div>
                  <div className="text-xs text-muted mb-1">Out of Stock</div>
                  <div className="progress-bar mb-1"><div className="progress-bar-fill" style={{ width: share(outStock.length), background: 'var(--red-500)' }} /></div>
                  <div className="text-sm font-semibold text-danger">{outStock.length} medicines</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .ml-auto { margin-left: auto; }
        .pharm-dash-header { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .phd2-icon { width: 48px; height: 48px; border-radius: var(--radius-md); background: rgba(20,184,166,0.1); display: flex; align-items: center; justify-content: center; color: var(--accent); flex-shrink: 0; }
        .top-med-list { display: flex; flex-direction: column; gap: 12px; }
        .top-med-item { display: flex; align-items: center; gap: 12px; }
        .top-med-rank { width: 24px; height: 24px; border-radius: 50%; background: var(--bg-input); display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; color: var(--text-secondary); flex-shrink: 0; }
        .res-list { display: flex; flex-direction: column; gap: 12px; }
        .res-card { transition: var(--transition); }
        .res-card:hover { border-color: var(--border-active); }
        .text-center { text-align: center; }
      `}</style>
    </div>
  );
}
