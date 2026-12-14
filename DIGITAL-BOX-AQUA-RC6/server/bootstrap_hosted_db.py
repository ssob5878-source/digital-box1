"""Initialize only the explicitly dedicated hosted test database.
Run manually, or from a trusted service startup before starting the preview.
No sales or orders are enabled.
"""
import os
import psycopg
from postgres_catalog import ROOT, seed_catalog, load_catalog
from postgres_storage import import_packages
def main():
    dsn=os.environ["DIGITAL_BOX_DATABASE_URL"]
    expected=os.environ["DIGITAL_BOX_DATABASE_NAME"]
    if expected!="digital_box_test_db": raise RuntimeError("Only dedicated Render test database allowed")
    with psycopg.connect(dsn,connect_timeout=10,autocommit=True) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!=expected: raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_lock(40261741)")
        try:
            if c.execute("SELECT to_regnamespace('digital_box')").fetchone()[0] is None:
                c.execute((ROOT/"database/postgres-foundation.sql").read_text(),prepare=False)
            if c.execute("SELECT to_regclass('digital_box.private_packages')").fetchone()[0] is None:
                c.execute((ROOT/"database/postgres-private-storage.sql").read_text(),prepare=False)
            seed_catalog(load_catalog())
            count=import_packages()
        finally: c.execute("SELECT pg_advisory_unlock(40261741)")
    print("Dedicated hosted database: verified",count,"private packages; sales disabled",flush=True)
if __name__=="__main__": main()
