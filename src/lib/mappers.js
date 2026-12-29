// Database rows use snake_case. The pages use these camelCase shapes only.

export function toMedicine(row) {
  return {
    id: row.id,
    name: row.name,
    genericName: row.generic_name,
    category: row.category,
    form: row.form,
    strength: row.strength,
    symptoms: row.symptoms || [],
  };
}

export function toPharmacy(row) {
  const [openTime = '', closeTime = ''] = row.is_24h ? [] : row.hours.split('-').map((part) => part.trim());
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    area: row.address.split(',').pop().trim(),
    city: row.city,
    lat: row.lat,
    lng: row.lng,
    phone: row.phone,
    rating: row.rating,
    isOpen24h: Boolean(row.is_24h),
    openTime,
    closeTime,
  };
}

export function toStock(row) {
  return {
    id: row.id,
    pharmacyId: row.pharmacy_id,
    medicineId: row.medicine_id,
    quantity: row.quantity,
    price: Number(row.price),
    expiryDate: row.expiry_date,
    batchNo: row.batch_number,
    lowStockThreshold: row.low_stock_threshold ?? 10,
    sold: row.sold ?? 0,
  };
}

export function toReservation(row) {
  return {
    id: row.id,
    pharmacyId: row.pharmacy_id,
    pharmacyName: row.pharmacy?.name || '',
    patientName: row.user_name,
    patientPhone: row.user_phone,
    medicineId: row.medicine_id,
    medicineName: row.medicine?.name || 'Unknown medicine',
    quantity: row.quantity,
    totalPrice: Number(row.total_price),
    status: row.status,
    createdAt: row.created_at,
  };
}

/** True if the text matches the name, generic name, category or a listed use. */
export function matchesMedicine(medicine, text) {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return true;
  return [medicine.name, medicine.genericName, medicine.category, ...medicine.symptoms].some((value) =>
    value.toLowerCase().includes(wanted),
  );
}
