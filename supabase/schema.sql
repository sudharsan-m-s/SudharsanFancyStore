CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE user_role AS ENUM ('admin', 'staff', 'customer');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
CREATE TYPE fulfillment_type AS ENUM ('delivery', 'store_pickup');
CREATE TYPE payment_method AS ENUM ('cod', 'upi', 'card', 'cash', 'online_gateway');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  default_address JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'customer'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sku TEXT NOT NULL UNIQUE,
  barcode TEXT UNIQUE,
  mrp NUMERIC(12,2) NOT NULL CHECK (mrp >= 0),
  selling_price NUMERIC(12,2) NOT NULL CHECK (selling_price >= 0),
  cost_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
  gst_rate NUMERIC(5,2) NOT NULL DEFAULT 12.00 CHECK (gst_rate >= 0),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold INT NOT NULL DEFAULT 5,
  images TEXT[] NOT NULL DEFAULT '{}',
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_special_offer BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  barcode TEXT UNIQUE,
  price_override NUMERIC(12,2),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_name_trgm ON public.products USING gin (name gin_trgm_ops);
CREATE INDEX idx_products_category ON public.products(category_id) WHERE is_active = TRUE;
CREATE INDEX idx_products_price ON public.products(selling_price) WHERE is_active = TRUE;
CREATE INDEX idx_products_barcode ON public.products(barcode);
CREATE INDEX idx_products_sku ON public.products(sku);
CREATE INDEX idx_products_flags ON public.products(is_featured, is_new_arrival, is_best_seller, is_special_offer);

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  shipping_address JSONB NOT NULL DEFAULT '{}'::jsonb,
  fulfillment_type fulfillment_type NOT NULL DEFAULT 'delivery',
  payment_method payment_method NOT NULL DEFAULT 'cod',
  payment_status payment_status NOT NULL DEFAULT 'pending',
  payment_reference TEXT,
  order_status order_status NOT NULL DEFAULT 'pending',
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  delivery_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  variant_id UUID REFERENCES public.product_variants(id),
  product_name TEXT NOT NULL,
  variant_name TEXT,
  sku TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL,
  cost_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  gst_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  line_total NUMERIC(12,2) NOT NULL
);

CREATE TABLE public.pos_bills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_number TEXT NOT NULL UNIQUE,
  staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT DEFAULT 'Walk-in Customer',
  customer_phone TEXT,
  payment_method payment_method NOT NULL DEFAULT 'cash',
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  cgst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_gst NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.pos_bill_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES public.pos_bills(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  variant_id UUID REFERENCES public.product_variants(id),
  product_name TEXT NOT NULL,
  sku TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL,
  cost_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  gst_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  line_total NUMERIC(12,2) NOT NULL
);

CREATE TABLE public.suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  contact_person TEXT,
  phone TEXT NOT NULL,
  gstin TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.supplier_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id UUID NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  invoice_number TEXT,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_method payment_method NOT NULL DEFAULT 'upi',
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  recorded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_method payment_method NOT NULL DEFAULT 'cash',
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  recorded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_staff_or_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'staff')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.create_online_order(
  p_user_id UUID, p_customer_name TEXT, p_customer_phone TEXT, p_customer_email TEXT,
  p_shipping_address JSONB, p_fulfillment_type fulfillment_type, p_payment_method payment_method,
  p_delivery_fee NUMERIC, p_notes TEXT, p_items JSONB
)
RETURNS JSONB AS $$
DECLARE
  v_order_id UUID; v_order_number TEXT; v_item JSONB; v_prod RECORD; v_var RECORD;
  v_qty INT; v_unit_price NUMERIC(12,2); v_line_total NUMERIC(12,2); v_line_gst NUMERIC(12,2);
  v_subtotal NUMERIC(12,2) := 0; v_total_gst NUMERIC(12,2) := 0; v_grand_total NUMERIC(12,2) := 0;
