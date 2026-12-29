import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, beforeEach, afterEach, describe, expect, it } from 'vitest';

// Runs the real SQL files on PGlite (Postgres compiled to WebAssembly).
// SETUP copies the parts of Supabase that the files depend on, including the
// wide default access that Supabase gives to its browser roles.
const SETUP = `
  CREATE ROLE anon NOLOGIN;
  CREATE ROLE authenticated NOLOGIN;
  CREATE SCHEMA auth;
  CREATE TABLE auth.users (id uuid PRIMARY KEY, email text);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE
    AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  GRANT USAGE ON SCHEMA public, auth TO anon, authenticated;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO anon, authenticated;
`;

const file = (name) => readFileSync(new URL(`../supabase/${name}`, import.meta.url), 'utf8');

const PATIENT = '00000000-0000-0000-0000-000000000001';
const OTHER_PATIENT = '00000000-0000-0000-0000-000000000002';
const STAFF = '00000000-0000-0000-0000-000000000003';
const MINE = 'a1111111-1111-1111-1111-111111111111';
const THEIRS = 'a2222222-2222-2222-2222-222222222222';
const PANADOL = 'b0202020-2020-2020-2020-202020202020';

let db;

async function as(role, userId = '') {
  await db.exec(`RESET ROLE; SELECT set_config('request.jwt.claim.sub', '${userId}', true); SET LOCAL ROLE ${role};`);
}
const rows = async (sql, params) => (await db.query(sql, params)).rows;
const reserve = (pharmacy = MINE, quantity = 2, phone = '0300-1234567') =>
  rows('SELECT * FROM create_reservation($1, $2, $3, $4, $5)', [pharmacy, PANADOL, quantity, 'Test Patient', phone]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SETUP);
  await db.exec(file('schema.sql'));
  await db.exec(file('policies.sql'));
  await db.exec(file('policies.sql')); // Must be safe to run twice.
  await db.exec(file('seed.sql'));
  await db.exec(`
    UPDATE stock SET expiry_date = current_date + 365;
    INSERT INTO auth.users VALUES
      ('${PATIENT}', 'patient@example.com'),
      ('${OTHER_PATIENT}', 'other@example.com'),
      ('${STAFF}', 'staff@example.com');
    SELECT grant_pharmacy_access('Staff@Example.com', '${MINE}');
  `);
});
beforeEach(() => db.exec('BEGIN'));
afterEach(() => db.exec('ROLLBACK; RESET ROLE;'));

describe('visitor', () => {
  it('reads the catalogue', async () => {
    await as('anon');
    expect(await rows('SELECT id FROM pharmacies')).toHaveLength(5);
    expect(await rows('SELECT id FROM medicines')).toHaveLength(15);
    expect(await rows('SELECT id FROM stock')).toHaveLength(22);
  });

  it.each(['reservations', 'users', 'pharmacy_staff'])('cannot read %s', async (table) => {
    await as('anon');
    await expect(rows(`SELECT * FROM ${table}`)).rejects.toThrow(/permission denied/);
  });

  it('cannot change stock', async () => {
    await as('anon');
    await expect(rows('UPDATE stock SET price = 1')).rejects.toThrow(/permission denied/);
  });

  it('cannot reserve', async () => {
    await as('anon');
    await expect(reserve()).rejects.toThrow(/permission denied/);
  });
});

describe('accounts', () => {
  it('starts every new account as a patient', async () => {
    await as('authenticated', PATIENT);
    expect(await rows('SELECT email, role FROM users')).toEqual([
      { email: 'patient@example.com', role: 'patient' },
    ]);
  });

  it.each([
    ['change their role', `UPDATE users SET role = 'pharmacist'`],
    ['add a profile', `INSERT INTO users VALUES ('${PATIENT}', 'x', 'pharmacist')`],
    ['link themselves to a pharmacy', `INSERT INTO pharmacy_staff VALUES ('${PATIENT}', '${MINE}')`],
    ['call the staff grant', `SELECT grant_pharmacy_access('patient@example.com', '${MINE}')`],
  ])('does not let a patient %s', async (_, sql) => {
    await as('authenticated', PATIENT);
    await expect(rows(sql)).rejects.toThrow(/permission denied/);
  });
});

