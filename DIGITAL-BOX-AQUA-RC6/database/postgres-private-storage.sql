-- Private binary storage for the dedicated Digital Box PostgreSQL database.
BEGIN;
CREATE TABLE digital_box.private_packages (
 slug text PRIMARY KEY REFERENCES digital_box.products(slug),
 sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
 payload bytea NOT NULL CHECK (octet_length(payload) BETWEEN 1 AND 10485760),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE digital_box.private_packages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON digital_box.private_packages FROM PUBLIC;
COMMIT;
