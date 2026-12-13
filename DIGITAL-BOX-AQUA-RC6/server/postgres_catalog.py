"""Private PostgreSQL catalog adapter; no payment or public access."""
import json, os, re
from pathlib import Path
import psycopg
from psycopg.types.json import Jsonb

ROOT = Path(__file__).resolve().parents[1]

def connect():
    dsn = os.environ.get("DIGITAL_BOX_DATABASE_URL")
    if not dsn:
        raise RuntimeError("Dedicated DIGITAL_BOX_DATABASE_URL is required")
    expected = os.environ.get("DIGITAL_BOX_DATABASE_NAME")
    if not expected:
        raise RuntimeError("Explicit expected dedicated database name is required")
    conn = psycopg.connect(dsn, connect_timeout=5)
    try:
        actual = conn.execute("SELECT current_database()").fetchone()[0]
        if actual != expected:
            raise RuntimeError("Database name mismatch; refusing access")
        if conn.execute("SELECT to_regclass('digital_box.products')").fetchone()[0] is None:
            raise RuntimeError("Digital Box schema missing")
        return conn
    except BaseException:
        conn.close()
        raise

def load_catalog(path=ROOT / "public" / "catalog.json"):
    products = json.loads(Path(path).read_text(encoding="utf-8"))
    if not isinstance(products, list) or not products:
        raise ValueError("Invalid catalog")
    seen = set()
    for p in products:
        slug = p.get("slug")
        price = p.get("price_cents")
        if not isinstance(slug,str) or not re.fullmatch(r"[a-z0-9][a-z0-9-]*",slug) or slug in seen:
            raise ValueError("Invalid or duplicate slug")
        if type(price) is not int or not 0 < price <= 2147483647 or p.get("currency") != "USD":
            raise ValueError("Invalid price or currency")
        seen.add(slug)
    return products

def seed_catalog(products):
    # Insert only: never overwrite existing administrative changes.
    with connect() as conn:
        with conn.cursor() as cur:
            cur.executemany(
                """INSERT INTO digital_box.products
                   (slug, price_cents, currency, metadata, private_object_key)
                   VALUES (%s,%s,%s,%s,%s) ON CONFLICT (slug) DO NOTHING""",
                [(p["slug"],p["price_cents"],p["currency"],Jsonb(p),
                  p["slug"]+"/product.zip") for p in products])
            return cur.rowcount

def get_catalog():
    with connect() as conn:
        rows = conn.execute("""SELECT slug,price_cents,currency,metadata,active
                               FROM digital_box.products ORDER BY slug""").fetchall()
        return [{**meta,"slug":slug,"price_cents":price,"currency":currency,
                 "active":active} for slug,price,currency,meta,active in rows]

def update_draft_price(slug, price_cents):
    if not isinstance(slug,str) or not re.fullmatch(r"[a-z0-9][a-z0-9-]*",slug):
        raise ValueError("Invalid slug")
    if type(price_cents) is not int or not 0 < price_cents <= 2147483647:
        raise ValueError("Invalid price")
    with connect() as conn:
        row = conn.execute("""UPDATE digital_box.products
                               SET price_cents=%s
                               WHERE slug=%s AND active=false RETURNING slug""",
                           (price_cents,slug)).fetchone()
        if row is None:
            raise LookupError("Inactive product not found")
        conn.execute("""INSERT INTO digital_box.audit_events(actor,action,subject)
                        VALUES (%s,%s,%s)""",("private-catalog-maintenance","draft-price-updated",slug))

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Private catalog maintenance; no sales")
    parser.add_argument("command", choices=("seed","check"))
    args = parser.parse_args()
    if args.command == "seed":
        print("Inserted:", seed_catalog(load_catalog()))
    print("Stored catalog products:", len(get_catalog()))