describe('reservations', () => {
  it('takes the price from the stock table and starts as pending', async () => {
    await as('authenticated', PATIENT);
    const [made] = await reserve(MINE, 2);
    expect(made).toMatchObject({ user_id: PATIENT, quantity: 2, status: 'pending' });
    expect(Number(made.total_price)).toBe(100); // 2 x PKR 50 in seed.sql
  });

  it('cannot be inserted directly with a made-up price', async () => {
    await as('authenticated', PATIENT);
    await expect(rows(`INSERT INTO reservations (user_name, user_phone, pharmacy_id, medicine_id, quantity, total_price)
      VALUES ('x', '0', '${MINE}', '${PANADOL}', 1, 0)`)).rejects.toThrow(/permission denied/);
  });

  it.each([
    ['more than the stock', 9999, '0300-1234567', /quantity/],
    ['zero units', 0, '0300-1234567', /quantity/],
    ['a bad phone number', 1, 'hello', /phone/],
  ])('refuses %s', async (_, quantity, phone, message) => {
    await as('authenticated', PATIENT);
    await expect(reserve(MINE, quantity, phone)).rejects.toThrow(message);
  });

  it('refuses expired stock', async () => {
    await db.exec('UPDATE stock SET expiry_date = current_date');
    await as('authenticated', PATIENT);
    await expect(reserve()).rejects.toThrow(/not available/);
  });

  it('allows five pending reservations and refuses the sixth', async () => {
    await as('authenticated', PATIENT);
    for (let i = 0; i < 5; i += 1) await reserve(MINE, 1);
    await expect(reserve(MINE, 1)).rejects.toThrow(/5 pending/);
  });

  it('are visible to their owner and that pharmacy only', async () => {
    await as('authenticated', PATIENT);
    await reserve(MINE);
    await reserve(THEIRS);
    expect(await rows('SELECT id FROM reservations')).toHaveLength(2);
    await as('authenticated', OTHER_PATIENT);
    expect(await rows('SELECT id FROM reservations')).toHaveLength(0);
    await as('authenticated', STAFF);
    expect(await rows('SELECT pharmacy_id FROM reservations')).toEqual([{ pharmacy_id: MINE }]);
  });

  it('can be answered by that pharmacy only, and only the status can change', async () => {
    await as('authenticated', PATIENT);
    await reserve(MINE);
    await reserve(THEIRS);
    expect(await rows(`UPDATE reservations SET status = 'confirmed' RETURNING id`)).toHaveLength(0);
    await as('authenticated', STAFF);
    expect(await rows(`UPDATE reservations SET status = 'confirmed' RETURNING pharmacy_id`)).toEqual([
      { pharmacy_id: MINE },
    ]);
    await expect(rows('UPDATE reservations SET total_price = 0')).rejects.toThrow(/permission denied/);
  });
});

describe('stock', () => {
  const setPrice = `UPDATE stock SET price = 1 RETURNING pharmacy_id`;

  it('cannot be changed by a patient', async () => {
    await as('authenticated', PATIENT);
    expect(await rows(setPrice)).toHaveLength(0);
    expect(await rows('DELETE FROM stock RETURNING id')).toHaveLength(0);
  });

  it('can be changed by staff in their own pharmacy only', async () => {
    await as('authenticated', STAFF);
    const changed = await rows(setPrice);
    expect(changed).toHaveLength(5);
    expect(new Set(changed.map((row) => row.pharmacy_id))).toEqual(new Set([MINE]));
  });

  it.each([
    ['added to another pharmacy', `INSERT INTO stock (pharmacy_id, medicine_id, price, quantity, expiry_date, batch_number)
      VALUES ('${THEIRS}', 'b0303030-3030-3030-3030-303030303030', 1, 1, '2030-01-01', 'X')`],
    ['moved to another pharmacy', `UPDATE stock SET pharmacy_id = '${THEIRS}' WHERE medicine_id = 'b0909090-9090-9090-9090-909090909090'`],
  ])('cannot be %s', async (_, sql) => {
    await as('authenticated', STAFF);
    await expect(rows(sql)).rejects.toThrow(/row-level security/);
  });

  it('rejects negative quantities', async () => {
    await as('authenticated', STAFF);
    await expect(rows('UPDATE stock SET quantity = -1')).rejects.toThrow(/stock_values_check/);
  });
});
