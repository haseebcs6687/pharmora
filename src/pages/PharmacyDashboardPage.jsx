import React, { useState, useMemo, useEffect } from 'react';
import {
  Store, Package, BarChart3, ClipboardList, Plus, Trash2, Edit2,
  AlertTriangle, CheckCircle, X, Search, TrendingUp, TrendingDown,
  Clock, Pill, ArrowUpRight, Download, Filter, Save, ChevronDown
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { supabase } from '../lib/supabase';
import { getPharmacies, getMedicines, getStockByPharmacy, getReservationsByPharmacy, updateReservationStatus } from '../lib/queries';
import { suggestStockReorder } from '../lib/aiSearch';

// Local fallbacks
import { pharmacies as localPharmacies } from '../data/pharmacies';
import { medicines as localMedicines } from '../data/medicines';
import { stockData as localStockData } from '../data/stock';
import { reservations as localReservations } from '../data/reservations';

const COLORS = ['#14b8a6', '#6366f1', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#0ea5e9'];

const TABS = [
  { id: 'overview', label: 'Overview', icon: Store },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'reservations', label: 'Reservations', icon: ClipboardList },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

function StatCard({ icon: Icon, label, value, color, bg, change }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg, color }}><Icon size={20} /></div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {change !== undefined && (
        <div className={`stat-change ${change >= 0 ? 'text-success' : 'text-danger'}`}>
          {change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {Math.abs(change)}% vs last week
        </div>
      )}
    </div>
  );
}

const salesData = [
  { day: 'Mon', sales: 42000, orders: 18 }, { day: 'Tue', sales: 55000, orders: 24 },
  { day: 'Wed', sales: 38000, orders: 15 }, { day: 'Thu', sales: 67000, orders: 29 },
  { day: 'Fri', sales: 89000, orders: 38 }, { day: 'Sat', sales: 102000, orders: 45 },
  { day: 'Sun', sales: 71000, orders: 31 },
];

const topMeds = [
  { name: 'Panadol', sold: 110 }, { name: 'Vitamin C', sold: 70 }, { name: 'Brufen', sold: 55 },
  { name: 'ORS', sold: 120 }, { name: 'Glucophage', sold: 40 }, { name: 'Risek', sold: 35 },
];

const categoryData = [
  { name: 'Analgesic', value: 35 }, { name: 'Antibiotic', value: 25 },
  { name: 'Antacid', value: 15 }, { name: 'Antidiabetic', value: 12 },
  { name: 'Other', value: 13 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: '0.8rem' }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>
        {payload.map((p, i) => <p key={i} style={{ color: p.color, fontWeight: 600 }}>PKR {p.value?.toLocaleString?.() ?? p.value}</p>)}
      </div>
    );
  }
  return null;
};

