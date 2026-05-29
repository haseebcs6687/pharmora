import React, { useState } from 'react';
import {
  User, Bell, FileText, Users, Plus, Trash2, Upload, Clock, Pill,
  CheckCircle, X, Heart, AlertTriangle, ChevronRight, Calendar
} from 'lucide-react';

const INITIAL_REMINDERS = [
  { id: 1, medicine: 'Glucophage 500mg', time: '08:00', frequency: 'Daily', note: 'Take after breakfast', active: true },
  { id: 2, medicine: 'Panadol 500mg', time: '20:00', frequency: 'When needed', note: 'For fever only', active: true },
  { id: 3, medicine: 'Ventolin Inhaler', time: '07:30', frequency: 'Daily', note: 'Before exercise', active: false },
];

const INITIAL_HISTORY = [
  { id: 1, medicine: 'Amoxil 500mg', pharmacy: 'MediPlus Pharmacy', date: '2026-03-25', qty: 14, price: 1680 },
  { id: 2, medicine: 'Panadol 500mg', pharmacy: 'City Care Chemist', date: '2026-03-10', qty: 30, price: 960 },
  { id: 3, medicine: 'Zyrtec 10mg', pharmacy: 'Al-Shifa Pharmacy', date: '2026-02-28', qty: 10, price: 450 },
  { id: 4, medicine: 'Glucophage 500mg', pharmacy: 'Dawa Dawai', date: '2026-02-01', qty: 60, price: 5100 },
];

const INITIAL_FAMILY = [
  { id: 1, name: 'Ahmed (Self)', relation: 'Self', age: 34, conditions: ['Diabetes', 'Hypertension'] },
  { id: 2, name: 'Sara (Wife)', relation: 'Spouse', age: 30, conditions: ['Allergy'] },
  { id: 3, name: 'Ali (Son)', relation: 'Child', age: 8, conditions: [] },
];

const TABS = [
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
  { id: 'history', label: 'History', icon: Clock },
  { id: 'family', label: 'Family', icon: Users },
];

