import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as normalize, cleanResult } from '../api/normalize.js';
import { POST as reorder } from '../api/reorder.js';
import { createRateLimiter } from '../api/_lib/http.js';

const KEY = 'test-key-not-real';
let ip = 0;

// Each call uses a new address unless a test is about the rate limit.
const call = (handler, body, headers = {}) => {
  ip += 1;
  return handler(
    new Request('http://localhost/api', {
      method: 'POST',
      headers: { 'x-forwarded-for': `10.0.0.${ip}`, ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
};
const geminiAnswer = (value) =>
  Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] });

let fetchMock;
beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('GEMINI_API_KEY', KEY);
  vi.stubEnv('GEMINI_MODEL', '');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://db.test');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('POST /api/normalize', () => {
  it('returns the cleaned term and keeps the key out of the URL', async () => {
    fetchMock.mockResolvedValue(geminiAnswer({ kind: 'symptom', term: 'Fever' }));
    const response = await call(normalize, { query: 'bukhar' });
    expect(await response.json()).toEqual({ kind: 'symptom', term: 'fever' });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).not.toContain(KEY);
    expect(options.headers['x-goog-api-key']).toBe(KEY);
  });

  it.each([
    ['an empty query', { query: '  ' }],
    ['a query that is not text', { query: { a: 1 } }],
    ['a very long query', { query: 'x'.repeat(81) }],
    ['a body that is not JSON', 'not json'],
  ])('refuses %s without calling Gemini', async (_, body) => {
    expect((await call(normalize, body)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('tries the second model when the first one fails', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response('', { status: 429 }))
      .mockResolvedValueOnce(geminiAnswer({ kind: 'medicine', term: 'panadol' }));
    expect(await (await call(normalize, { query: 'pandol' })).json()).toEqual({ kind: 'medicine', term: 'panadol' });
    expect(fetchMock.mock.calls[0][0]).not.toBe(fetchMock.mock.calls[1][0]);
  });

  it('reports a failure without internal details', async () => {
    fetchMock.mockRejectedValue(new Error(`secret ${KEY}`));
    const response = await call(normalize, { query: 'pandol' });
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain('secret');
  });

  it('says so when the key is missing', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    expect((await call(normalize, { query: 'pandol' })).status).toBe(503);
  });

  it('limits one address to 10 requests a minute', async () => {
    fetchMock.mockImplementation(async () => geminiAnswer({ kind: 'unknown', term: '' }));
    const statuses = [];
    for (let i = 0; i < 11; i += 1) {
      statuses.push((await call(normalize, { query: 'x1' }, { 'x-forwarded-for': '9.9.9.9' })).status);
    }
    expect(statuses).toEqual([...Array(10).fill(200), 429]);
  });

  it.each([
    [{ kind: 'medicine', term: 'Take 10 tablets now! Visit http://bad.example' }],
    [{ kind: 'medicine', term: '<b>panadol</b>' }],
    [{ kind: 'advice', term: 'panadol' }],
    [null],
  ])('drops an unexpected model answer: %j', (answer) => {
    expect(cleanResult(answer)).toEqual({ kind: 'unknown', term: '' });
  });
});

describe('POST /api/reorder', () => {
  const items = [{ name: 'Panadol', quantity: 3, threshold: 10, sold: 40 }];
  const signedIn = { authorization: 'Bearer token' };

  it('needs a signed-in user', async () => {
    expect((await call(reorder, { items })).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses a user who is not pharmacy staff', async () => {
    fetchMock.mockResolvedValue(Response.json([]));
    expect((await call(reorder, { items }, signedIn)).status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('refuses a rejected token', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 401 }));
    expect((await call(reorder, { items }, signedIn)).status).toBe(401);
  });

  it('answers pharmacy staff', async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json([{ pharmacy_id: '1' }]))
      .mockResolvedValueOnce(geminiAnswer({ suggestion: 'Reorder Panadol first.' }));
    const response = await call(reorder, { items }, signedIn);
    expect(await response.json()).toEqual({ suggestion: 'Reorder Panadol first.' });
  });

  it.each([[[]], [[{ name: '', quantity: 1 }]], [[{ name: 'A', quantity: -1 }]], [Array(31).fill(items[0])]])(
    'refuses bad items',
    async (bad) => {
      fetchMock.mockResolvedValue(Response.json([{ pharmacy_id: '1' }]));
      expect((await call(reorder, { items: bad }, signedIn)).status).toBe(400);
    },
  );
});

it('lets requests through again after the window', () => {
  let time = 0;
  const check = createRateLimiter({ limit: 1, windowMs: 1_000, now: () => time });
  check('a');
  expect(() => check('a')).toThrow(/Too many/);
  time = 1_001;
  expect(() => check('a')).not.toThrow();
});