export default function PharmacyDashboardPage() {
  const [pharmacies, setPharmacies] = useState(localPharmacies);
  const [medicines, setMedicines] = useState(localMedicines);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [stockSearch, setStockSearch] = useState('');
  const [showAddStock, setShowAddStock] = useState(false);
  const [editItem, setEditItem] = useState(null);
  
  const [localStock, setLocalStock] = useState([]);
  const [reservations, setReservations] = useState([]);
  
  const [newItem, setNewItem] = useState({ medicineId: '', quantity: '', price: '', expiryDate: '', batchNo: '', lowStockThreshold: 10 });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiSuggesting, setAiSuggesting] = useState(false);

  // Sync pharmacies and medicines
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const phs = await getPharmacies();
        const meds = await getMedicines();
        if (phs && phs.length > 0) {
          setPharmacies(phs);
          setSelectedPharmacyId(phs[0].id);
        } else if (localPharmacies.length > 0) {
          setSelectedPharmacyId(localPharmacies[0].id);
        }
        if (meds && meds.length > 0) {
          setMedicines(meds);
        }
      } catch (err) {
        console.error("Error fetching db list:", err);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  // Sync stock and reservations
  useEffect(() => {
    if (!selectedPharmacyId) return;
    async function loadPharmacyData() {
      try {
        const stock = await getStockByPharmacy(selectedPharmacyId);
        const resList = await getReservationsByPharmacy(selectedPharmacyId);
        
        if (stock && stock.length > 0) {
          const mappedStock = stock.map(s => ({
            id: s.id,
            pharmacyId: s.pharmacy_id,
            medicineId: s.medicine_id,
            quantity: s.quantity,
            price: Number(s.price),
            expiryDate: s.expiry_date,
            batchNo: s.batch_number,
            lowStockThreshold: s.low_stock_threshold || 10,
            sold: s.sold || 0
          }));
          setLocalStock(mappedStock);
        } else {
          setLocalStock(localStockData.filter(s => s.pharmacyId == selectedPharmacyId));
        }

        if (resList && resList.length > 0) {
          const mappedRes = resList.map(r => ({
            id: r.id,
            pharmacyId: r.pharmacy_id,
            patientName: r.user_name,
            patientPhone: r.user_phone,
            medicineId: r.medicine_id,
            medicineName: r.medicine?.name || 'Unknown',
            quantity: r.quantity,
            status: r.status || 'pending',
            createdAt: r.created_at,
            totalPrice: Number(r.total_price)
          }));
          setReservations(mappedRes);
        } else {
          setReservations(localReservations.filter(r => r.pharmacyId == selectedPharmacyId));
        }
      } catch (err) {
        console.error("Error loading pharmacy details from db:", err);
        setLocalStock(localStockData.filter(s => s.pharmacyId == selectedPharmacyId));
        setReservations(localReservations.filter(r => r.pharmacyId == selectedPharmacyId));
      }
    }
    loadPharmacyData();
  }, [selectedPharmacyId]);

  const pharmacy = pharmacies.find(p => p.id == selectedPharmacyId);
  const phStock = localStock.filter(s => s.pharmacyId == selectedPharmacyId);
  const lowStock = phStock.filter(s => s.quantity <= s.lowStockThreshold && s.quantity > 0);
  const outStock = phStock.filter(s => s.quantity === 0);

  const filteredStock = phStock.filter(s => {
    const med = medicines.find(m => m.id == s.medicineId);
    if (!med) return false;
    return !stockSearch || med.name.toLowerCase().includes(stockSearch.toLowerCase()) || med.genericName.toLowerCase().includes(stockSearch.toLowerCase());
  });

  const handlePharmacyChange = (id) => {
    setSelectedPharmacyId(id);
  };

  const handleAiSuggestion = async () => {
    setAiSuggesting(true);
    setAiSuggestion('');
    try {
      const lowStockList = lowStock.map(s => {
        const med = medicines.find(m => m.id == s.medicineId);
        return {
          medicine: med,
          quantity: s.quantity
        };
      });

      const responseText = await suggestStockReorder(lowStockList);
      setAiSuggestion(responseText);
    } catch (err) {
      console.error("AI suggest failed:", err);
      setAiSuggestion("Failed to load smart inventory recommendations. Check VITE_GEMINI_KEY configuration.");
    } finally {
      setAiSuggesting(false);
    }
  };

  const handleAddStock = async () => {
    if (!newItem.medicineId || !newItem.quantity || !newItem.price) return;
    try {
      const { data, error } = await supabase
        .from('stock')
        .insert([{
          pharmacy_id: selectedPharmacyId,
          medicine_id: newItem.medicineId,
          quantity: Number(newItem.quantity),
          price: Number(newItem.price),
          expiry_date: newItem.expiryDate || '2026-12-31',
          batch_number: newItem.batchNo || 'BATCH-2024-001',
          low_stock_threshold: Number(newItem.lowStockThreshold || 10),
          sold: 0
        }])
        .select('*, medicine:medicines(*)');

      if (error) throw error;

      const stock = await getStockByPharmacy(selectedPharmacyId);
      setLocalStock(stock.map(s => ({
        id: s.id,
        pharmacyId: s.pharmacy_id,
        medicineId: s.medicine_id,
        quantity: s.quantity,
        price: Number(s.price),
        expiryDate: s.expiry_date,
        batchNo: s.batch_number,
        lowStockThreshold: s.low_stock_threshold || 10,
        sold: s.sold || 0
      })));
    } catch (err) {
      console.warn("Using local fallback add:", err);
      const added = { 
        id: Date.now(), 
        pharmacyId: selectedPharmacyId, 
        sold: 0, 
        medicineId: newItem.medicineId, 
        quantity: Number(newItem.quantity), 
        price: Number(newItem.price), 
        expiryDate: newItem.expiryDate || '2026-12-31',
        batchNo: newItem.batchNo || 'BATCH-2024-001',
        lowStockThreshold: Number(newItem.lowStockThreshold || 10) 
      };
      setLocalStock(prev => [...prev, added]);
    }
    setNewItem({ medicineId: '', quantity: '', price: '', expiryDate: '', batchNo: '', lowStockThreshold: 10 });
    setShowAddStock(false);
  };

  const handleDeleteStock = async (id) => {
    try {
      const { error } = await supabase.from('stock').delete().eq('id', id);
      if (error) throw error;
      
      const stock = await getStockByPharmacy(selectedPharmacyId);
      setLocalStock(stock.map(s => ({
        id: s.id,
        pharmacyId: s.pharmacy_id,
        medicineId: s.medicine_id,
        quantity: s.quantity,
        price: Number(s.price),
        expiryDate: s.expiry_date,
        batchNo: s.batch_number,
        lowStockThreshold: s.low_stock_threshold || 10,
        sold: s.sold || 0
      })));
    } catch (err) {
      console.warn("Using local fallback delete:", err);
      setLocalStock(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleSaveEdit = async () => {
    if (!editItem) return;
    try {
      const { error } = await supabase
        .from('stock')
        .update({
          quantity: Number(editItem.quantity),
          price: Number(editItem.price),
          expiry_date: editItem.expiryDate,
          low_stock_threshold: Number(editItem.lowStockThreshold)
        })
        .eq('id', editItem.id);

      if (error) throw error;

      const stock = await getStockByPharmacy(selectedPharmacyId);
      setLocalStock(stock.map(s => ({
        id: s.id,
        pharmacyId: s.pharmacy_id,
        medicineId: s.medicine_id,
        quantity: s.quantity,
        price: Number(s.price),
        expiryDate: s.expiry_date,
        batchNo: s.batch_number,
        lowStockThreshold: s.low_stock_threshold || 10,
        sold: s.sold || 0
      })));
    } catch (err) {
      console.warn("Using local fallback edit:", err);
      setLocalStock(prev => prev.map(s => s.id === editItem.id ? { ...s, quantity: Number(editItem.quantity), price: Number(editItem.price), expiryDate: editItem.expiryDate, lowStockThreshold: Number(editItem.lowStockThreshold) } : s));
    }
    setEditItem(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReservationAction = async (id, status) => {
    try {
      await updateReservationStatus(id, status);
      const resList = await getReservationsByPharmacy(selectedPharmacyId);
      setReservations(resList.map(r => ({
        id: r.id,
        pharmacyId: r.pharmacy_id,
        patientName: r.user_name,
        patientPhone: r.user_phone,
        medicineId: r.medicine_id,
        medicineName: r.medicine?.name || 'Unknown',
        quantity: r.quantity,
        status: r.status || 'pending',
        createdAt: r.created_at,
        totalPrice: Number(r.total_price)
      })));
    } catch (err) {
      console.warn("Using local fallback reservation update:", err);
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    }
  };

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
              <p className="text-muted text-sm">Manage your inventory, orders & reports</p>
            </div>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            {saved && <span className="badge badge-success animate-fadeIn"><CheckCircle size={12} /> Saved!</span>}
            <select className="select" style={{ width: 'auto', minWidth: 200 }} value={selectedPharmacyId} onChange={e => handlePharmacyChange(Number(e.target.value))}>
              {pharmacies.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>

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
              <StatCard icon={Package} label="Total Medicines" value={phStock.length} color="var(--brand-400)" bg="rgba(20,184,166,0.1)" change={5} />
              <StatCard icon={AlertTriangle} label="Low Stock" value={lowStock.length} color="var(--amber-400)" bg="rgba(245,158,11,0.1)" />
              <StatCard icon={X} label="Out of Stock" value={outStock.length} color="var(--red-400)" bg="rgba(239,68,68,0.1)" />
              <StatCard icon={TrendingUp} label="Inventory Value" value={`PKR ${(totalValue/1000).toFixed(0)}K`} color="var(--emerald-400)" bg="rgba(16,185,129,0.1)" change={12} />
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

            {/* Week Chart */}
            <div className="card mb-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><BarChart3 size={16} /> This Week's Sales</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={salesData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}K`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="sales" fill="url(#barGrad)" radius={[6,6,0,0]} />
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand-400)" stopOpacity={1} />
                      <stop offset="100%" stopColor="var(--brand-700)" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top Medicines */}
            <div className="card">
              <h3 className="font-semibold mb-4">Top Selling Medicines (This Month)</h3>
              <div className="top-med-list">
                {[...phStock].sort((a,b) => b.sold - a.sold).slice(0, 5).map((s, i) => {
                  const med = medicines.find(m => m.id === s.medicineId);
                  const maxSold = Math.max(...phStock.map(x => x.sold));
                  return (
                    <div key={s.id} className="top-med-item">
                      <span className="top-med-rank">{i+1}</span>
                      <span className="flex-1 font-medium text-sm">{med?.name}</span>
                      <div className="progress-bar flex-1" style={{ maxWidth: 180 }}>
                        <div className="progress-bar-fill" style={{ width: `${(s.sold/maxSold)*100}%`, background: 'linear-gradient(90deg, var(--brand-500), var(--brand-400))' }} />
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
              <div className="flex gap-2 items-center">
                <button 
                  className="btn btn-secondary btn-sm flex items-center gap-1.5" 
                  onClick={handleAiSuggestion} 
                  disabled={aiSuggesting || lowStock.length === 0}
                  style={{ background: 'rgba(37,99,235,0.05)', color: 'var(--accent)', border: '1px solid rgba(37,99,235,0.2)', padding: '8px 12px', fontSize: '0.8rem', height: '36px' }}
                >
                  {aiSuggesting ? <span className="spinner" style={{ width: 12, height: 12, borderTopColor: 'var(--accent)' }}></span> : '✦'} Smart Reorder Suggestion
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
                      Smart Reorder Suggestion ✦ AI Advisor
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
              <div className="card mb-4 animate-fadeInUp" style={{ borderColor: 'var(--border-active)' }}>
                <h3 className="font-semibold mb-4">Add New Stock Entry</h3>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="label">Medicine</label>
                    <select className="select" value={newItem.medicineId} onChange={e => setNewItem(n => ({...n, medicineId: e.target.value}))}>
                      <option value="">Select medicine...</option>
                      {medicines.map(m => <option key={m.id} value={m.id}>{m.name} ({m.genericName})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="label">Quantity</label>
                    <input type="number" className="input" placeholder="Units" value={newItem.quantity} onChange={e => setNewItem(n => ({...n, quantity: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Price per Unit (PKR)</label>
                    <input type="number" className="input" placeholder="e.g. 35" value={newItem.price} onChange={e => setNewItem(n => ({...n, price: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Expiry Date</label>
                    <input type="date" className="input" value={newItem.expiryDate} onChange={e => setNewItem(n => ({...n, expiryDate: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Batch No.</label>
                    <input className="input" placeholder="e.g. B201" value={newItem.batchNo} onChange={e => setNewItem(n => ({...n, batchNo: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Low Stock Threshold</label>
                    <input type="number" className="input" value={newItem.lowStockThreshold} onChange={e => setNewItem(n => ({...n, lowStockThreshold: e.target.value}))} />
                  </div>
                </div>
                <div className="flex gap-3 mt-2">
                  <button className="btn btn-primary" onClick={handleAddStock}><Save size={16} /> Save</button>
                  <button className="btn btn-secondary" onClick={() => setShowAddStock(false)}>Cancel</button>
                </div>
              </div>
            )}

            {/* Edit Modal */}
            {editItem && (
              <div className="modal-overlay" onClick={() => setEditItem(null)}>
                <div className="modal" onClick={e => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3 className="modal-title">Edit Stock — {medicines.find(m => m.id === editItem.medicineId)?.name}</h3>
                    <button className="btn btn-icon" onClick={() => setEditItem(null)}><X size={20} /></button>
                  </div>
                  <div className="grid-2">
                    <div className="form-group"><label className="label">Quantity</label><input type="number" className="input" value={editItem.quantity} onChange={e => setEditItem(ei => ({...ei, quantity: e.target.value}))} /></div>
                    <div className="form-group"><label className="label">Price (PKR)</label><input type="number" className="input" value={editItem.price} onChange={e => setEditItem(ei => ({...ei, price: e.target.value}))} /></div>
                    <div className="form-group"><label className="label">Expiry Date</label><input type="date" className="input" value={editItem.expiryDate} onChange={e => setEditItem(ei => ({...ei, expiryDate: e.target.value}))} /></div>
                    <div className="form-group"><label className="label">Low Stock Threshold</label><input type="number" className="input" value={editItem.lowStockThreshold} onChange={e => setEditItem(ei => ({...ei, lowStockThreshold: e.target.value}))} /></div>
                  </div>
                  <button className="btn btn-primary w-full mt-2" onClick={handleSaveEdit}><Save size={16} /> Save Changes</button>
                </div>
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
                            <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setEditItem({...s})}><Edit2 size={14} /></button>
                            <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDeleteStock(s.id)}><Trash2 size={14} /></button>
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
                          <span className="text-muted text-xs flex items-center gap-1"><Clock size={11} /> Expires: {r.expiresAt.split('T')[0]} {r.expiresAt.split('T')[1]}</span>
                        </div>
                        {r.notes && <p className="text-xs text-muted mt-1">{r.notes}</p>}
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
              <h2 className="font-semibold text-lg flex items-center gap-2"><BarChart3 size={18} /> Analytics & Reports</h2>
              <button className="btn btn-secondary btn-sm"><Download size={14} /> Export PDF</button>
            </div>

            <div className="grid-2 mb-6">
              {/* Daily Sales */}
              <div className="card">
                <h3 className="font-semibold mb-4 text-sm">Daily Sales (PKR) — This Week</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}K`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="sales" stroke="var(--brand-400)" strokeWidth={2.5} dot={{ fill: 'var(--brand-400)', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Category Breakdown */}
              <div className="card">
                <h3 className="font-semibold mb-4 text-sm">Sales by Medicine Category</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Medicines Chart */}
            <div className="card mb-6">
              <h3 className="font-semibold mb-4 text-sm">Top Selling Medicines</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={topMeds} layout="vertical" barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-primary)', fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="sold" fill="var(--accent-400)" radius={[0,6,6,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Stock Summary */}
            <div className="card">
              <h3 className="font-semibold mb-4 text-sm">Stock Health Summary</h3>
              <div className="grid-3">
                <div>
                  <div className="text-xs text-muted mb-1">Well Stocked</div>
                  <div className="progress-bar mb-1"><div className="progress-bar-fill" style={{ width: `${((phStock.length - lowStock.length - outStock.length)/phStock.length)*100}%`, background: 'var(--emerald-500)' }} /></div>
                  <div className="text-sm font-semibold text-success">{phStock.length - lowStock.length - outStock.length} medicines</div>
                </div>
                <div>
                  <div className="text-xs text-muted mb-1">Low Stock</div>
                  <div className="progress-bar mb-1"><div className="progress-bar-fill" style={{ width: `${(lowStock.length/phStock.length)*100}%`, background: 'var(--amber-500)' }} /></div>
                  <div className="text-sm font-semibold text-warning">{lowStock.length} medicines</div>
                </div>
                <div>
                  <div className="text-xs text-muted mb-1">Out of Stock</div>
                  <div className="progress-bar mb-1"><div className="progress-bar-fill" style={{ width: `${(outStock.length/phStock.length)*100}%`, background: 'var(--red-500)' }} /></div>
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
        .phd2-icon { width: 48px; height: 48px; border-radius: var(--radius-md); background: rgba(20,184,166,0.1); display: flex; align-items: center; justify-content: center; color: var(--brand-400); flex-shrink: 0; }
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
