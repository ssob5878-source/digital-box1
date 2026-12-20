import os, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from postgres_catalog import connect, load_catalog, seed_catalog, get_catalog, update_draft_price

class CatalogTest(unittest.TestCase):
    def test_catalog_roundtrip(self):
        products=load_catalog()
        self.assertEqual(len(products),15)
        self.assertEqual(seed_catalog(products),15)
        self.assertEqual(seed_catalog(products),0)
        stored={p["slug"]:p for p in get_catalog()}
        self.assertEqual(len(stored),15)
        for p in products:
            self.assertEqual(stored[p["slug"]]["price_cents"],p["price_cents"])
            self.assertEqual(stored[p["slug"]]["name"],p["name"])
            self.assertFalse(stored[p["slug"]]["active"])
            self.assertNotIn("private_object_key",stored[p["slug"]])
        update_draft_price("ai",1234)
        self.assertEqual(seed_catalog(products),0)
        self.assertEqual({p["slug"]:p for p in get_catalog()}["ai"]["price_cents"],1234)
        with self.assertRaises(ValueError): update_draft_price("ai",-1)
        with self.assertRaises(LookupError): update_draft_price("missing",100)
        with connect() as conn:
            self.assertEqual(conn.execute("SELECT count(*) FROM digital_box.audit_events WHERE action='draft-price-updated'").fetchone()[0],1)
        original=os.environ["DIGITAL_BOX_DATABASE_NAME"]
        try:
            os.environ["DIGITAL_BOX_DATABASE_NAME"]="wrong_database"
            with self.assertRaises(RuntimeError): get_catalog()
        finally: os.environ["DIGITAL_BOX_DATABASE_NAME"]=original

if __name__=="__main__": unittest.main(verbosity=2)
