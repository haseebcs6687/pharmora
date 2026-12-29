// Shared helpers for the API functions. Vercel does not turn files in folders
// that start with "_" into public endpoints.

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const MAX_BODY_CHARS = 10_000;

export async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) throw new HttpError(413, 'Request is too large.');
  try {
    const body = JSON.parse(text);
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch {
    // Handled below.
  }
  throw new HttpError(400, 'Request body must be a JSON object.');
}

/**
 * Sliding-window limit held in memory. Each server instance counts on its own,
 * so this slows down abuse but is not a hard global limit.
 */
export function createRateLimiter({ limit, windowMs, now = Date.now }) {
  const hits = new Map();
  return function check(key) {
    const time = now();
    if (hits.size > 5_000) hits.clear();
    const recent = (hits.get(key) || []).filter((t) => time - t < windowMs);
    if (recent.length >= limit) throw new HttpError(429, 'Too many requests. Try again in a minute.');
    recent.push(time);
    hits.set(key, recent);
  };
}

export function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  return forwarded.split(',')[0].trim() || 'unknown';
}

/** Runs a handler and turns errors into JSON without leaking internal details. */
export async function respond(run) {
  try {
    return Response.json(await run());
  } catch (error) {
    if (error instanceof HttpError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error('API function failed:', error?.message);
    return Response.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
