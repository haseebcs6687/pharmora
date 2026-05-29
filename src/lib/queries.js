import { supabase } from './supabase';

// Fetch all medicines
export async function getMedicines() {
  const { data, error } = await supabase
    .from('medicines')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching medicines:', error);
    return [];
  }
  return data;
}

// Fetch all pharmacies
export async function getPharmacies() {
  const { data, error } = await supabase
    .from('pharmacies')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching pharmacies:', error);
    return [];
  }
  return data;
}

// Fetch all stock for a specific pharmacy, joined with medicine details
export async function getStockByPharmacy(pharmacyId) {
  if (!pharmacyId) return [];
  const { data, error } = await supabase
    .from('stock')
    .select('*, medicine:medicines(*)')
    .eq('pharmacy_id', pharmacyId);

  if (error) {
    console.error(`Error fetching stock for pharmacy ${pharmacyId}:`, error);
    return [];
  }
  return data;
}

// Search stock matching medicine query, filtered by city and quantity
export async function searchStock(query = '', city = '', quantity = 1) {
  let dbQuery = supabase
    .from('stock')
    .select('*, medicine:medicines(*), pharmacy:pharmacies(*)');

  const { data, error } = await dbQuery;

  if (error) {
    console.error('Error searching stock:', error);
    return [];
  }

  // Filter results in memory for maximum safety, flexibility and compatibility
  return data.filter(item => {
    // Must have joined medicine and pharmacy
    if (!item.medicine || !item.pharmacy) return false;

    // Filter by city if specified
    if (city && item.pharmacy.city.toLowerCase() !== city.toLowerCase()) return false;

    // Filter by quantity
    if (item.quantity < quantity) return false;

    // Filter by text query
    if (query) {
      const q = query.toLowerCase();
      const nameMatch = item.medicine.name.toLowerCase().includes(q);
      const genericMatch = item.medicine.generic_name.toLowerCase().includes(q);
      const symptomMatch = Array.isArray(item.medicine.symptoms) &&
        item.medicine.symptoms.some(s => s.toLowerCase().includes(q));

      return nameMatch || genericMatch || symptomMatch;
    }

    return true;
  });
}

// Create a medicine reservation
export async function createReservation(data) {
  // data should contain: user_name, user_phone, pharmacy_id, medicine_id, quantity, total_price
  const { data: newReservation, error } = await supabase
    .from('reservations')
    .insert([
      {
        user_name: data.user_name,
        user_phone: data.user_phone,
        pharmacy_id: data.pharmacy_id,
        medicine_id: data.medicine_id,
        quantity: parseInt(data.quantity),
        total_price: parseFloat(data.total_price),
        status: 'pending'
      }
    ])
    .select('*, medicine:medicines(*), pharmacy:pharmacies(*)')
    .single();

  if (error) {
    console.error('Error creating reservation:', error);
    throw error;
  }
  return newReservation;
}

// Fetch all reservations for a specific pharmacy, joined with medicine details
export async function getReservationsByPharmacy(pharmacyId) {
  if (!pharmacyId) return [];
  const { data, error } = await supabase
    .from('reservations')
    .select('*, medicine:medicines(*)')
    .eq('pharmacy_id', pharmacyId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error(`Error fetching reservations for pharmacy ${pharmacyId}:`, error);
    return [];
  }
  return data;
}

// Update status of a reservation
export async function updateReservationStatus(id, status) {
  const { data, error } = await supabase
    .from('reservations')
    .update({ status })
    .eq('id', id)
    .select('*, medicine:medicines(*)')
    .single();

  if (error) {
    console.error(`Error updating reservation ${id} to status ${status}:`, error);
    throw error;
  }
  return data;
}
