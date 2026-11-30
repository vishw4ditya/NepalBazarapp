-- Safe migration: allow authenticated customers to manage their own addresses,
-- place/view their own orders, read/update their own notifications, submit reviews, and request returns.
-- Strictly scoped to the authenticated user's own `customers` record (`auth_user_id = auth.uid()`).
-- Does not alter existing tables or break Admin Dashboard policies.

-- 1. customer_addresses
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'customer_addresses' AND policyname = 'Customers can view own addresses'
  ) THEN
    CREATE POLICY "Customers can view own addresses"
      ON public.customer_addresses FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = customer_addresses.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'customer_addresses' AND policyname = 'Customers can insert own addresses'
  ) THEN
    CREATE POLICY "Customers can insert own addresses"
      ON public.customer_addresses FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = customer_addresses.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'customer_addresses' AND policyname = 'Customers can update own addresses'
  ) THEN
    CREATE POLICY "Customers can update own addresses"
      ON public.customer_addresses FOR UPDATE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = customer_addresses.customer_id AND c.auth_user_id = auth.uid()
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = customer_addresses.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'customer_addresses' AND policyname = 'Customers can delete own addresses'
  ) THEN
    CREATE POLICY "Customers can delete own addresses"
      ON public.customer_addresses FOR DELETE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = customer_addresses.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;
END $$;

-- 2. orders, order_items, order_status_history
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'orders' AND policyname = 'Customers can view own orders'
  ) THEN
    CREATE POLICY "Customers can view own orders"
      ON public.orders FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = orders.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'orders' AND policyname = 'Customers can create own orders'
  ) THEN
    CREATE POLICY "Customers can create own orders"
      ON public.orders FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = orders.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'orders' AND policyname = 'Customers can cancel own pending orders'
  ) THEN
    CREATE POLICY "Customers can cancel own pending orders"
      ON public.orders FOR UPDATE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = orders.customer_id AND c.auth_user_id = auth.uid()
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = orders.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'order_items' AND policyname = 'Customers can view own order items'
  ) THEN
    CREATE POLICY "Customers can view own order items"
      ON public.order_items FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.orders o
          JOIN public.customers c ON c.id = o.customer_id
          WHERE o.id = order_items.order_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'order_items' AND policyname = 'Customers can insert own order items'
  ) THEN
    CREATE POLICY "Customers can insert own order items"
      ON public.order_items FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.orders o
          JOIN public.customers c ON c.id = o.customer_id
          WHERE o.id = order_items.order_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'order_status_history' AND policyname = 'Customers can view own order history'
  ) THEN
    CREATE POLICY "Customers can view own order history"
      ON public.order_status_history FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.orders o
          JOIN public.customers c ON c.id = o.customer_id
          WHERE o.id = order_status_history.order_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'order_status_history' AND policyname = 'Customers can insert own order history'
  ) THEN
    CREATE POLICY "Customers can insert own order history"
      ON public.order_status_history FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.orders o
          JOIN public.customers c ON c.id = o.customer_id
          WHERE o.id = order_status_history.order_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;
END $$;

-- 3. notifications, product_reviews, returns, return_items
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_items ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'notifications' AND policyname = 'Customers can manage own notifications'
  ) THEN
    CREATE POLICY "Customers can manage own notifications"
      ON public.notifications FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = notifications.recipient_id AND c.auth_user_id = auth.uid()
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = notifications.recipient_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'product_reviews' AND policyname = 'Customers can submit own reviews'
  ) THEN
    CREATE POLICY "Customers can submit own reviews"
      ON public.product_reviews FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = product_reviews.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'returns' AND policyname = 'Customers can manage own returns'
  ) THEN
    CREATE POLICY "Customers can manage own returns"
      ON public.returns FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = returns.customer_id AND c.auth_user_id = auth.uid()
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.customers c
          WHERE c.id = returns.customer_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'return_items' AND policyname = 'Customers can manage own return items'
  ) THEN
    CREATE POLICY "Customers can manage own return items"
      ON public.return_items FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.returns r
          JOIN public.customers c ON c.id = r.customer_id
          WHERE r.id = return_items.return_id AND c.auth_user_id = auth.uid()
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.returns r
          JOIN public.customers c ON c.id = r.customer_id
          WHERE r.id = return_items.return_id AND c.auth_user_id = auth.uid()
        )
      );
  END IF;
END $$;