export default function PatientDashboardPage() {
  const [activeTab, setActiveTab] = useState('reminders');
  const [reminders, setReminders] = useState(INITIAL_REMINDERS);
  const [history] = useState(INITIAL_HISTORY);
  const [family, setFamily] = useState(INITIAL_FAMILY);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [newReminder, setNewReminder] = useState({ medicine: '', time: '', frequency: 'Daily', note: '' });
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [prescriptionPreview, setPrescriptionPreview] = useState(null);

  const toggleReminder = (id) => setReminders(rs => rs.map(r => r.id === id ? {...r, active: !r.active} : r));
  const deleteReminder = (id) => setReminders(rs => rs.filter(r => r.id !== id));
  const addReminder = () => {
    if (!newReminder.medicine || !newReminder.time) return;
    setReminders(rs => [...rs, { ...newReminder, id: Date.now(), active: true }]);
    setNewReminder({ medicine: '', time: '', frequency: 'Daily', note: '' });
    setShowAddReminder(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPrescriptionFile(file);
    const reader = new FileReader();
    reader.onload = ev => setPrescriptionPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="page" style={{ paddingTop: 88, paddingBottom: 60 }}>
      <div className="container">
        {/* Header */}
        <div className="pd-header">
          <div className="pd-avatar"><User size={28} /></div>
          <div>
            <h1 className="text-2xl font-bold">My Health Dashboard</h1>
            <p className="text-muted mt-1">Manage your medications, prescriptions, and family health</p>
          </div>
          <div className="ml-auto flex gap-3">
            <div className="stat-mini"><span style={{ color: 'var(--accent)' }}>{reminders.filter(r=>r.active).length}</span><span className="text-xs text-muted">Active Reminders</span></div>
            <div className="stat-mini"><span className="text-success">{history.length}</span><span className="text-xs text-muted">Past Orders</span></div>
            <div className="stat-mini"><span style={{ color: 'var(--accent)' }}>{family.length}</span><span className="text-xs text-muted">Family Members</span></div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs mb-6 mt-6">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`tab ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {/* ===== REMINDERS ===== */}
        {activeTab === 'reminders' && (
          <div className="animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg flex items-center gap-2"><Bell size={18} /> Dose Reminders</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddReminder(true)}><Plus size={16} /> Add Reminder</button>
            </div>

            {showAddReminder && (
              <div className="card mb-4 animate-fadeInUp" style={{ borderColor: 'var(--accent)' }}>
                <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>New Reminder</h3>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="label">Medicine Name</label>
                    <input className="input" placeholder="e.g. Panadol 500mg" value={newReminder.medicine} onChange={e => setNewReminder(r => ({...r, medicine: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Time</label>
                    <input type="time" className="input" value={newReminder.time} onChange={e => setNewReminder(r => ({...r, time: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Frequency</label>
                    <select className="select" value={newReminder.frequency} onChange={e => setNewReminder(r => ({...r, frequency: e.target.value}))}>
                      <option>Daily</option><option>Twice Daily</option><option>Weekly</option><option>When needed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="label">Note</label>
                    <input className="input" placeholder="e.g. Take after meals" value={newReminder.note} onChange={e => setNewReminder(r => ({...r, note: e.target.value}))} />
                  </div>
                </div>
                <div className="flex gap-3 mt-2">
                  <button className="btn btn-primary" onClick={addReminder}><CheckCircle size={16} /> Save</button>
                  <button className="btn btn-secondary" onClick={() => setShowAddReminder(false)}>Cancel</button>
                </div>
              </div>
            )}

            <div className="reminder-list">
              {reminders.map(r => (
                <div key={r.id} className={`reminder-card card ${!r.active ? 'reminder-inactive' : ''}`}>
                  <div className="reminder-icon" style={{ background: r.active ? 'var(--accent-light)' : 'var(--bg-secondary)', color: r.active ? 'var(--accent)' : 'var(--text-muted)' }}>
                    <Pill size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{r.medicine}</div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap text-sm text-muted">
                      <span className="flex items-center gap-1"><Clock size={12} /> {r.time}</span>
                      <span className="badge badge-info">{r.frequency}</span>
                      {r.note && <span className="text-xs">{r.note}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="toggle-switch">
                      <input type="checkbox" checked={r.active} onChange={() => toggleReminder(r.id)} />
                      <span className="toggle-track" />
                    </label>
                    <button className="btn btn-icon btn-sm" style={{ color: 'var(--red-500)' }} onClick={() => deleteReminder(r.id)}><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== PRESCRIPTIONS ===== */}
        {activeTab === 'prescriptions' && (
          <div className="animate-fadeIn">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><FileText size={18} /> My Prescriptions</h2>
            <div className="grid-2">
              {/* Upload */}
              <div className="card upload-zone" onClick={() => document.getElementById('rx-upload').click()}>
                <input type="file" id="rx-upload" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={handleFileChange} />
                {prescriptionPreview ? (
                  <div>
                    <img src={prescriptionPreview} alt="Prescription" style={{ maxHeight: 200, borderRadius: 'var(--radius-md)', marginBottom: 12, width: '100%', objectFit: 'cover' }} />
                    <div className="text-sm text-muted text-center">{prescriptionFile?.name}</div>
                    <button className="btn btn-primary w-full mt-3"><CheckCircle size={16} /> Upload & Share with Pharmacist</button>
                  </div>
                ) : (
                  <>
                    <Upload size={36} style={{ color: 'var(--accent)', margin: '0 auto 12px' }} />
                    <h3 className="font-semibold text-center" style={{ color: 'var(--text-primary)' }}>Upload Prescription</h3>
                    <p className="text-muted text-sm text-center mt-2">Click to upload prescription image or PDF</p>
                    <button className="btn btn-secondary w-full mt-4"><Upload size={15} /> Choose File</button>
                  </>
                )}
              </div>

              {/* Prescription Info */}
              <div>
                <div className="alert alert-info mb-4">
                  <AlertTriangle size={16} />
                  <span>Your prescriptions are securely stored and shared only with pharmacists you choose.</span>
                </div>
                <div className="card" style={{ background: 'var(--bg-secondary)' }}>
                  <h4 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Saved Prescriptions</h4>
                  <div className="empty-state" style={{ padding: '24px 0' }}>
                    <FileText size={32} />
                    <p className="text-sm mt-2">Upload your first prescription to get started</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== HISTORY ===== */}
        {activeTab === 'history' && (
          <div className="animate-fadeIn">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><Clock size={18} /> Medication History</h2>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Pharmacy</th>
                    <th>Date</th>
                    <th>Qty</th>
                    <th>Total (PKR)</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(h => (
                    <tr key={h.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Pill size={14} style={{ color: 'var(--accent)' }} />
                          </div>
                          <span className="font-medium text-sm">{h.medicine}</span>
                        </div>
                      </td>
                      <td className="text-sm text-muted">{h.pharmacy}</td>
                      <td className="text-sm">{h.date}</td>
                      <td><span className="badge badge-neutral">{h.qty} units</span></td>
                      <td className="font-semibold" style={{ color: 'var(--accent)' }}>{h.price.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card mt-4" style={{ background: 'var(--bg-secondary)' }}>
              <div className="flex justify-between items-center">
                <span className="text-muted text-sm">Total spent on medicines</span>
                <span className="font-bold text-xl" style={{ color: 'var(--accent)' }}>PKR {history.reduce((a, h) => a + h.price, 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* ===== FAMILY ===== */}
        {activeTab === 'family' && (
          <div className="animate-fadeIn">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><Users size={18} /> Family Profiles</h2>
            <div className="grid-3">
              {family.map(m => (
                <div key={m.id} className="card family-card">
                  <div className="family-avatar">{m.name[0]}</div>
                  <h3 className="font-semibold mt-3" style={{ color: 'var(--text-primary)' }}>{m.name}</h3>
                  <p className="text-sm text-muted">{m.relation} · Age {m.age}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {m.conditions.length > 0 ? m.conditions.map(c => (
                      <span key={c} className="badge badge-warning"><Heart size={10} /> {c}</span>
                    )) : <span className="text-xs text-muted">No conditions recorded</span>}
                  </div>
                </div>
              ))}
              <div className="card family-card add-family" onClick={() => {}}>
                <div className="family-avatar-add"><Plus size={24} /></div>
                <p className="text-sm text-muted mt-3">Add Family Member</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .pd-header { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
        .pd-avatar { width: 56px; height: 56px; border-radius: var(--radius-lg); background: var(--accent-light); display: flex; align-items: center; justify-content: center; color: var(--accent); flex-shrink: 0; }
        .ml-auto { margin-left: auto; }
        .stat-mini { display: flex; flex-direction: column; align-items: center; gap: 2px; }
        .stat-mini span:first-child { font-size: 1.5rem; font-weight: 800; }
        .reminder-list { display: flex; flex-direction: column; gap: 12px; }
        .reminder-card { display: flex; align-items: center; gap: 16px; }
        .reminder-inactive { opacity: 0.5; }
        .reminder-icon { width: 44px; height: 44px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .toggle-switch { position: relative; display: inline-block; width: 44px; height: 24px; cursor: pointer; }
        .toggle-switch input { opacity: 0; width: 0; height: 0; }
        .toggle-track { position: absolute; inset: 0; background: var(--bg-secondary); border-radius: 12px; transition: 0.3s; border: 1px solid var(--border); }
        .toggle-track::after { content: ''; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--text-muted); transition: 0.3s; }
        .toggle-switch input:checked + .toggle-track { background: var(--accent-light); border-color: var(--accent); }
        .toggle-switch input:checked + .toggle-track::after { background: var(--accent); transform: translateX(20px); }
        .upload-zone { cursor: pointer; text-align: center; border: 2px dashed var(--border); transition: var(--transition); }
        .upload-zone:hover { border-color: var(--accent); background: var(--accent-light); }
        .family-card { text-align: center; cursor: pointer; }
        .family-avatar { width: 56px; height: 56px; border-radius: 50%; background: var(--accent); display: flex; align-items: center; justify-content: center; font-size: 1.25rem; font-weight: 700; color: white; margin: 0 auto; }
        .family-avatar-add { width: 56px; height: 56px; border-radius: 50%; border: 2px dashed var(--border); display: flex; align-items: center; justify-content: center; color: var(--text-muted); margin: 0 auto; transition: var(--transition); }
        .add-family:hover .family-avatar-add { border-color: var(--accent); color: var(--accent); }
        .text-center { text-align: center; }
      `}</style>
    </div>
  );
}
