-- Safe migration: allow anyone to read approved product reviews
-- and allow authenticated customers to read their own submitted reviews.

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'product_reviews' AND policyname = 'Anyone can view approved reviews'
  ) THEN
    CREATE POLICY "Anyone can view approved reviews"
      ON public.product_reviews FOR SELECT
      TO anon, authenticated
      USING (status = 'approved');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'product_reviews' AND policyname = 'Customers can view own reviews'
  ) THEN
    CREATE POLICY "Customers can view own reviews"
      ON public.product_reviews FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = product_reviews.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;
END $$;
