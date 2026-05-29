// Stock: { pharmacyId, medicineId, quantity, price (PKR), expiryDate, batchNo, lowStockThreshold }
export let stockData = [
  // MediPlus Pharmacy (id:1)
  { id: 1, pharmacyId: 1, medicineId: 1, quantity: 250, price: 35, expiryDate: "2026-08-01", batchNo: "B001", lowStockThreshold: 20, sold: 45 },
  { id: 2, pharmacyId: 1, medicineId: 2, quantity: 180, price: 55, expiryDate: "2026-09-15", batchNo: "B002", lowStockThreshold: 15, sold: 30 },
  { id: 3, pharmacyId: 1, medicineId: 3, quantity: 8, price: 120, expiryDate: "2026-07-20", batchNo: "B003", lowStockThreshold: 10, sold: 22 },
  { id: 4, pharmacyId: 1, medicineId: 5, quantity: 95, price: 45, expiryDate: "2026-12-01", batchNo: "B004", lowStockThreshold: 10, sold: 15 },
  { id: 5, pharmacyId: 1, medicineId: 7, quantity: 6, price: 85, expiryDate: "2027-01-10", batchNo: "B005", lowStockThreshold: 10, sold: 40 },
  { id: 6, pharmacyId: 1, medicineId: 10, quantity: 42, price: 320, expiryDate: "2026-06-30", batchNo: "B006", lowStockThreshold: 5, sold: 12 },
  { id: 7, pharmacyId: 1, medicineId: 14, quantity: 60, price: 180, expiryDate: "2027-03-15", batchNo: "B007", lowStockThreshold: 10, sold: 8 },
  { id: 8, pharmacyId: 1, medicineId: 15, quantity: 200, price: 20, expiryDate: "2027-06-01", batchNo: "B008", lowStockThreshold: 30, sold: 65 },
  { id: 9, pharmacyId: 1, medicineId: 18, quantity: 130, price: 75, expiryDate: "2026-10-20", batchNo: "B009", lowStockThreshold: 15, sold: 28 },
  { id: 10, pharmacyId: 1, medicineId: 19, quantity: 70, price: 220, expiryDate: "2026-08-25", batchNo: "B010", lowStockThreshold: 10, sold: 18 },

  // City Care Chemist (id:2)
  { id: 11, pharmacyId: 2, medicineId: 1, quantity: 320, price: 32, expiryDate: "2026-09-01", batchNo: "C001", lowStockThreshold: 20, sold: 60 },
  { id: 12, pharmacyId: 2, medicineId: 3, quantity: 55, price: 115, expiryDate: "2026-11-15", batchNo: "C002", lowStockThreshold: 10, sold: 35 },
  { id: 13, pharmacyId: 2, medicineId: 6, quantity: 80, price: 140, expiryDate: "2027-02-28", batchNo: "C003", lowStockThreshold: 10, sold: 22 },
  { id: 14, pharmacyId: 2, medicineId: 9, quantity: 40, price: 310, expiryDate: "2026-07-10", batchNo: "C004", lowStockThreshold: 5, sold: 14 },
  { id: 15, pharmacyId: 2, medicineId: 11, quantity: 110, price: 65, expiryDate: "2026-12-20", batchNo: "C005", lowStockThreshold: 15, sold: 25 },
  { id: 16, pharmacyId: 2, medicineId: 16, quantity: 500, price: 15, expiryDate: "2025-12-01", batchNo: "C006", lowStockThreshold: 50, sold: 120 },
  { id: 17, pharmacyId: 2, medicineId: 17, quantity: 45, price: 110, expiryDate: "2026-09-30", batchNo: "C007", lowStockThreshold: 10, sold: 30 },

  // Al-Shifa Pharmacy (id:3)
  { id: 18, pharmacyId: 3, medicineId: 1, quantity: 400, price: 30, expiryDate: "2026-10-01", batchNo: "A001", lowStockThreshold: 30, sold: 90 },
  { id: 19, pharmacyId: 3, medicineId: 2, quantity: 220, price: 50, expiryDate: "2026-08-20", batchNo: "A002", lowStockThreshold: 20, sold: 48 },
  { id: 20, pharmacyId: 3, medicineId: 4, quantity: 150, price: 25, expiryDate: "2026-11-30", batchNo: "A003", lowStockThreshold: 15, sold: 32 },
  { id: 21, pharmacyId: 3, medicineId: 7, quantity: 90, price: 80, expiryDate: "2027-01-01", batchNo: "A004", lowStockThreshold: 10, sold: 55 },
  { id: 22, pharmacyId: 3, medicineId: 8, quantity: 120, price: 95, expiryDate: "2027-04-15", batchNo: "A005", lowStockThreshold: 10, sold: 40 },
  { id: 23, pharmacyId: 3, medicineId: 12, quantity: 70, price: 90, expiryDate: "2026-12-10", batchNo: "A006", lowStockThreshold: 10, sold: 20 },
  { id: 24, pharmacyId: 3, medicineId: 13, quantity: 5, price: 55, expiryDate: "2026-07-25", batchNo: "A007", lowStockThreshold: 10, sold: 15 },
  { id: 25, pharmacyId: 3, medicineId: 20, quantity: 60, price: 175, expiryDate: "2026-11-01", batchNo: "A008", lowStockThreshold: 10, sold: 18 },

  // Hayat Medicos (id:4)
  { id: 26, pharmacyId: 4, medicineId: 1, quantity: 180, price: 34, expiryDate: "2026-09-20", batchNo: "H001", lowStockThreshold: 20, sold: 35 },
  { id: 27, pharmacyId: 4, medicineId: 5, quantity: 9, price: 48, expiryDate: "2026-08-15", batchNo: "H002", lowStockThreshold: 10, sold: 12 },
  { id: 28, pharmacyId: 4, medicineId: 10, quantity: 25, price: 325, expiryDate: "2026-10-30", batchNo: "H003", lowStockThreshold: 5, sold: 8 },
  { id: 29, pharmacyId: 4, medicineId: 15, quantity: 300, price: 18, expiryDate: "2027-05-01", batchNo: "H004", lowStockThreshold: 30, sold: 70 },
  { id: 30, pharmacyId: 4, medicineId: 19, quantity: 35, price: 215, expiryDate: "2026-09-01", batchNo: "H005", lowStockThreshold: 8, sold: 10 },

  // Sehat Pharmacy (id:5)
  { id: 31, pharmacyId: 5, medicineId: 1, quantity: 100, price: 36, expiryDate: "2026-08-10", batchNo: "S001", lowStockThreshold: 15, sold: 20 },
  { id: 32, pharmacyId: 5, medicineId: 6, quantity: 50, price: 145, expiryDate: "2027-01-20", batchNo: "S002", lowStockThreshold: 8, sold: 15 },
  { id: 33, pharmacyId: 5, medicineId: 11, quantity: 7, price: 68, expiryDate: "2026-07-01", batchNo: "S003", lowStockThreshold: 10, sold: 10 },
  { id: 34, pharmacyId: 5, medicineId: 17, quantity: 60, price: 115, expiryDate: "2026-10-15", batchNo: "S004", lowStockThreshold: 10, sold: 25 },

  // Dawa Dawai (id:6)
  { id: 35, pharmacyId: 6, medicineId: 1, quantity: 500, price: 28, expiryDate: "2027-01-01", batchNo: "D001", lowStockThreshold: 50, sold: 110 },
  { id: 36, pharmacyId: 6, medicineId: 2, quantity: 300, price: 48, expiryDate: "2026-12-15", batchNo: "D002", lowStockThreshold: 30, sold: 55 },
  { id: 37, pharmacyId: 6, medicineId: 3, quantity: 120, price: 110, expiryDate: "2027-02-01", batchNo: "D003", lowStockThreshold: 15, sold: 45 },
  { id: 38, pharmacyId: 6, medicineId: 8, quantity: 4, price: 92, expiryDate: "2026-09-10", batchNo: "D004", lowStockThreshold: 10, sold: 22 },
  { id: 39, pharmacyId: 6, medicineId: 14, quantity: 85, price: 175, expiryDate: "2027-04-01", batchNo: "D005", lowStockThreshold: 10, sold: 15 },
  { id: 40, pharmacyId: 6, medicineId: 18, quantity: 140, price: 72, expiryDate: "2026-11-25", batchNo: "D006", lowStockThreshold: 15, sold: 35 },
  { id: 41, pharmacyId: 6, medicineId: 20, quantity: 50, price: 170, expiryDate: "2026-10-05", batchNo: "D007", lowStockThreshold: 8, sold: 12 },

  // Noor Medics (id:7)
  { id: 42, pharmacyId: 7, medicineId: 2, quantity: 130, price: 52, expiryDate: "2026-07-15", batchNo: "N001", lowStockThreshold: 15, sold: 28 },
  { id: 43, pharmacyId: 7, medicineId: 4, quantity: 200, price: 22, expiryDate: "2027-03-01", batchNo: "N002", lowStockThreshold: 20, sold: 42 },
  { id: 44, pharmacyId: 7, medicineId: 9, quantity: 45, price: 305, expiryDate: "2026-08-30", batchNo: "N003", lowStockThreshold: 5, sold: 16 },
  { id: 45, pharmacyId: 7, medicineId: 13, quantity: 80, price: 52, expiryDate: "2027-01-15", batchNo: "N004", lowStockThreshold: 10, sold: 20 },
  { id: 46, pharmacyId: 7, medicineId: 15, quantity: 250, price: 19, expiryDate: "2027-07-01", batchNo: "N005", lowStockThreshold: 25, sold: 60 },

  // RxPoint Pharmacy (id:8)
  { id: 47, pharmacyId: 8, medicineId: 1, quantity: 70, price: 38, expiryDate: "2026-06-15", batchNo: "R001", lowStockThreshold: 15, sold: 15 },
  { id: 48, pharmacyId: 8, medicineId: 7, quantity: 40, price: 88, expiryDate: "2027-02-20", batchNo: "R002", lowStockThreshold: 8, sold: 18 },
  { id: 49, pharmacyId: 8, medicineId: 12, quantity: 55, price: 88, expiryDate: "2026-11-10", batchNo: "R003", lowStockThreshold: 10, sold: 12 },
  { id: 50, pharmacyId: 8, medicineId: 16, quantity: 1000, price: 12, expiryDate: "2026-05-30", batchNo: "R004", lowStockThreshold: 100, sold: 200 },
];

let nextStockId = 51;

export const getStockByPharmacy = (pharmacyId) =>
  stockData.filter(s => s.pharmacyId === pharmacyId);

export const getStockForMedicine = (medicineId) =>
  stockData.filter(s => s.medicineId === medicineId);

export const addStockItem = (item) => {
  const newItem = { ...item, id: nextStockId++ };
  stockData.push(newItem);
  return newItem;
};

export const updateStockItem = (id, updates) => {
  const idx = stockData.findIndex(s => s.id === id);
  if (idx !== -1) stockData[idx] = { ...stockData[idx], ...updates };
};

export const deleteStockItem = (id) => {
  stockData = stockData.filter(s => s.id !== id);
};

export const getLowStockItems = (pharmacyId) =>
  getStockByPharmacy(pharmacyId).filter(s => s.quantity <= s.lowStockThreshold);
