// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PharmacyDetailPage from '../src/pages/PharmacyDetailPage';
import PharmacyDashboardPage from '../src/pages/PharmacyDashboardPage';
import PatientDashboardPage from '../src/pages/PatientDashboardPage';
import SearchPage from '../src/pages/SearchPage';
import ProtectedRoute from '../src/components/ProtectedRoute';
import { normalizeSearchQuery } from '../src/lib/aiSearch';
import * as queries from '../src/lib/queries';
import { toMedicine, toPharmacy, toReservation, toStock } from '../src/lib/mappers';

const auth = vi.hoisted(() => ({ current: {} }));
vi.mock('../src/lib/queries');
vi.mock('../src/lib/aiSearch');
vi.mock('../src/context/useAuth', () => ({ useAuth: () => auth.current }));

// Rows as Supabase returns them, so the tests also cover the mapping.
const pharmacy = toPharmacy({
  id: 'p1', name: 'Test Pharmacy', address: 'Block 4, Clifton', city: 'Karachi',
  phone: '021-111', hours: '8am-11pm', is_24h: false, rating: 4.5,
});
const medicine = toMedicine({
  id: 'm1', name: 'Panadol', generic_name: 'paracetamol', category: 'Analgesic',
  form: 'Tablet', strength: '500mg', symptoms: ['fever'],
});
const stock = toStock({
  id: 's1', pharmacy_id: 'p1', medicine_id: 'm1', quantity: 40, price: '50',
  expiry_date: '2099-01-01', batch_number: 'B1', low_stock_threshold: 10, sold: 5,
});
const reservation = toReservation({
  id: 'r1', pharmacy_id: 'p1', pharmacy: { name: 'Test Pharmacy' }, user_name: 'Test Patient', user_phone: '0300-1234567', medicine_id: 'm1',
  medicine: { name: 'Panadol' }, quantity: 2, total_price: '100', status: 'pending', created_at: '2026-12-30T10:00:00Z',
});

const show = (path, route, element) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={route} element={element} />
        <Route path="/login" element={<p>login page</p>} />
        <Route path="/" element={<p>home page</p>} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  auth.current = { user: { id: 'u1' }, role: 'patient', loading: false };
  queries.getPharmacies.mockResolvedValue([pharmacy]);
  queries.getMyPharmacies.mockResolvedValue([pharmacy]);
  queries.getMedicines.mockResolvedValue([medicine]);
  queries.getStockByPharmacy.mockResolvedValue([stock]);
  queries.getReservationsByPharmacy.mockResolvedValue([reservation]);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('pharmacy page', () => {
  const open = () => show('/pharmacy/p1', '/pharmacy/:id', <PharmacyDetailPage />);
  const sendForm = async () => {
    fireEvent.click(await screen.findByRole('button', { name: 'Reserve' }));
    fireEvent.change(screen.getByPlaceholderText('Enter your name'), { target: { value: 'Test Patient' } });
    fireEvent.change(screen.getByPlaceholderText(/0300/), { target: { value: '0300-1234567' } });
    fireEvent.click(screen.getByRole('button', { name: /send reservation/i }));
  };

  it('shows the stock', async () => {
    open();
    expect(await screen.findByText('Test Pharmacy')).toBeTruthy();
    expect(screen.getByText('Panadol')).toBeTruthy();
  });

  it('sends a reservation', async () => {
    open();
    await sendForm();
    expect(await screen.findByText('Request sent')).toBeTruthy();
    expect(queries.createReservation).toHaveBeenCalledWith({
      pharmacyId: 'p1', medicineId: 'm1', quantity: 1, name: 'Test Patient', phone: '0300-1234567',
    });
  });

  it('never claims success when saving fails', async () => {
    queries.createReservation.mockRejectedValue(new Error('Failed to fetch'));
    open();
    await sendForm();
    expect((await screen.findByRole('alert')).textContent).toMatch(/not saved/);
    expect(screen.queryByText('Request sent')).toBeNull();
  });

  it('does not offer expired stock', async () => {
    queries.getStockByPharmacy.mockResolvedValue([{ ...stock, expiryDate: '2020-01-01' }]);
    open();
    expect((await screen.findByRole('button', { name: 'Reserve' })).disabled).toBe(true);
  });

  it('shows an error, not sample data, when the database is down', async () => {
    queries.getPharmacies.mockRejectedValue(new Error('Failed to fetch'));
    open();
    expect((await screen.findByRole('alert')).textContent).toMatch(/cannot reach its database/);
  });

  it('asks a visitor to sign in', async () => {
    auth.current = { user: null, role: null, loading: false };
    open();
    fireEvent.click(await screen.findByRole('button', { name: 'Reserve' }));
    expect(screen.getByText('Sign in to reserve')).toBeTruthy();
  });
});

