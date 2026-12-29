import { supabase } from './supabase';

async function postJson(path, body, headers = {}) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'The AI service is not available.');
  return data;
}

/**
 * Fixes spelling and translates Urdu search words through /api/normalize.
 * Returns null when there is nothing better than the original text.
 */
export async function normalizeSearchQuery(query) {
  try {
    const { kind, term } = await postJson('/api/normalize', { query: query.trim() });
    if (kind === 'unknown' || !term || term === query.trim().toLowerCase()) return null;
    return { kind, term };
  } catch (error) {
    console.warn('Search clean-up skipped:', error.message);
    return null;
  }
}

/** Asks which low-stock items to reorder first. Only pharmacy staff may call this. */
export async function suggestStockReorder(items) {
  if (items.length === 0) return 'No item is low on stock.';
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const { suggestion } = await postJson(
    '/api/reorder',
    { items },
    token ? { Authorization: `Bearer ${token}` } : {},
  );
  return suggestion;
}
