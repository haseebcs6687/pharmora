import { medicines as sampleMedicines } from '../data/medicines';
import { pharmacies as samplePharmacies } from '../data/pharmacies';
import { reservations as sampleReservations } from '../data/reservations';
import { stockData } from '../data/stock';
import { matchesMedicine } from './mappers';

// Keeps the demo data in memory. It follows the same rules as supabase/policies.sql
// where a visitor can notice them, and a page reload resets everything.

const DAY = 86_400_000;
const isoDate = (time) => new Date(time).toISOString().slice(0, 10);

const medicines = sampleMedicines.map((m) => ({ ...m, id: String(m.id) }));
const pharmacies = samplePharmacies.map((p) => ({ ...p, id: String(p.id) }));
let stock = stockData.map(({ expiresInDays, ...item }) => ({
  ...item,
  id: String(item.id),
  pharmacyId: String(item.pharmacyId),
  medicineId: String(item.medicineId),
  expiryDate: isoDate(Date.now() + expiresInDays * DAY),
}));

const findMedicine = (id) => medicines.find((m) => m.id === id);
const findPharmacy = (id) => pharmacies.find((p) => p.id === id);
const findStock = (pharmacyId, medicineId) =>
  stock.find((s) => s.pharmacyId === pharmacyId && s.medicineId === medicineId);

let reservations = sampleReservations.map(({ hoursAgo, ...item }) => {
  const pharmacyId = String(item.pharmacyId);
  const medicineId = String(item.medicineId);
  return {
    ...item,
    id: String(item.id),
    pharmacyId,
    medicineId,
    pharmacyName: findPharmacy(pharmacyId).name,
    medicineName: findMedicine(medicineId).name,
    totalPrice: findStock(pharmacyId, medicineId).price * item.quantity,
    createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
  };
});

let nextId = 1_000;
const newId = () => String((nextId += 1));

export const getMedicines = async () => medicines;
export const getPharmacies = async () => pharmacies;
export const getMyPharmacies = async () => pharmacies.slice(0, 2);
export const getStockByPharmacy = async (pharmacyId) => stock.filter((s) => s.pharmacyId === pharmacyId);

export async function searchStock(text, city, quantity) {
  return stock
    .map((item) => ({ stock: item, medicine: findMedicine(item.medicineId), pharmacy: findPharmacy(item.pharmacyId) }))
    .filter(
      (row) =>
        row.stock.quantity >= quantity &&
        matchesMedicine(row.medicine, text) &&
        (!city || row.pharmacy.city === city),
    );
}

const stockValues = (item) => ({
  quantity: Number(item.quantity),
  price: Number(item.price),
  expiryDate: item.expiryDate,
  lowStockThreshold: Number(item.lowStockThreshold),
});

export async function addStock(pharmacyId, item) {
  if (findStock(pharmacyId, item.medicineId)) {
    throw new Error('This medicine is already in the list. Edit that row instead.');
  }
  const { medicineId, batchNo } = item;
  stock = [...stock, { ...stockValues(item), id: newId(), pharmacyId, medicineId, batchNo, sold: 0 }];
}

export async function updateStock(item) {
  stock = stock.map((s) => (s.id === item.id ? { ...s, ...stockValues(item) } : s));
}

export async function deleteStock(id) {
  stock = stock.filter((s) => s.id !== id);
}

export async function createReservation({ pharmacyId, medicineId, quantity, name, phone }) {
  const item = findStock(pharmacyId, medicineId);
  if (!item || item.expiryDate <= isoDate(Date.now())) {
    throw new Error('This medicine is not available at this pharmacy.');
  }
  if (!(quantity >= 1 && quantity <= item.quantity)) throw new Error('The requested quantity is not available.');
  if (!/^\+?[0-9][0-9 -]{8,16}$/.test(phone)) throw new Error('Please enter a valid phone number.');
  reservations = [
    {
      id: newId(),
      mine: true,
      pharmacyId,
      medicineId,
      quantity,
      pharmacyName: findPharmacy(pharmacyId).name,
      medicineName: findMedicine(medicineId).name,
      patientName: name.trim(),
      patientPhone: phone.trim(),
      totalPrice: item.price * quantity,
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    ...reservations,
  ];
}

export const getMyReservations = async () => reservations.filter((r) => r.mine);
export const getReservationsByPharmacy = async (pharmacyId) =>
  reservations.filter((r) => r.pharmacyId === pharmacyId);

export async function updateReservationStatus(id, status) {
  reservations = reservations.map((r) => (r.id === id ? { ...r, status } : r));
}
