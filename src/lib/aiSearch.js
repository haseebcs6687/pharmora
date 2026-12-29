import { isDemo } from './config';
import { supabase } from './supabase';

// Common Roman Urdu words. They need no AI call.
const GLOSSARY = {
  bukhar: 'fever',
  'sir dard': 'headache',
  sardard: 'headache',
  dard: 'pain',
  'gala kharab': 'throat',
  'seene ki jalan': 'heartburn',
  tezabiyat: 'acidity',
  zukam: 'cold',
  nazla: 'runny nose',
  dama: 'asthma',
  sugar: 'diabetes',
};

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
  const known = GLOSSARY[query.trim().toLowerCase()];
  if (known) return { kind: 'symptom', term: known, byAi: false };
  try {
    const { kind, term } = await postJson('/api/normalize', { query: query.trim() });
    if (kind === 'unknown' || !term || term === query.trim().toLowerCase()) return null;
    return { kind, term, byAi: true };
  } catch (error) {
    console.warn('Search clean-up skipped:', error.message);
    return null;
  }
}

/** Demo mode has no signed-in staff, so it ranks by a fixed rule instead of asking the AI. */
export function rankByShortage(items) {
  const ranked = [...items].sort((a, b) => a.quantity / a.threshold - b.quantity / b.threshold);
  const lines = ranked.slice(0, 3).map((item) => `${item.name} (${item.quantity} left, reorder level ${item.threshold})`);
  return `Demo rule, not AI: furthest below the reorder level first. ${lines.join(', then ')}.`;
}

/** Asks which low-stock items to reorder first. Only pharmacy staff may call this. */
export async function suggestStockReorder(items) {
  if (items.length === 0) return 'No item is low on stock.';
  if (isDemo) return rankByShortage(items);
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const { suggestion } = await postJson(
    '/api/reorder',
    { items },
    token ? { Authorization: `Bearer ${token}` } : {},
  );
  return suggestion;
}