describe('search page', () => {
  const open = (q) => show(`/search?q=${q}`, '/search', <SearchPage />);
  const match = { medicine, pharmacy, stock };

  it('does not call the AI when the plain search finds something', async () => {
    queries.searchStock.mockResolvedValue([match]);
    open('panadol');
    expect(await screen.findByText('Test Pharmacy')).toBeTruthy();
    expect(normalizeSearchQuery).not.toHaveBeenCalled();
  });

  it('shows an error, not sample data, when the database is down', async () => {
    queries.searchStock.mockRejectedValue(new Error('Failed to fetch'));
    open('panadol');
    expect((await screen.findByRole('alert')).textContent).toMatch(/cannot reach its database/);
  });

  it('searches again with the corrected word', async () => {
    queries.searchStock.mockImplementation(async (text) => (text === 'panadol' ? [match] : []));
    normalizeSearchQuery.mockResolvedValue({ kind: 'medicine', term: 'panadol' });
    open('pandol');
    expect(await screen.findByText('Test Pharmacy')).toBeTruthy();
    expect(normalizeSearchQuery).toHaveBeenCalledWith('pandol');
  });
});

describe('patient page', () => {
  const open = () => show('/patient', '/patient', <PatientDashboardPage />);

  it('lists the requests of the signed-in person', async () => {
    queries.getMyReservations.mockResolvedValue([reservation]);
    open();
    expect(await screen.findByText(/Test Pharmacy/)).toBeTruthy();
    expect(queries.getMyReservations).toHaveBeenCalledWith('u1');
  });

  it('keeps the dose list in this browser', async () => {
    queries.getMyReservations.mockResolvedValue([]);
    open();
    fireEvent.click(screen.getByRole('button', { name: /dose list/i }));
    fireEvent.change(screen.getByLabelText('Medicine'), { target: { value: 'Vitamin C' } });
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '08:00' } });
    fireEvent.submit(screen.getByLabelText('Medicine').closest('form'));
    expect(screen.getByText('Vitamin C')).toBeTruthy();
    expect(localStorage.getItem('pharmora-schedule-u1')).toContain('Vitamin C');
  });
});

describe('pharmacy dashboard', () => {
  const open = () => show('/pharmacy-dash', '/pharmacy-dash', <PharmacyDashboardPage />);

  it('lists reservations that come from the database', async () => {
    open();
    fireEvent.click(await screen.findByRole('button', { name: /reservations/i }));
    expect(await screen.findByText('Test Patient')).toBeTruthy();
  });

  it('shows an error when a change is not saved', async () => {
    queries.updateReservationStatus.mockRejectedValue(new Error('Nothing was changed.'));
    open();
    fireEvent.click(await screen.findByRole('button', { name: /reservations/i }));
    fireEvent.click(await screen.findByRole('button', { name: /confirm/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/Not saved/);
    expect(screen.queryByText('Saved!')).toBeNull();
  });

  it('tells a person without a pharmacy what to do', async () => {
    queries.getMyPharmacies.mockResolvedValue([]);
    open();
    expect(await screen.findByText(/not linked to a pharmacy/)).toBeTruthy();
  });
});

describe('protected route', () => {
  const open = () =>
    show('/pharmacy-dash', '/pharmacy-dash', <ProtectedRoute requiredRole="pharmacist"><p>secret</p></ProtectedRoute>);

  it('sends a visitor to the login page', () => {
    auth.current = { user: null, role: null, loading: false };
    open();
    expect(screen.getByText('login page')).toBeTruthy();
  });

  it('keeps a patient out of the pharmacist area', () => {
    open();
    expect(screen.queryByText('secret')).toBeNull();
  });
});
