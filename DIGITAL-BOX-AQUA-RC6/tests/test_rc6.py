import os, sys, subprocess, sqlite3, unittest, tempfile, concurrent.futures
from pathlib import Path
from test_flow import Flow, ROOT
sys.path.insert(0,str(ROOT/'scripts'))
from backup_database import backup

class RC6(Flow):
 def test_02_retry_receipts_summary_and_backup(self):
  a,b,anon=self.client(),self.client(),self.client()
  for client,email in ((a,'rc6a@example.test'),(b,'rc6b@example.test')):
   self.req(client,'/api/register',{'email':email,'password':'Example-pass-123'})
  self.assertEqual(self.req(anon,'/healthz')['release'],'RC6')
  payload={'items':['ai'],'idempotency_key':'retry_key_123456789'}
  first=self.req(a,'/api/checkout',payload,status=201);oid=first['id']
  self.assertEqual(self.req(a,'/api/checkout',payload)['id'],oid)
  self.assertEqual(len(self.req(a,'/api/orders')),1)
  self.req(a,'/api/checkout',{**payload,'items':['biz']},status=409)
  self.req(a,'/api/checkout',{**payload,'idempotency_key':'bad'},status=400)
  self.assertNotEqual(self.req(b,'/api/checkout',payload,status=201)['id'],oid)
  self.req(a,'/api/receipt/'+oid,status=404)
  self.req(anon,'/api/admin/summary',status=401)
  self.req(anon,'/api/admin/confirm',{'id':oid,'test_verified':True},admin=True)
  r=self.req(a,'/api/receipt/'+oid);self.assertEqual(r['total_cents'],first['total']);self.assertTrue(r['test_only']);self.assertEqual(r['document_type'],'TEST_RECEIPT_NOT_TAX_INVOICE')
  self.req(b,'/api/receipt/'+oid,status=404)
  self.req(anon,'/api/receipt/'+oid,status=401)
  s=self.req(anon,'/api/admin/summary',admin=True);self.assertTrue(s['test_only']);self.assertEqual(s['orders']['paid']['count'],1);self.assertEqual(s['orders']['pending']['count'],1)
  self.req(anon,'/api/admin/revoke',{'id':oid},admin=True);self.req(a,'/api/receipt/'+oid,status=404)
  with tempfile.TemporaryDirectory() as td:
   dest=Path(td)/'backup.sqlite';self.assertEqual(len(backup(self.db,dest)),64)
   self.assertEqual(dest.stat().st_mode & 0o777,0o600)
   with sqlite3.connect(dest) as d:self.assertEqual(d.execute('SELECT status FROM orders WHERE id=?',(oid,)).fetchone()[0],'revoked')
   with self.assertRaises(ValueError):backup(self.db,dest)
  for changes in ({'TEST_MODE':'0'},{'HOST':'0.0.0.0'},{'APP_ORIGIN':'https://example.invalid'}):
   p=subprocess.run([sys.executable,str(ROOT/'server/app.py')],env={**self.env,**changes},capture_output=True,timeout=4);self.assertNotEqual(p.returncode,0)
  print('PASS: idempotent retry, cart conflict, per-account key scope, receipt access/revocation, admin summary, consistent backup, production and nonloopback startup rejection')
if __name__=='__main__':unittest.main(verbosity=2)
