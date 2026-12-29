-- Access rules for the Pharmora database. Run after schema.sql.
-- Safe to run again, and safe to run on a database that already has data.
--
-- Who can do what:
--   visitor            reads pharmacies, medicines and stock
--   signed-in patient  also makes reservations and reads their own
--   pharmacy staff     also manages stock and reservations of their own pharmacy
--
-- Nobody can make themselves staff. The owner of the database does that:
--   SELECT grant_pharmacy_access('person@example.com', '<pharmacy id>');

BEGIN;

-- ---------------------------------------------------------------- ownership

CREATE TABLE IF NOT EXISTS public.pharmacy_staff (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pharmacy_id uuid NOT NULL REFERENCES public.pharmacies(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, pharmacy_id)
);

ALTER TABLE public.reservations
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS reservations_user_idx ON public.reservations (user_id);
CREATE INDEX IF NOT EXISTS reservations_pharmacy_idx ON public.reservations (pharmacy_id);

-- NOT VALID checks new rows without failing on rows that are already there.
ALTER TABLE public.stock DROP CONSTRAINT IF EXISTS stock_values_check;
ALTER TABLE public.stock ADD CONSTRAINT stock_values_check
  CHECK (quantity >= 0 AND price >= 0 AND low_stock_threshold >= 0 AND sold >= 0) NOT VALID;

-- SECURITY DEFINER lets the policies look up staff links without needing
-- read access to every link.
CREATE OR REPLACE FUNCTION public.is_pharmacy_staff(target uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.pharmacy_staff
    WHERE user_id = auth.uid() AND pharmacy_id = target
  );
$$;

-- ----------------------------------------------------------------- accounts

-- Every new account starts as a patient. The browser never sends a role.
CREATE OR REPLACE FUNCTION public.create_profile()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email, role)
  VALUES (NEW.id, NEW.email, 'patient')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS create_profile_after_signup ON auth.users;
CREATE TRIGGER create_profile_after_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_profile();

CREATE OR REPLACE FUNCTION public.grant_pharmacy_access(staff_email text, target uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  staff_id uuid;
BEGIN
  SELECT id INTO staff_id FROM public.users WHERE lower(email) = lower(staff_email);
  IF staff_id IS NULL THEN
    RAISE EXCEPTION 'No account with this email. The person must register first.';
  END IF;
  INSERT INTO public.pharmacy_staff (user_id, pharmacy_id)
  VALUES (staff_id, target) ON CONFLICT DO NOTHING;
  UPDATE public.users SET role = 'pharmacist' WHERE id = staff_id;
END;
$$;

-- ------------------------------------------------------------- reservations

-- The only way to make a reservation. The price, the status and the owner are
-- set here, so a changed browser request cannot fake them.
CREATE OR REPLACE FUNCTION public.create_reservation(
  p_pharmacy_id uuid, p_medicine_id uuid, p_quantity int, p_name text, p_phone text
)
RETURNS public.reservations
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  caller uuid := auth.uid();
  item public.stock;
  result public.reservations;
BEGIN
  IF caller IS NULL THEN
    RAISE EXCEPTION 'Please sign in to reserve a medicine.';
  END IF;
  IF p_name IS NULL OR length(trim(p_name)) NOT BETWEEN 2 AND 80 THEN
    RAISE EXCEPTION 'Please enter your name.';
  END IF;
  IF p_phone IS NULL OR p_phone !~ '^\+?[0-9][0-9 -]{8,16}$' THEN
    RAISE EXCEPTION 'Please enter a valid phone number.';
  END IF;

  -- One reservation at a time per user, so parallel requests cannot pass the limit.
  PERFORM pg_advisory_xact_lock(hashtextextended(caller::text, 0));
  IF (SELECT count(*) FROM public.reservations
      WHERE user_id = caller AND status = 'pending') >= 5 THEN
    RAISE EXCEPTION 'You already have 5 pending reservations.';
  END IF;

  SELECT * INTO item FROM public.stock
  WHERE pharmacy_id = p_pharmacy_id AND medicine_id = p_medicine_id;
  IF item.id IS NULL OR item.expiry_date <= current_date THEN
    RAISE EXCEPTION 'This medicine is not available at this pharmacy.';
  END IF;
  IF p_quantity IS NULL OR p_quantity < 1 OR p_quantity > item.quantity THEN
    RAISE EXCEPTION 'The requested quantity is not available.';
  END IF;

  INSERT INTO public.reservations
    (user_id, user_name, user_phone, pharmacy_id, medicine_id, quantity, total_price, status)
  VALUES
    (caller, trim(p_name), trim(p_phone), p_pharmacy_id, p_medicine_id,
     p_quantity, item.price * p_quantity, 'pending')
  RETURNING * INTO result;
  RETURN result;
END;
$$;

-- --------------------------------------------------------------- privileges

-- Supabase may give the browser roles full access to new tables. Start from
-- nothing and add back only what the app needs.
REVOKE ALL ON public.pharmacies, public.medicines, public.stock,
  public.users, public.reservations, public.pharmacy_staff FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.pharmacies, public.medicines, public.stock TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.stock TO authenticated;
GRANT SELECT ON public.users, public.reservations, public.pharmacy_staff TO authenticated;
GRANT UPDATE (status) ON public.reservations TO authenticated;

REVOKE ALL ON FUNCTION
  public.is_pharmacy_staff(uuid),
  public.create_profile(),
  public.grant_pharmacy_access(text, uuid),
  public.create_reservation(uuid, uuid, int, text, text)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION
  public.is_pharmacy_staff(uuid),
  public.create_reservation(uuid, uuid, int, text, text)
TO authenticated;

-- ------------------------------------------------------- row level security

ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacy_staff ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anyone reads pharmacies" ON public.pharmacies;
CREATE POLICY "anyone reads pharmacies" ON public.pharmacies
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anyone reads medicines" ON public.medicines;
CREATE POLICY "anyone reads medicines" ON public.medicines
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anyone reads stock" ON public.stock;
CREATE POLICY "anyone reads stock" ON public.stock
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "staff add stock" ON public.stock;
CREATE POLICY "staff add stock" ON public.stock
  FOR INSERT TO authenticated WITH CHECK (public.is_pharmacy_staff(pharmacy_id));

DROP POLICY IF EXISTS "staff change stock" ON public.stock;
CREATE POLICY "staff change stock" ON public.stock
  FOR UPDATE TO authenticated
  USING (public.is_pharmacy_staff(pharmacy_id))
  WITH CHECK (public.is_pharmacy_staff(pharmacy_id));

DROP POLICY IF EXISTS "staff delete stock" ON public.stock;
CREATE POLICY "staff delete stock" ON public.stock
  FOR DELETE TO authenticated USING (public.is_pharmacy_staff(pharmacy_id));

DROP POLICY IF EXISTS "people read their own profile" ON public.users;
CREATE POLICY "people read their own profile" ON public.users
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "staff read their own links" ON public.pharmacy_staff;
CREATE POLICY "staff read their own links" ON public.pharmacy_staff
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "patients and staff read reservations" ON public.reservations;
CREATE POLICY "patients and staff read reservations" ON public.reservations
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.is_pharmacy_staff(pharmacy_id));

DROP POLICY IF EXISTS "staff answer reservations" ON public.reservations;
CREATE POLICY "staff answer reservations" ON public.reservations
  FOR UPDATE TO authenticated
  USING (public.is_pharmacy_staff(pharmacy_id))
  WITH CHECK (public.is_pharmacy_staff(pharmacy_id));

COMMIT;
