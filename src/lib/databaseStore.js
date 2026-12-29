import { supabase } from './supabase';
import { matchesMedicine, toMedicine, toPharmacy, toReservation, toStock } from './mappers';

// Every function throws when the database refuses or cannot be reached, so that
// a page can never mistake a failure for "saved" or for "no results".
async function run(request) {
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return data;
}

export async function getMedicines() {
  const rows = await run(supabase.from('medicines').select('*').order('name'));
  return rows.map(toMedicine);
}

export async function getPharmacies() {
  const rows = await run(supabase.from('pharmacies').select('*').order('name'));
  return rows.map(toPharmacy);
}

/** Pharmacies that the signed-in person works for. */
export async function getMyPharmacies() {
  const rows = await run(supabase.from('pharmacy_staff').select('pharmacy:pharmacies(*)'));
  return rows.map((row) => toPharmacy(row.pharmacy));
}

export async function getStockByPharmacy(pharmacyId) {
  const rows = await run(supabase.from('stock').select('*').eq('pharmacy_id', pharmacyId));
  return rows.map(toStock);
}

export async function searchStock(text, city, quantity) {
  const rows = await run(
    supabase
      .from('stock')
      .select('*, medicine:medicines(*), pharmacy:pharmacies(*)')
      .gte('quantity', quantity),
  );
  return rows
    .map((row) => ({
      medicine: toMedicine(row.medicine),
      pharmacy: toPharmacy(row.pharmacy),
      stock: toStock(row),
    }))
    .filter((item) => matchesMedicine(item.medicine, text) && (!city || item.pharmacy.city === city));
}

function stockValues(item) {
  return {
    quantity: Number(item.quantity),
    price: Number(item.price),
    expiry_date: item.expiryDate,
    low_stock_threshold: Number(item.lowStockThreshold),
  };
}

export async function addStock(pharmacyId, item) {
  await run(
    supabase.from('stock').insert({
      ...stockValues(item),
      pharmacy_id: pharmacyId,
      medicine_id: item.medicineId,
      batch_number: item.batchNo,
    }),
  );
}

// Row level security hides rows of other pharmacies instead of raising an error,
// so a change that touched no row has to be reported here.
async function changeOne(request) {
  const rows = await run(request.select('id'));
  if (rows.length === 0) throw new Error('Nothing was changed. You may not have access to this item.');
}

export const updateStock = (item) =>
  changeOne(supabase.from('stock').update(stockValues(item)).eq('id', item.id));

export const deleteStock = (id) => changeOne(supabase.from('stock').delete().eq('id', id));

/** The database sets the price, the status and the owner. See supabase/policies.sql. */
export async function createReservation({ pharmacyId, medicineId, quantity, name, phone }) {
  await run(
    supabase.rpc('create_reservation', {
      p_pharmacy_id: pharmacyId,
      p_medicine_id: medicineId,
      p_quantity: quantity,
      p_name: name,
      p_phone: phone,
    }),
  );
}

/** The signed-in person's own requests, newest first. */
export async function getMyReservations(userId) {
  const rows = await run(
    supabase
      .from('reservations')
      .select('*, medicine:medicines(name), pharmacy:pharmacies(name)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  );
  return rows.map(toReservation);
}

export async function getReservationsByPharmacy(pharmacyId) {
  const rows = await run(
    supabase
      .from('reservations')
      .select('*, medicine:medicines(name)')
      .eq('pharmacy_id', pharmacyId)
      .order('created_at', { ascending: false }),
  );
  return rows.map(toReservation);
}

export const updateReservationStatus = (id, status) =>
  changeOne(supabase.from('reservations').update({ status }).eq('id', id));
