import http.client
import unittest, tempfile, os, subprocess, sys, time, socket, json, urllib.request, urllib.error, http.cookiejar, hashlib, zipfile, io, sqlite3
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class Flow(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.tmp=tempfile.TemporaryDirectory(); cls.db=Path(cls.tmp.name)/'test.sqlite';s=socket.socket();s.bind(('127.0.0.1',0));cls.port=s.getsockname()[1];s.close();cls.url=f'http://127.0.0.1:{cls.port}';cls.key='test-'+ 'a'*40;cls.env={**os.environ,'PORT':str(cls.port),'HOST':'127.0.0.1','APP_ORIGIN':cls.url,'DB_PATH':str(cls.db),'ADMIN_KEY':cls.key,'TEST_MODE':'1'};cls.start()
 @classmethod
 def start(cls):
  cls.proc=subprocess.Popen([sys.executable,str(ROOT/'server/app.py')],env=cls.env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
  for _ in range(100):
   try:urllib.request.urlopen(cls.url+'/api/config',timeout=1).close();return
   except Exception:time.sleep(.05)
  raise RuntimeError('Server failed to start: '+str(cls.proc.poll()))
 @classmethod
 def tearDownClass(cls):cls.proc.terminate();cls.proc.wait(timeout=5);cls.proc.stdout.close();cls.tmp.cleanup()
 def client(self):return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
 def req(self,cl,p,data=None,status=200,admin=False,origin=None,raw=False):
  h={}; payload=None
  if data is not None:h={'Content-Type':'application/json','Origin':origin or self.url};payload=json.dumps(data).encode()
  if admin:h['Authorization']='Bearer '+self.key
  try:r=cl.open(urllib.request.Request(self.url+p,data=payload,headers=h),timeout=5);code=r.status;b=r.read();r.close()
  except urllib.error.HTTPError as e:code=e.code;b=e.read()
  self.assertEqual(code,status,(p,b[:200]));return b if raw else json.loads(b)
 def test_01_all_products_and_security(self):
  a=self.client();b=self.client();anon=self.client();cat=self.req(anon,'/api/catalog');self.assertEqual(len(cat),15);self.assertGreaterEqual(len({p['category'] for p in cat}),3)
  for p in cat:
   slug=p['slug'];root=ROOT/'digital-products'/slug;z=root/'product.zip';data=z.read_bytes();self.assertEqual(hashlib.sha256(data).hexdigest(),(root/'checksum.txt').read_text().split()[0]);
   with zipfile.ZipFile(z) as f:
    self.assertIsNone(f.testzip());self.assertTrue({'README.md','LICENSE.txt','metadata.json','docs/FAQ.md','docs/CHANGELOG.md'}.issubset(f.namelist()));self.assertTrue(all(f.getinfo(n).file_size>0 for n in f.namelist()));self.assertTrue(all(x in f.namelist() for x in p['contents']))
   for url in p['previews'].values():self.req(anon,url,raw=True)
   self.req(anon,f'/digital-products/{slug}/product.zip',status=404)
  self.req(anon,'/../digital-products/ai/product.zip',status=404);self.req(anon,'/api/admin/orders',status=401);self.req(anon,'/api/orders',status=401)
  self.req(a,'/api/register',{'email':'a@example.test','password':'Example-pass-123'});self.req(b,'/api/register',{'email':'b@example.test','password':'Example-pass-123'});self.req(a,'/api/checkout',{'items':['ai']},status=403,origin='https://other.invalid');self.req(a,'/api/checkout',{'items':['nope']},status=400);self.req(a,'/api/checkout',{'items':['ai','ai']},status=400);self.req(a,'/api/checkout',{'items':['ai'],'coupon':'wrong'},status=400)
  for email in ('a@example.test','missing@example.test'):
   self.assertEqual(self.req(anon,'/api/login',{'email':email,'password':'Wrong-pass-123'},status=401),{'error':'Invalid credentials'})
  self.req(anon,'/api/register',{'email':'numeric@example.test','password':123456789012},status=400)
  self.req(anon,'/api/login',{'email':['a@example.test'],'password':'Example-pass-123'},status=400)
  # Ambiguous security-sensitive headers must fail closed.
  for method,path,headers in (
   ('GET','/api/config',[('Host',f'127.0.0.1:{self.port}'),('Host','other.invalid')]),
   ('POST','/api/logout',[('Host',f'127.0.0.1:{self.port}'),('Origin',self.url),('Origin','https://other.invalid'),('Content-Type','application/json'),('Content-Length','2')]),
  ):
   conn=http.client.HTTPConnection('127.0.0.1',self.port,timeout=5)
   try:
    conn.putrequest(method,path,skip_host=True)
    for name,value in headers:conn.putheader(name,value)
    conn.endheaders(b'{}' if method=='POST' else None)
    response=conn.getresponse();self.assertEqual(response.status,403);response.read()
   finally:conn.close()
  # Keep the existing 12-item cart limit; verify the three new items in a separate order.
  new_slugs={'ai-business-assistant-kit','smart-business-dashboard','personal-finance-system'}
  existing=[p for p in cat if p['slug'] not in new_slugs]
  self.assertEqual(len(existing),12)
  self.req(a,'/api/checkout',{'items':[p['slug'] for p in cat]},status=400)
  subtotal=sum(p['price_cents'] for p in existing);o=self.req(a,'/api/checkout',{'items':[p['slug'] for p in existing],'coupon':'AQUATEST10','total':1},status=201);oid=o['id'];self.assertEqual(o['total'],subtotal-subtotal//10)
  self.req(a,'/api/grant',{'id':oid,'slug':'ai'},status=403);self.req(a,'/api/admin/confirm',{'id':oid,'test_verified':True},status=401);self.req(anon,'/api/admin/confirm',{'id':oid},admin=True,status=400);self.req(anon,'/api/admin/confirm',{'id':oid,'test_verified':True},admin=True);self.req(anon,'/api/admin/confirm',{'id':oid,'test_verified':True},admin=True,status=409)
  self.req(b,'/api/grant',{'id':oid,'slug':'ai'},status=403);self.req(a,'/api/grant',{'id':oid,'slug':'unknown'},status=403)
  new_order=self.req(a,'/api/checkout',{'items':sorted(new_slugs)},status=201)['id']
  self.req(anon,'/api/admin/confirm',{'id':new_order,'test_verified':True},admin=True)
  for p in cat:
   slug=p['slug'];v=self.req(a,'/api/grant',{'id':new_order if slug in new_slugs else oid,'slug':slug});self.req(anon,v['url'],status=401);self.req(b,v['url'],status=403);raw=self.req(a,v['url'],raw=True);self.assertEqual(raw,(ROOT/'digital-products'/slug/'product.zip').read_bytes());self.assertIsNone(zipfile.ZipFile(io.BytesIO(raw)).testzip())
  self.req(anon,'/api/admin/revoke',{'id':new_order},admin=True)
  # Reissue revokes old link; 3 download limit; expiration and order revocation.
  v1=self.req(a,'/api/grant',{'id':oid,'slug':'ai'});v2=self.req(a,'/api/grant',{'id':oid,'slug':'ai'});self.req(a,v1['url'],status=403)
  for _ in range(3):self.req(a,v2['url'],raw=True)
  self.req(a,v2['url'],status=403);self.req(a,'/api/grant',{'id':oid,'slug':'ai'},status=429)
  v=self.req(a,'/api/grant',{'id':oid,'slug':'biz'});withdb=sqlite3.connect(self.db);withdb.execute('UPDATE grants SET expires=0 WHERE hash=?',(hashlib.sha256(v['url'].split('/')[-1].encode()).hexdigest(),));withdb.commit();withdb.close();self.req(a,v['url'],status=403)
  v=self.req(a,'/api/grant',{'id':oid,'slug':'store'});self.req(anon,'/api/admin/revoke',{'id':oid},admin=True);self.req(a,v['url'],status=403);self.req(a,'/api/grant',{'id':oid,'slug':'store'},status=403)
  self.req(a,'/api/logout',{});self.req(a,'/api/me',status=401);self.req(a,'/api/login',{'email':'a@example.test','password':'Example-pass-123'});self.assertEqual({o['id']:o['status'] for o in self.req(a,'/api/orders')}[oid],'revoked')
  # Persistence across real process restart.
  self.__class__.proc.terminate();self.__class__.proc.wait(timeout=5);self.__class__.proc.stdout.close();self.__class__.start();self.assertIn(oid,{o['id'] for o in self.req(a,'/api/orders')})
  print('PASS: 15 package hashes and downloads, 60 preview routes, order total/coupon, account isolation, no pre-payment download, admin access, cross-origin rejection, link expiry/reissue/limits, revocation, persistence')
if __name__=='__main__':unittest.main(verbosity=2)
