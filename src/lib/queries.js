import { isDemo } from './config';
import * as databaseStore from './databaseStore';
import * as demoStore from './demoStore';

// The pages use only these functions. Both stores have the same ones.
export const {
  getMedicines,
  getPharmacies,
  getMyPharmacies,
  getStockByPharmacy,
  searchStock,
  addStock,
  updateStock,
  deleteStock,
  createReservation,
  getMyReservations,
  getReservationsByPharmacy,
  updateReservationStatus,
} = isDemo ? demoStore : databaseStore;
