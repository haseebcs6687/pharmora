-- Tables for the Pharmora database.
-- Run order in the Supabase SQL editor: schema.sql, policies.sql, seed.sql.
-- Never put data in these tables before policies.sql has run.

-- Table for pharmacies
CREATE TABLE pharmacies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  lat float8 NOT NULL,
  lng float8 NOT NULL,
  phone text NOT NULL,
  hours text NOT NULL,
  is_24h boolean DEFAULT false,
  rating float8 DEFAULT 4.0
);

-- Table for medicines
CREATE TABLE medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  generic_name text NOT NULL,
  category text NOT NULL,
  strength text DEFAULT '500mg',
  form text DEFAULT 'Tablet',
  symptoms text[] DEFAULT '{}'::text[]
);

-- Table for custom user roles mapping linked with Supabase Auth
CREATE TABLE users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('patient', 'pharmacist'))
);

-- Table for medicine stock at each pharmacy
CREATE TABLE stock (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacy_id uuid REFERENCES pharmacies(id) ON DELETE CASCADE,
  medicine_id uuid REFERENCES medicines(id) ON DELETE CASCADE,
  price numeric NOT NULL,
  quantity int NOT NULL,
  expiry_date date NOT NULL,
  batch_number text NOT NULL,
  low_stock_threshold int DEFAULT 10,
  sold int DEFAULT 0,
  UNIQUE(pharmacy_id, medicine_id)
);

-- Table for user reservations
CREATE TABLE reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_name text NOT NULL,
  user_phone text NOT NULL,
  pharmacy_id uuid REFERENCES pharmacies(id) ON DELETE CASCADE,
  medicine_id uuid REFERENCES medicines(id) ON DELETE CASCADE,
  quantity int NOT NULL,
  total_price numeric NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected')),
  created_at timestamptz DEFAULT now()
);
