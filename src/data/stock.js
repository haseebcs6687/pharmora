// Made-up stock for demo mode. expiresInDays counts from today, so the demo never goes stale.
// One item is expired on purpose.
export const stockData = [
  // MediPlus Pharmacy (id:1)
  { id: 1, pharmacyId: 1, medicineId: 1, quantity: 250, price: 35, expiresInDays: 122, batchNo: "B001", lowStockThreshold: 20, sold: 45 },
  { id: 2, pharmacyId: 1, medicineId: 2, quantity: 180, price: 55, expiresInDays: 167, batchNo: "B002", lowStockThreshold: 15, sold: 30 },
  { id: 3, pharmacyId: 1, medicineId: 3, quantity: 8, price: 120, expiresInDays: 110, batchNo: "B003", lowStockThreshold: 10, sold: 22 },
  { id: 4, pharmacyId: 1, medicineId: 5, quantity: 95, price: 45, expiresInDays: 244, batchNo: "B004", lowStockThreshold: 10, sold: 15 },
  { id: 5, pharmacyId: 1, medicineId: 7, quantity: 6, price: 85, expiresInDays: 284, batchNo: "B005", lowStockThreshold: 10, sold: 40 },
  { id: 6, pharmacyId: 1, medicineId: 10, quantity: 42, price: 320, expiresInDays: 90, batchNo: "B006", lowStockThreshold: 5, sold: 12 },
  { id: 7, pharmacyId: 1, medicineId: 14, quantity: 60, price: 180, expiresInDays: 348, batchNo: "B007", lowStockThreshold: 10, sold: 8 },
  { id: 8, pharmacyId: 1, medicineId: 15, quantity: 200, price: 20, expiresInDays: 426, batchNo: "B008", lowStockThreshold: 30, sold: 65 },
  { id: 9, pharmacyId: 1, medicineId: 18, quantity: 130, price: 75, expiresInDays: 202, batchNo: "B009", lowStockThreshold: 15, sold: 28 },
  { id: 10, pharmacyId: 1, medicineId: 19, quantity: 70, price: 220, expiresInDays: 146, batchNo: "B010", lowStockThreshold: 10, sold: 18 },

  // City Care Chemist (id:2)
  { id: 11, pharmacyId: 2, medicineId: 1, quantity: 320, price: 32, expiresInDays: 153, batchNo: "C001", lowStockThreshold: 20, sold: 60 },
  { id: 12, pharmacyId: 2, medicineId: 3, quantity: 55, price: 115, expiresInDays: 228, batchNo: "C002", lowStockThreshold: 10, sold: 35 },
  { id: 13, pharmacyId: 2, medicineId: 6, quantity: 80, price: 140, expiresInDays: 333, batchNo: "C003", lowStockThreshold: 10, sold: 22 },
  { id: 14, pharmacyId: 2, medicineId: 9, quantity: 40, price: 310, expiresInDays: 100, batchNo: "C004", lowStockThreshold: 5, sold: 14 },
  { id: 15, pharmacyId: 2, medicineId: 11, quantity: 110, price: 65, expiresInDays: 263, batchNo: "C005", lowStockThreshold: 15, sold: 25 },
  { id: 16, pharmacyId: 2, medicineId: 16, quantity: 500, price: 15, expiresInDays: -121, batchNo: "C006", lowStockThreshold: 50, sold: 120 },
  { id: 17, pharmacyId: 2, medicineId: 17, quantity: 45, price: 110, expiresInDays: 182, batchNo: "C007", lowStockThreshold: 10, sold: 30 },

  // Al-Shifa Pharmacy (id:3)
  { id: 18, pharmacyId: 3, medicineId: 1, quantity: 400, price: 30, expiresInDays: 183, batchNo: "A001", lowStockThreshold: 30, sold: 90 },
  { id: 19, pharmacyId: 3, medicineId: 2, quantity: 220, price: 50, expiresInDays: 141, batchNo: "A002", lowStockThreshold: 20, sold: 48 },
  { id: 20, pharmacyId: 3, medicineId: 4, quantity: 150, price: 25, expiresInDays: 243, batchNo: "A003", lowStockThreshold: 15, sold: 32 },
  { id: 21, pharmacyId: 3, medicineId: 7, quantity: 90, price: 80, expiresInDays: 275, batchNo: "A004", lowStockThreshold: 10, sold: 55 },
  { id: 22, pharmacyId: 3, medicineId: 8, quantity: 120, price: 95, expiresInDays: 379, batchNo: "A005", lowStockThreshold: 10, sold: 40 },
  { id: 23, pharmacyId: 3, medicineId: 12, quantity: 70, price: 90, expiresInDays: 253, batchNo: "A006", lowStockThreshold: 10, sold: 20 },
  { id: 24, pharmacyId: 3, medicineId: 13, quantity: 5, price: 55, expiresInDays: 115, batchNo: "A007", lowStockThreshold: 10, sold: 15 },
  { id: 25, pharmacyId: 3, medicineId: 20, quantity: 60, price: 175, expiresInDays: 214, batchNo: "A008", lowStockThreshold: 10, sold: 18 },

  // Hayat Medicos (id:4)
  { id: 26, pharmacyId: 4, medicineId: 1, quantity: 180, price: 34, expiresInDays: 172, batchNo: "H001", lowStockThreshold: 20, sold: 35 },
  { id: 27, pharmacyId: 4, medicineId: 5, quantity: 9, price: 48, expiresInDays: 136, batchNo: "H002", lowStockThreshold: 10, sold: 12 },
  { id: 28, pharmacyId: 4, medicineId: 10, quantity: 25, price: 325, expiresInDays: 212, batchNo: "H003", lowStockThreshold: 5, sold: 8 },
  { id: 29, pharmacyId: 4, medicineId: 15, quantity: 300, price: 18, expiresInDays: 395, batchNo: "H004", lowStockThreshold: 30, sold: 70 },
  { id: 30, pharmacyId: 4, medicineId: 19, quantity: 35, price: 215, expiresInDays: 153, batchNo: "H005", lowStockThreshold: 8, sold: 10 },

  // Sehat Pharmacy (id:5)
  { id: 31, pharmacyId: 5, medicineId: 1, quantity: 100, price: 36, expiresInDays: 131, batchNo: "S001", lowStockThreshold: 15, sold: 20 },
  { id: 32, pharmacyId: 5, medicineId: 6, quantity: 50, price: 145, expiresInDays: 294, batchNo: "S002", lowStockThreshold: 8, sold: 15 },
  { id: 33, pharmacyId: 5, medicineId: 11, quantity: 7, price: 68, expiresInDays: 91, batchNo: "S003", lowStockThreshold: 10, sold: 10 },
  { id: 34, pharmacyId: 5, medicineId: 17, quantity: 60, price: 115, expiresInDays: 197, batchNo: "S004", lowStockThreshold: 10, sold: 25 },

  // Dawa Dawai (id:6)
  { id: 35, pharmacyId: 6, medicineId: 1, quantity: 500, price: 28, expiresInDays: 275, batchNo: "D001", lowStockThreshold: 50, sold: 110 },
  { id: 36, pharmacyId: 6, medicineId: 2, quantity: 300, price: 48, expiresInDays: 258, batchNo: "D002", lowStockThreshold: 30, sold: 55 },
  { id: 37, pharmacyId: 6, medicineId: 3, quantity: 120, price: 110, expiresInDays: 306, batchNo: "D003", lowStockThreshold: 15, sold: 45 },
  { id: 38, pharmacyId: 6, medicineId: 8, quantity: 4, price: 92, expiresInDays: 162, batchNo: "D004", lowStockThreshold: 10, sold: 22 },
  { id: 39, pharmacyId: 6, medicineId: 14, quantity: 85, price: 175, expiresInDays: 365, batchNo: "D005", lowStockThreshold: 10, sold: 15 },
  { id: 40, pharmacyId: 6, medicineId: 18, quantity: 140, price: 72, expiresInDays: 238, batchNo: "D006", lowStockThreshold: 15, sold: 35 },
  { id: 41, pharmacyId: 6, medicineId: 20, quantity: 50, price: 170, expiresInDays: 187, batchNo: "D007", lowStockThreshold: 8, sold: 12 },

  // Noor Medics (id:7)
  { id: 42, pharmacyId: 7, medicineId: 2, quantity: 130, price: 52, expiresInDays: 105, batchNo: "N001", lowStockThreshold: 15, sold: 28 },
  { id: 43, pharmacyId: 7, medicineId: 4, quantity: 200, price: 22, expiresInDays: 334, batchNo: "N002", lowStockThreshold: 20, sold: 42 },
  { id: 44, pharmacyId: 7, medicineId: 9, quantity: 45, price: 305, expiresInDays: 151, batchNo: "N003", lowStockThreshold: 5, sold: 16 },
  { id: 45, pharmacyId: 7, medicineId: 13, quantity: 80, price: 52, expiresInDays: 289, batchNo: "N004", lowStockThreshold: 10, sold: 20 },
  { id: 46, pharmacyId: 7, medicineId: 15, quantity: 250, price: 19, expiresInDays: 456, batchNo: "N005", lowStockThreshold: 25, sold: 60 },

  // RxPoint Pharmacy (id:8)
  { id: 47, pharmacyId: 8, medicineId: 1, quantity: 70, price: 38, expiresInDays: 75, batchNo: "R001", lowStockThreshold: 15, sold: 15 },
  { id: 48, pharmacyId: 8, medicineId: 7, quantity: 40, price: 88, expiresInDays: 325, batchNo: "R002", lowStockThreshold: 8, sold: 18 },
  { id: 49, pharmacyId: 8, medicineId: 12, quantity: 55, price: 88, expiresInDays: 223, batchNo: "R003", lowStockThreshold: 10, sold: 12 },
  { id: 50, pharmacyId: 8, medicineId: 16, quantity: 1000, price: 12, expiresInDays: 59, batchNo: "R004", lowStockThreshold: 100, sold: 200 },
];
