import { beforeEach, describe, expect, it, vi } from 'vitest';
import { normalizeSearchQuery, rankByShortage } from '../src/lib/aiSearch';
import { medicines } from '../src/data/medicines';

const RESERVATION = { pharmacyId: '1', medicineId: '1', quantity: 2, name: 'Test', phone: '0300-0000009' };

// A fresh copy for each test, as after a page reload.
let store;
beforeEach(async () => {
  vi.resetModules();
  store = await import('../src/lib/demoStore');
});

describe('demo store', () => {
  it('has the same functions as the database store', async () => {
    vi.doMock('../src/lib/supabase', () => ({ supabase: null }));
    const database = await import('../src/lib/databaseStore');
    expect(Object.keys(store).sort()).toEqual(Object.keys(database).sort());
  });

  it('keeps most stock valid on any day', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const items = await store.searchStock('', '', 1);
    expect(items).toHaveLength(50);
    expect(items.filter((item) => item.stock.expiryDate <= today)).toHaveLength(1);
  });

  it('carries a request from the patient to the pharmacist and back', async () => {
    await store.createReservation(RESERVATION);
    const [request] = await store.getReservationsByPharmacy('1');
    expect(request).toMatchObject({ patientName: 'Test', totalPrice: 70, status: 'pending' });
    await store.updateReservationStatus(request.id, 'confirmed');
    expect((await store.getMyReservations()).map((r) => r.status)).toEqual(['confirmed']);
  });

  it.each([
    [{ quantity: 9_999 }, /quantity/],
    [{ quantity: 0 }, /quantity/],
    [{ phone: 'hello' }, /phone/],
    [{ pharmacyId: '2', medicineId: '16' }, /not available/], // expired on purpose
  ])('refuses %j', async (change, message) => {
    await expect(store.createReservation({ ...RESERVATION, ...change })).rejects.toThrow(message);
  });

  it('refuses the same medicine twice in one pharmacy', async () => {
    await expect(store.addStock('1', { medicineId: '1' })).rejects.toThrow(/already/);
  });
});

describe('search help without AI', () => {
  it.each(['bukhar', 'Sir Dard', 'seene ki jalan', 'nazla', 'sugar', 'dama'])('finds something for %s', async (word) => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { term } = await normalizeSearchQuery(word);
    expect(await store.searchStock(term, '', 1)).not.toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('never turns a symptom into a medicine name', async () => {
    const names = medicines.flatMap((m) => [m.name, m.genericName]).map((name) => name.toLowerCase());
    for (const word of ['bukhar', 'sir dard', 'dama', 'sugar']) {
      expect(names).not.toContain((await normalizeSearchQuery(word)).term);
    }
  });
});

it('ranks the demo reorder list by shortage and says it is not AI', () => {
  const text = rankByShortage([
    { name: 'Half', quantity: 5, threshold: 10 },
    { name: 'Almost out', quantity: 1, threshold: 10 },
  ]);
  expect(text).toMatch(/not AI.*Almost out.*Half/);
});