BEGIN
  IF jsonb_array_length(p_items) = 0 THEN RAISE EXCEPTION 'Cart cannot be empty'; END IF;
  v_order_number := 'SFS-' || to_char(NOW(), 'YYMMDD') || '-' || upper(substr(md5(random()::text), 1, 5));

  INSERT INTO public.orders (
    order_number, user_id, customer_name, customer_phone, customer_email,
    shipping_address, fulfillment_type, payment_method, delivery_fee, notes
  ) VALUES (
    v_order_number, p_user_id, p_customer_name, p_customer_phone, p_customer_email,
    p_shipping_address, p_fulfillment_type, p_payment_method, p_delivery_fee, p_notes
  ) RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := (v_item->>'quantity')::INT;
    IF v_qty <= 0 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;

    SELECT * INTO v_prod FROM public.products WHERE id = (v_item->>'product_id')::UUID AND is_active = TRUE FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Product not found'; END IF;

    IF v_item->>'variant_id' IS NOT NULL AND v_item->>'variant_id' <> '' THEN
      SELECT * INTO v_var FROM public.product_variants WHERE id = (v_item->>'variant_id')::UUID AND product_id = v_prod.id FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'Variant not found for %', v_prod.name; END IF;
      IF v_var.stock_quantity < v_qty THEN RAISE EXCEPTION 'Insufficient stock for % (%)', v_prod.name, v_var.variant_name; END IF;
      UPDATE public.product_variants SET stock_quantity = stock_quantity - v_qty WHERE id = v_var.id;
      UPDATE public.products SET stock_quantity = GREATEST(0, stock_quantity - v_qty), updated_at = NOW() WHERE id = v_prod.id;
      v_unit_price := COALESCE(v_var.price_override, v_prod.selling_price);
    ELSE
      IF v_prod.stock_quantity < v_qty THEN RAISE EXCEPTION 'Insufficient stock for %. Available: %', v_prod.name, v_prod.stock_quantity; END IF;
      UPDATE public.products SET stock_quantity = stock_quantity - v_qty, updated_at = NOW() WHERE id = v_prod.id;
      v_unit_price := v_prod.selling_price;
    END IF;

    v_line_total := v_unit_price * v_qty;
    v_line_gst := ROUND(v_line_total - (v_line_total / (1 + (v_prod.gst_rate / 100.0))), 2);
    v_subtotal := v_subtotal + (v_line_total - v_line_gst);
    v_total_gst := v_total_gst + v_line_gst;

    INSERT INTO public.order_items (
      order_id, product_id, variant_id, product_name, variant_name, sku, quantity, unit_price, cost_price, gst_rate, gst_amount, line_total
    ) VALUES (
      v_order_id, v_prod.id,
      CASE WHEN v_item->>'variant_id' IS NOT NULL AND v_item->>'variant_id' <> '' THEN (v_item->>'variant_id')::UUID ELSE NULL END,
      v_prod.name,
      CASE WHEN v_item->>'variant_id' IS NOT NULL AND v_item->>'variant_id' <> '' THEN v_var.variant_name ELSE NULL END,
      COALESCE(v_var.sku, v_prod.sku), v_qty, v_unit_price, v_prod.cost_price, v_prod.gst_rate, v_line_gst, v_line_total
    );
  END LOOP;

  v_grand_total := v_subtotal + v_total_gst + p_delivery_fee;
  UPDATE public.orders SET subtotal = v_subtotal, gst_amount = v_total_gst, total_amount = v_grand_total WHERE id = v_order_id;
  RETURN jsonb_build_object('order_id', v_order_id, 'order_number', v_order_number, 'total_amount', v_grand_total);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.create_pos_bill(
  p_staff_id UUID, p_customer_name TEXT, p_customer_phone TEXT,
  p_payment_method payment_method, p_discount_amount NUMERIC, p_items JSONB
)
RETURNS JSONB AS $$
DECLARE
  v_bill_id UUID; v_bill_number TEXT; v_item JSONB; v_prod RECORD; v_var RECORD;
  v_qty INT; v_unit_price NUMERIC(12,2); v_line_total NUMERIC(12,2); v_line_gst NUMERIC(12,2);
  v_gross_total NUMERIC(12,2) := 0; v_total_gst NUMERIC(12,2) := 0; v_net_payable NUMERIC(12,2) := 0;
