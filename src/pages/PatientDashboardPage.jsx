import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ClipboardList, Clock, Pill, Plus, Trash2 } from 'lucide-react';
import LoadError from '../components/LoadError';
import { useAuth } from '../context/useAuth';
import { getMyReservations } from '../lib/queries';

const STATUS_BADGE = { pending: 'badge-warning', confirmed: 'badge-success', rejected: 'badge-danger' };

function readSchedule(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function Reservations({ userId }) {
  const [state, setState] = useState(null);

  useEffect(() => {
    let active = true;
    getMyReservations(userId)
      .then((items) => ({ items }), (error) => ({ error: error.message }))
      .then((result) => active && setState(result));
    return () => {
      active = false;
    };
  }, [userId]);

  if (!state) return <div className="loading-spinner"><div className="spinner" role="status" aria-label="Loading" /></div>;
  if (state.error) return <LoadError message={state.error} />;
  if (state.items.length === 0) return (
    <div className="empty-state">
      <ClipboardList size={48} />
      <p className="mt-4">You have not sent a request yet.</p>
      <Link to="/search" className="btn btn-primary mt-4">Find a medicine</Link>
    </div>
  );
  return (
    <ul className="pd-list">
      {state.items.map((r) => (
        <li key={r.id} className="card pd-row">
          <div className="flex-1">
            <div className="font-semibold">{r.medicineName} <span className="text-muted">× {r.quantity}</span></div>
            <div className="text-sm text-muted mt-1">{r.pharmacyName} · {new Date(r.createdAt).toLocaleString()}</div>
          </div>
          <span className="font-semibold">PKR {r.totalPrice.toLocaleString()}</span>
          <span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status}</span>
        </li>
      ))}
    </ul>
  );
}

function Schedule({ userId }) {
  const key = `pharmora-schedule-${userId}`;
  const [items, setItems] = useState(() => readSchedule(key));

  const store = (next) => {
    setItems(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  const add = (event) => {
    event.preventDefault();
    const { medicine, time, note } = Object.fromEntries(new FormData(event.currentTarget));
    const next = [...items, { id: crypto.randomUUID(), medicine: medicine.trim(), time, note: note.trim() }];
    store(next.sort((a, b) => a.time.localeCompare(b.time)));
    event.currentTarget.reset();
  };

  return (
    <>
      <p className="text-sm text-muted mb-4">
        A plain list that is kept in this browser only. Pharmora does not send reminders.
      </p>
      <form className="card pd-form mb-4" onSubmit={add}>
        <div>
          <label className="label" htmlFor="dose-medicine">Medicine</label>
          <input id="dose-medicine" name="medicine" className="input" maxLength={80} pattern=".*\S.*" required />
        </div>
        <div>
          <label className="label" htmlFor="dose-time">Time</label>
          <input id="dose-time" name="time" type="time" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="dose-note">Note</label>
          <input id="dose-note" name="note" className="input" maxLength={120} placeholder="e.g. after food" />
        </div>
        <button type="submit" className="btn btn-primary"><Plus size={16} /> Add</button>
      </form>
      {items.length === 0 ? (
        <div className="empty-state"><Bell size={48} /><p className="mt-4">Your dose list is empty.</p></div>
      ) : (
        <ul className="pd-list">
          {items.map((item) => (
            <li key={item.id} className="card pd-row">
              <Pill size={18} style={{ color: 'var(--accent)' }} />
              <div className="flex-1">
                <div className="font-semibold">{item.medicine}</div>
                {item.note && <div className="text-sm text-muted">{item.note}</div>}
              </div>
              <span className="text-sm flex items-center gap-1"><Clock size={13} /> {item.time}</span>
              <button className="btn btn-icon btn-sm" aria-label={`Remove ${item.medicine}`} onClick={() => store(items.filter((i) => i.id !== item.id))}>
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function PatientDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('requests');

  return (
    <div className="page" style={{ paddingTop: 88, paddingBottom: 60 }}>
      <div className="container">
        <h1 className="text-2xl font-bold">My Pharmora</h1>
        <div className="tabs mb-6 mt-6">
          <button className={`tab ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
            <ClipboardList size={16} /> Requests
          </button>
          <button className={`tab ${tab === 'schedule' ? 'active' : ''}`} onClick={() => setTab('schedule')}>
            <Bell size={16} /> Dose list
          </button>
        </div>
        {tab === 'requests' ? <Reservations userId={user.id} /> : <Schedule userId={user.id} />}
      </div>
      <style>{`
        .pd-list { display: flex; flex-direction: column; gap: 12px; list-style: none; padding: 0; margin: 0; }
        .pd-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .pd-form { display: grid; grid-template-columns: 2fr 1fr 2fr auto; gap: 12px; align-items: end; }
        @media (max-width: 768px) { .pd-form { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
