-- Safe migration: allow authenticated customers to insert/read/update their own row in `customers`
-- and automatically create a `customers` row when a new user registers in `auth.users`.
-- Does not alter existing tables or break Admin Dashboard access.

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'customers' AND policyname = 'Customers can view own record'
  ) THEN
    CREATE POLICY "Customers can view own record"
      ON public.customers FOR SELECT
      TO authenticated
      USING (auth_user_id = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'customers' AND policyname = 'Customers can insert own record'
  ) THEN
    CREATE POLICY "Customers can insert own record"
      ON public.customers FOR INSERT
      TO authenticated
      WITH CHECK (auth_user_id = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'customers' AND policyname = 'Customers can update own record'
  ) THEN
    CREATE POLICY "Customers can update own record"
      ON public.customers FOR UPDATE
      TO authenticated
      USING (auth_user_id = auth.uid())
      WITH CHECK (auth_user_id = auth.uid());
  END IF;
END $$;

-- Trigger function to automatically create/link a `customers` row upon auth.users signup
-- Safe against missing unique constraints on `email` and never blocks auth.users signup.
CREATE OR REPLACE FUNCTION public.handle_new_customer_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_first_name TEXT;
  v_last_name TEXT;
  v_existing_id UUID;
BEGIN
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'Customer');
  v_first_name := COALESCE(NULLIF(split_part(trim(v_full_name), ' ', 1), ''), 'Customer');
  v_last_name := COALESCE(NULLIF(trim(substring(trim(v_full_name) FROM length(v_first_name) + 1)), ''), '');

  SELECT id INTO v_existing_id
  FROM public.customers
  WHERE auth_user_id = NEW.id OR email = NEW.email
  LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    UPDATE public.customers
    SET auth_user_id = COALESCE(auth_user_id, NEW.id)
    WHERE id = v_existing_id;
  ELSE
    INSERT INTO public.customers (customer_code, auth_user_id, first_name, last_name, email, phone)
    VALUES (
      'CUST-' || upper(substr(replace(NEW.id::text, '-', ''), 1, 8)),
      NEW.id,
      v_first_name,
      v_last_name,
      NEW.email,
      NULLIF(NEW.raw_user_meta_data->>'phone', '')
    );
  END IF;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'handle_new_customer_signup warning: %', SQLERRM;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_customer ON auth.users;
CREATE TRIGGER on_auth_user_created_customer
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_customer_signup();
