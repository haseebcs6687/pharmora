export const reservations = [
  {
    id: 1,
    pharmacyId: 1,
    patientName: "Ahmed Khan",
    patientPhone: "03001234567",
    medicineId: 1,
    medicineName: "Panadol",
    quantity: 30,
    status: "pending",
    createdAt: "2026-04-02T08:30:00",
    expiresAt: "2026-04-02T20:30:00",
    notes: "Chronic patient, monthly refill",
  },
  {
    id: 2,
    pharmacyId: 1,
    patientName: "Sara Malik",
    patientPhone: "03121234567",
    medicineId: 7,
    medicineName: "Glucophage",
    quantity: 60,
    status: "confirmed",
    createdAt: "2026-04-01T14:00:00",
    expiresAt: "2026-04-02T14:00:00",
    notes: "",
  },
  {
    id: 3,
    pharmacyId: 1,
    patientName: "Bilal Ahmed",
    patientPhone: "03451234567",
    medicineId: 10,
    medicineName: "Ventolin",
    quantity: 2,
    status: "pending",
    createdAt: "2026-04-02T10:00:00",
    expiresAt: "2026-04-02T22:00:00",
    notes: "Asthma patient",
  },
  {
    id: 4,
    pharmacyId: 1,
    patientName: "Fatima Noor",
    patientPhone: "03311234567",
    medicineId: 3,
    medicineName: "Amoxil",
    quantity: 14,
    status: "rejected",
    createdAt: "2026-04-01T09:00:00",
    expiresAt: "2026-04-01T21:00:00",
    notes: "Insufficient stock",
  },
  {
    id: 5,
    pharmacyId: 3,
    patientName: "Usman Tariq",
    patientPhone: "03001112222",
    medicineId: 8,
    medicineName: "Amlodipine",
    quantity: 30,
    status: "pending",
    createdAt: "2026-04-02T11:00:00",
    expiresAt: "2026-04-02T23:00:00",
    notes: "",
  },
];

let nextResId = 6;

export const getReservationsByPharmacy = (pharmacyId) =>
  reservations.filter(r => r.pharmacyId === pharmacyId);

export const addReservation = (res) => {
  const newRes = { ...res, id: nextResId++ };
  reservations.push(newRes);
  return newRes;
};

export const updateReservationStatus = (id, status) => {
  const r = reservations.find(r => r.id === id);
  if (r) r.status = status;
};
