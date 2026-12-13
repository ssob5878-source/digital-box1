\set ON_ERROR_STOP on
BEGIN;
INSERT INTO digital_box.customers(auth_subject) VALUES ('ci-only-test-subject');
INSERT INTO digital_box.products(slug,price_cents,metadata,private_object_key) VALUES ('ci-product',500,'{}','ci-only.zip');
INSERT INTO digital_box.orders(customer_id,subtotal_cents,discount_cents) SELECT id,500,50 FROM digital_box.customers WHERE auth_subject='ci-only-test-subject';
INSERT INTO digital_box.order_lines(order_id,slug,unit_price_cents) SELECT id,'ci-product',500 FROM digital_box.orders;
DO $$ BEGIN
 IF (SELECT total_cents FROM digital_box.orders LIMIT 1) <> 450 THEN RAISE EXCEPTION 'Incorrect total'; END IF;
 IF (SELECT active FROM digital_box.products WHERE slug='ci-product') THEN RAISE EXCEPTION 'Product unexpectedly active'; END IF;
 IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='digital_box' AND NOT rowsecurity) THEN RAISE EXCEPTION 'RLS not enabled'; END IF;
 BEGIN
  INSERT INTO digital_box.products(slug,price_cents,metadata,private_object_key) VALUES ('invalid',-1,'{}','x');
  RAISE EXCEPTION 'Negative price accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN
  INSERT INTO digital_box.orders(customer_id,subtotal_cents,discount_cents) SELECT id,500,501 FROM digital_box.customers;
  RAISE EXCEPTION 'Invalid discount accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
CREATE ROLE dbx_ci_untrusted NOLOGIN;
DO $$ BEGIN
 IF has_schema_privilege('dbx_ci_untrusted','digital_box','USAGE') THEN RAISE EXCEPTION 'Untrusted schema access'; END IF;
 IF has_table_privilege('dbx_ci_untrusted','digital_box.orders','SELECT') THEN RAISE EXCEPTION 'Untrusted table access'; END IF;
END $$;
GRANT USAGE ON SCHEMA digital_box TO dbx_ci_untrusted;
GRANT SELECT ON digital_box.orders TO dbx_ci_untrusted;
SET LOCAL ROLE dbx_ci_untrusted;
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM digital_box.orders) THEN RAISE EXCEPTION 'RLS leaked order'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
