-- DIGITAL BOX: isolated PostgreSQL foundation. Run only on a new dedicated database.
-- No public/client grants or payment enablement. Application integration is a separate step.
BEGIN;
CREATE SCHEMA digital_box;
REVOKE ALL ON SCHEMA digital_box FROM PUBLIC;
CREATE TABLE digital_box.customers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 auth_subject text UNIQUE NOT NULL CHECK (length(auth_subject) BETWEEN 1 AND 255),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE digital_box.products (
 slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9][a-z0-9-]*$'),
 price_cents integer NOT NULL CHECK (price_cents > 0),
 currency text NOT NULL DEFAULT 'USD' CHECK (currency = 'USD'),
 metadata jsonb NOT NULL CHECK (jsonb_typeof(metadata) = 'object'),
 private_object_key text NOT NULL,
 active boolean NOT NULL DEFAULT false
);
CREATE TABLE digital_box.orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 customer_id uuid NOT NULL REFERENCES digital_box.customers(id),
 currency text NOT NULL DEFAULT 'USD' CHECK (currency = 'USD'),
 subtotal_cents bigint NOT NULL CHECK (subtotal_cents > 0),
 discount_cents bigint NOT NULL DEFAULT 0 CHECK (discount_cents >= 0),
 total_cents bigint GENERATED ALWAYS AS (subtotal_cents-discount_cents) STORED,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','revoked','cancelled')),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (discount_cents < subtotal_cents)
);
CREATE TABLE digital_box.order_lines (
 order_id uuid NOT NULL REFERENCES digital_box.orders(id),
 slug text NOT NULL REFERENCES digital_box.products(slug),
 unit_price_cents integer NOT NULL CHECK (unit_price_cents > 0),
 PRIMARY KEY(order_id,slug)
);
CREATE TABLE digital_box.checkout_keys (
 customer_id uuid NOT NULL REFERENCES digital_box.customers(id),
 key text NOT NULL CHECK (length(key) BETWEEN 16 AND 100),
 request_hash text NOT NULL CHECK (request_hash ~ '^[0-9a-f]{64}$'),
 order_id uuid NOT NULL REFERENCES digital_box.orders(id),
 PRIMARY KEY(customer_id,key)
);
CREATE TABLE digital_box.payment_events (
 provider text NOT NULL,
 event_id text NOT NULL,
 order_id uuid NOT NULL REFERENCES digital_box.orders(id),
 amount_cents bigint NOT NULL CHECK (amount_cents > 0),
 currency text NOT NULL CHECK (currency = 'USD'),
 received_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(provider,event_id)
);
CREATE TABLE digital_box.download_grants (
 token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
 order_id uuid NOT NULL,
 slug text NOT NULL,
 expires_at timestamptz NOT NULL,
 remaining integer NOT NULL CHECK (remaining BETWEEN 0 AND 3),
 FOREIGN KEY(order_id,slug) REFERENCES digital_box.order_lines(order_id,slug)
);
CREATE TABLE digital_box.audit_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor text NOT NULL,
 action text NOT NULL,
 subject text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_customer_created ON digital_box.orders(customer_id,created_at);
CREATE INDEX grants_order_line ON digital_box.download_grants(order_id,slug);
DO $$ DECLARE t text; BEGIN
 FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='digital_box' LOOP
  EXECUTE format('ALTER TABLE digital_box.%I ENABLE ROW LEVEL SECURITY',t);
 END LOOP;
END $$;
REVOKE ALL ON ALL TABLES IN SCHEMA digital_box FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA digital_box FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA digital_box REVOKE ALL ON TABLES FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA digital_box REVOKE ALL ON SEQUENCES FROM PUBLIC;
COMMIT;