BEGIN
  IF jsonb_array_length(p_items) = 0 THEN RAISE EXCEPTION 'Bill cannot be empty'; END IF;
  v_bill_number := 'INV-' || to_char(NOW(), 'YYMMDD') || '-' || upper(substr(md5(random()::text), 1, 5));

  INSERT INTO public.pos_bills (bill_number, staff_id, customer_name, customer_phone, payment_method, discount_amount)
  VALUES (v_bill_number, p_staff_id, COALESCE(NULLIF(p_customer_name, ''), 'Walk-in Customer'), p_customer_phone, p_payment_method, GREATEST(0, p_discount_amount))
  RETURNING id INTO v_bill_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := (v_item->>'quantity')::INT;
    SELECT * INTO v_prod FROM public.products WHERE id = (v_item->>'product_id')::UUID FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Product not found'; END IF;

    IF v_item->>'variant_id' IS NOT NULL AND v_item->>'variant_id' <> '' THEN
      SELECT * INTO v_var FROM public.product_variants WHERE id = (v_item->>'variant_id')::UUID FOR UPDATE;
      IF v_var.stock_quantity < v_qty THEN RAISE EXCEPTION 'Insufficient stock for %', v_prod.name; END IF;
      UPDATE public.product_variants SET stock_quantity = stock_quantity - v_qty WHERE id = v_var.id;
      UPDATE public.products SET stock_quantity = GREATEST(0, stock_quantity - v_qty), updated_at = NOW() WHERE id = v_prod.id;
      v_unit_price := COALESCE(v_var.price_override, v_prod.selling_price);
    ELSE
      IF v_prod.stock_quantity < v_qty THEN RAISE EXCEPTION 'Insufficient stock for %', v_prod.name; END IF;
      UPDATE public.products SET stock_quantity = stock_quantity - v_qty, updated_at = NOW() WHERE id = v_prod.id;
      v_unit_price := v_prod.selling_price;
    END IF;

    v_line_total := v_unit_price * v_qty;
    v_line_gst := ROUND(v_line_total - (v_line_total / (1 + (v_prod.gst_rate / 100.0))), 2);
    v_gross_total := v_gross_total + v_line_total;
    v_total_gst := v_total_gst + v_line_gst;

    INSERT INTO public.pos_bill_items (bill_id, product_id, variant_id, product_name, sku, quantity, unit_price, cost_price, gst_rate, gst_amount, line_total)
    VALUES (
      v_bill_id, v_prod.id,
      CASE WHEN v_item->>'variant_id' IS NOT NULL AND v_item->>'variant_id' <> '' THEN (v_item->>'variant_id')::UUID ELSE NULL END,
      v_prod.name, COALESCE(v_var.sku, v_prod.sku), v_qty, v_unit_price, v_prod.cost_price, v_prod.gst_rate, v_line_gst, v_line_total
    );
  END LOOP;

  v_net_payable := GREATEST(0, v_gross_total - GREATEST(0, p_discount_amount));
  UPDATE public.pos_bills SET
    subtotal = ROUND(v_gross_total - v_total_gst, 2),
    cgst_amount = ROUND(v_total_gst / 2.0, 2),
    sgst_amount = ROUND(v_total_gst - ROUND(v_total_gst / 2.0, 2), 2),
    total_gst = v_total_gst,
    total_amount = v_net_payable
  WHERE id = v_bill_id;

  RETURN jsonb_build_object('bill_id', v_bill_id, 'bill_number', v_bill_number, 'total_amount', v_net_payable, 'total_gst', v_total_gst);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.cancel_order_and_restock(p_order_id UUID)
RETURNS VOID AS $$
DECLARE v_order RECORD; v_item RECORD;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  IF v_order.order_status = 'cancelled' THEN RETURN; END IF;
  FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id LOOP
    IF v_item.variant_id IS NOT NULL THEN
      UPDATE public.product_variants SET stock_quantity = stock_quantity + v_item.quantity WHERE id = v_item.variant_id;
    END IF;
    UPDATE public.products SET stock_quantity = stock_quantity + v_item.quantity, updated_at = NOW() WHERE id = v_item.product_id;
  END LOOP;
  UPDATE public.orders SET order_status = 'cancelled', updated_at = NOW() WHERE id = p_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_bill_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (is_active = TRUE OR public.is_staff_or_admin());
CREATE POLICY "Staff write categories" ON public.categories FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (is_active = TRUE OR public.is_staff_or_admin());
CREATE POLICY "Staff write products" ON public.products FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Public read variants" ON public.product_variants FOR SELECT USING (TRUE);
CREATE POLICY "Staff write variants" ON public.product_variants FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT USING (id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE USING (id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "Read own or staff orders" ON public.orders FOR SELECT USING (user_id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "Staff manage orders" ON public.orders FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Read own or staff items" ON public.order_items FOR SELECT USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_staff_or_admin())));
CREATE POLICY "Staff POS bills" ON public.pos_bills FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Staff POS items" ON public.pos_bill_items FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Staff suppliers" ON public.suppliers FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Staff supplier payments" ON public.supplier_payments FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "Staff expenses" ON public.expenses FOR ALL USING (public.is_staff_or_admin());

INSERT INTO public.categories (name, slug, description, display_order) VALUES
  ('Fancy Accessories', 'fancy-accessories', 'Bangles, bridal hairpins, statement earrings, clutches & festive adornments', 1),
  ('Cosmetics & Beauty', 'cosmetics-beauty', 'Premium skincare, fragrances, lipsticks, kajal & grooming essentials', 2),
  ('Antiques & Decor', 'antiques-decor', 'Brass diyas, vintage sculptures, wall hangings & traditional home accents', 3),
  ('Stationery & School', 'stationery-school', 'Art supplies, luxury pens, notebooks, geometry sets & office organizers', 4),
  ('Gifts & Curios', 'gifts-curios', 'Curated hampers, festival gift boxes, keychains & keepsakes', 5);