import hashlib, secrets, sys, unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from postgres_catalog import connect, ROOT
from postgres_storage import import_packages, consume_download

class StorageTest(unittest.TestCase):
    def test_private_import_and_download(self):
        self.assertEqual(import_packages(),12)
        self.assertEqual(import_packages(),12)
        token=secrets.token_urlsafe(32)
        digest=hashlib.sha256(token.encode()).hexdigest()
        with connect() as c:
            self.assertEqual(c.execute("SELECT count(*) FROM digital_box.private_packages").fetchone()[0],12)
            self.assertTrue(c.execute("SELECT rowsecurity FROM pg_tables WHERE schemaname='digital_box' AND tablename='private_packages'").fetchone()[0])
            uid=c.execute("INSERT INTO digital_box.customers(auth_subject) VALUES ('storage-test-owner') RETURNING id").fetchone()[0]
            oid=c.execute("INSERT INTO digital_box.orders(customer_id,subtotal_cents) VALUES (%s,699) RETURNING id",(uid,)).fetchone()[0]
            c.execute("INSERT INTO digital_box.order_lines VALUES (%s,'ai',699)",(oid,))
            c.execute("INSERT INTO digital_box.download_grants VALUES (%s,%s,'ai',now()+interval '1 hour',1)",(digest,oid))
        self.assertIsNone(consume_download("storage-test-owner",token))
        with connect() as c:
            c.execute("UPDATE digital_box.orders SET status='paid' WHERE id=%s",(oid,))
        self.assertIsNone(consume_download("different-user",token))
        self.assertIsNone(consume_download(None,token))
        with ThreadPoolExecutor(max_workers=4) as pool:
            results=list(pool.map(lambda _:consume_download("storage-test-owner",token),range(4)))
        valid=[x for x in results if x is not None]
        self.assertEqual(len(valid),1)
        self.assertEqual(valid[0],("ai",(ROOT/"digital-products"/"ai"/"product.zip").read_bytes()))
        self.assertIsNone(consume_download("storage-test-owner",token))
        with connect() as c:
            c.execute("UPDATE digital_box.download_grants SET remaining=1,expires_at=now()-interval '1 second' WHERE token_hash=%s",(digest,))
        self.assertIsNone(consume_download("storage-test-owner",token))
        with connect() as c:
            c.execute("UPDATE digital_box.download_grants SET expires_at=now()+interval '1 hour' WHERE token_hash=%s",(digest,))
            c.execute("UPDATE digital_box.orders SET status='revoked' WHERE id=%s",(oid,))
        self.assertIsNone(consume_download("storage-test-owner",token))
if __name__=="__main__": unittest.main(verbosity=2)
