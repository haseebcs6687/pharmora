import { HttpError } from './http.js';

/**
 * Lets the request through only if the caller is signed in and linked to a pharmacy.
 * Supabase checks the token, and row level security returns only the caller's own links.
 */
export async function requireStaff(request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) throw new HttpError(401, 'Please sign in.');

  const url = process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new HttpError(503, 'The database is not configured on this server.');

  let response;
  try {
    response = await fetch(`${url}/rest/v1/pharmacy_staff?select=pharmacy_id&limit=1`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    throw new HttpError(503, 'The database is not reachable.');
  }
  if (response.status === 401) throw new HttpError(401, 'Please sign in again.');
  if (!response.ok) throw new HttpError(503, 'The database is not reachable.');
  const links = await response.json();
  if (!Array.isArray(links) || links.length === 0) {
    throw new HttpError(403, 'Only pharmacy staff can use this.');
  }
}
