"""Local staging shop. No real money, no automatic payment approval."""
import os, json, sqlite3, secrets, hashlib, hmac, time, re, threading, mimetypes, ipaddress
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote
from collections import defaultdict, deque
ROOT=Path(__file__).resolve().parents[1]; PUBLIC=ROOT/'public'; PRODUCTS=ROOT/'digital-products'
DB=Path(os.getenv('DB_PATH', str(ROOT/'data'/'staging.sqlite3'))); ADMIN=os.getenv('ADMIN_KEY',''); TEST=os.getenv('TEST_MODE','0')=='1'; PORT=int(os.getenv('PORT','8080')); HOST=os.getenv('HOST','127.0.0.1'); ORIGIN=os.getenv('APP_ORIGIN',f'http://{HOST}:{PORT}'); COOKIE_SECURE=ORIGIN.startswith('https:')
if len(ADMIN)<32: raise SystemExit('Set ADMIN_KEY to a random value of at least 32 characters.')
# This release is a private staging application, not a production payment service.
if TEST:
 try: local = ipaddress.ip_address(HOST).is_loopback
 except ValueError: local = HOST == 'localhost'
 origin = urlsplit(ORIGIN)
 if not local or origin.hostname not in ('127.0.0.1','localhost','::1') or origin.scheme != 'http' or origin.port != PORT:
  raise SystemExit('TEST_MODE requires a loopback host and matching local HTTP origin.')
else:
 raise SystemExit('Production commerce is intentionally disabled until a verified payment and persistent storage integration is installed.')
DB.parent.mkdir(parents=True,exist_ok=True)
CAT={x['slug']:x for x in json.loads((PUBLIC/'catalog.json').read_text())}; LOCK=threading.Lock(); LIMIT=defaultdict(deque)
def con():
 d=sqlite3.connect(DB,timeout=10); d.row_factory=sqlite3.Row;d.execute('PRAGMA foreign_keys=ON');return d
def init():
 with con() as d:
  d.executescript((ROOT/'database/schema.sql').read_text())
  d.executemany('INSERT INTO products(slug,price_cents,metadata) VALUES(?,?,?) ON CONFLICT(slug) DO UPDATE SET price_cents=excluded.price_cents,metadata=excluded.metadata',[(s,p['price_cents'],json.dumps(p,ensure_ascii=False)) for s,p in CAT.items()])
def sha(s): return hashlib.sha256(s.encode()).hexdigest()
def now(): return int(time.time())
def token(): return secrets.token_urlsafe(32)
def password(p,s):return hashlib.scrypt(p.encode(),salt=bytes.fromhex(s),n=16384,r=8,p=1).hex()
def audit(d,actor,action,oid):d.execute('INSERT INTO audit(actor,action,subject,at) VALUES(?,?,?,?)',(actor,action,oid,now()))
class HTTPError(Exception):
 def __init__(self,status,message):self.status=status;self.message=message
class H(BaseHTTPRequestHandler):
 def setup(self):
  super().setup();self.connection.settimeout(15)
 def log_message(self,*a): pass # do not log download tokens or personal information
 def send(self,status,body,typ='application/json; charset=utf-8',extra=None):
  if isinstance(body,dict) or isinstance(body,list):body=json.dumps(body,ensure_ascii=False).encode()
  if isinstance(body,str):body=body.encode()
  self.send_response(status);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(body)));self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer');self.send_header('X-Frame-Options','DENY');self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")
  for k,v in (extra or {}).items():self.send_header(k,v)
  self.end_headers();self.wfile.write(body)
 def fail(self,status,msg):raise HTTPError(status,msg)
 def rate(self,key,n=100):
  with LOCK:
   t=now()
   if len(LIMIT)>4096:
    for k,v in list(LIMIT.items()):
     if not v or v[-1]<t-60:LIMIT.pop(k,None)
    if len(LIMIT)>8192:self.fail(429,'Rate limiter busy')
   q=LIMIT[(self.client_address[0],key)]
   while q and q[0]<t-60:q.popleft()
   if len(q)>=n:self.fail(429,'Too many requests')
   q.append(t)
 def user(self,d):
  c=self.headers.get('Cookie','');m=re.search(r'(?:^|;\s*)db_session=([A-Za-z0-9_-]+)',c)
  r=d.execute('SELECT u.id,u.email FROM sessions s JOIN users u ON s.user_id=u.id WHERE s.hash=? AND s.expires>?',(sha(m[1]),now())).fetchone() if m else None
  if not r:self.fail(401,'Sign in required')
  return r
 def admin(self):
  self.rate('admin',30)
  if not hmac.compare_digest(self.headers.get('Authorization',''), 'Bearer '+ADMIN):self.fail(401,'Admin authentication required')
 def cookie(self,t,age):return f'db_session={t}; Path=/; HttpOnly; SameSite=Strict; Max-Age={age}'+('; Secure' if COOKIE_SECURE else '')
 def body(self):
  if self.headers.get_all('Origin')!=[ORIGIN]:self.fail(403,'Origin rejected')
  if self.headers.get('Content-Type','').split(';')[0]!='application/json':self.fail(415,'JSON required')
  if self.headers.get('Transfer-Encoding') is not None:self.fail(400,'Transfer encoding unsupported')
  lengths=self.headers.get_all('Content-Length') or []
  if len(lengths)!=1 or not re.fullmatch(r'[0-9]{1,10}',lengths[0]):self.fail(400,'Invalid content length')
  n=int(lengths[0])
  if not 0<n<=24000:self.fail(413,'Invalid body size')
  raw=self.rfile.read(n)
  if len(raw)!=n:self.fail(400,'Incomplete request')
  x=json.loads(raw);
  if not isinstance(x,dict):self.fail(400,'Invalid body')
  return x
 def get(self,p):
  if p=='/healthz':
   with con() as d:d.execute('SELECT 1').fetchone()
   return self.send(200,{'status':'ok','release':'RC6','mode':'private-staging','sales_enabled':False})
  if p=='/api/config':return self.send(200,{'test_mode':TEST,'sales_enabled':False,'currency':'USD'})
  if p=='/api/catalog':return self.send(200,list(CAT.values()))
  if p=='/api/admin/summary':
   self.admin()
   with con() as d:
    counts={x['status']:{'count':x['n'],'total_cents':x['total']} for x in d.execute('SELECT status,COUNT(*) n,COALESCE(SUM(total),0) total FROM orders GROUP BY status')}
    return self.send(200,{'test_only':True,'currency':'USD','products':len(CAT),'accounts':d.execute('SELECT COUNT(*) FROM users').fetchone()[0],'orders':{k:counts.get(k,{'count':0,'total_cents':0}) for k in ('pending','paid','revoked')},'downloads':d.execute("SELECT COUNT(*) FROM audit WHERE action='download'").fetchone()[0]})
  if p.startswith('/api/receipt/'):
   with con() as d:
    u=self.user(d);oid=p.rsplit('/',1)[-1];o=d.execute('SELECT * FROM orders WHERE id=? AND user_id=? AND status=?',(oid,u['id'],'paid')).fetchone()
    if not o:self.fail(404,'Confirmed test receipt unavailable')
    items=[{'slug':i['slug'],'name':CAT[i['slug']]['name'],'price_cents':i['price']} for i in d.execute('SELECT slug,price FROM lines WHERE order_id=?',(oid,))]
    return self.send(200,{'document_type':'TEST_RECEIPT_NOT_TAX_INVOICE','test_only':True,'currency':'USD','order_id':oid,'created':o['created'],'items':items,'subtotal_cents':o['subtotal'],'discount_cents':o['discount'],'total_cents':o['total']},extra={'Content-Disposition':f'attachment; filename="{oid}-TEST-RECEIPT.json"'})
  if p=='/api/admin/orders':
   self.admin()
   with con() as d:return self.send(200,[dict(x) for x in d.execute('SELECT id,user_id,total,status,created FROM orders ORDER BY created DESC LIMIT 200')])
  if p=='/api/me' or p=='/api/orders':
   with con() as d:
    u=self.user(d)
    if p=='/api/me':return self.send(200,dict(u))
    rows=[]
    for o in d.execute('SELECT * FROM orders WHERE user_id=? ORDER BY created DESC',(u['id'],)):
     rows.append({**dict(o),'items':[dict(i) for i in d.execute('SELECT slug,price FROM lines WHERE order_id=?',(o['id'],))]})
    return self.send(200,rows)
  if p.startswith('/api/download/'):
   self.rate('download',80); t=p.split('/')[-1]
   with con() as d:
    u=self.user(d);d.execute('BEGIN IMMEDIATE');r=d.execute('SELECT g.*,o.status,o.user_id FROM grants g JOIN orders o ON o.id=g.order_id WHERE g.hash=?',(sha(t),)).fetchone()
    if not r or r['user_id']!=u['id'] or r['status']!='paid' or r['expires']<=now() or r['remaining']<=0:self.fail(403,'Download unavailable')
    f=PRODUCTS/r['slug']/'product.zip';b=f.read_bytes();d.execute('UPDATE grants SET remaining=remaining-1 WHERE hash=?',(sha(t),));audit(d,u['id'],'download',r['order_id']);d.commit()
   return self.send(200,b,'application/zip',{'Content-Disposition':f'attachment; filename="{r["slug"]}.zip"'})
  if p.startswith('/api/'):self.fail(404,'Unknown endpoint')
  f=(PUBLIC/(p.lstrip('/') or 'index.html')).resolve()
  if not f.is_relative_to(PUBLIC.resolve()) or not f.is_file():self.fail(404,'Not found')
  return self.send(200,f.read_bytes(),mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
 def post(self,p,b):
  with con() as d:
   if p in ('/api/register','/api/login'):
    self.rate('auth',8);email=b.get('email');pw=b.get('password')
    if not isinstance(email,str) or not isinstance(pw,str):self.fail(400,'Invalid email or password (12+ characters)')
    email=email.strip().lower()
    if not re.fullmatch(r'[^\s@]{1,100}@[^\s@]{1,140}\.[^\s@]{1,30}',email) or not 12<=len(pw)<=128:self.fail(400,'Invalid email or password (12+ characters)')
    if p.endswith('register'):
     uid=token();salt=secrets.token_hex(16)
     try:d.execute('INSERT INTO users VALUES(?,?,?,?)',(uid,email,salt,password(pw,salt)))
     except sqlite3.IntegrityError:self.fail(409,'Account already exists')
    else:
     u=d.execute('SELECT * FROM users WHERE email=?',(email,)).fetchone()
     # Always perform the expensive password check, even for an unknown account.
     candidate=password(pw,u['salt'] if u else '00'*16)
     valid=hmac.compare_digest(u['password'] if u else '0'*128,candidate)
     if not u or not valid:self.fail(401,'Invalid credentials')
     uid=u['id']
    d.execute('DELETE FROM sessions WHERE expires<=?',(now(),))
    t=token();d.execute('INSERT INTO sessions VALUES(?,?,?)',(sha(t),uid,now()+86400));d.commit();return self.send(200,{'ok':True},extra={'Set-Cookie':self.cookie(t,86400)})
   if p=='/api/logout':
    m=re.search(r'(?:^|;\s*)db_session=([A-Za-z0-9_-]+)',self.headers.get('Cookie',''))
    if m:d.execute('DELETE FROM sessions WHERE hash=?',(sha(m[1]),))
    d.commit();return self.send(200,{'ok':True},extra={'Set-Cookie':self.cookie('',0)})
   if p=='/api/admin/confirm' or p=='/api/admin/revoke':
    self.admin();oid=str(b.get('id',''));d.execute('BEGIN IMMEDIATE')
    if p.endswith('confirm'):
     if not TEST:self.fail(503,'Payment provider not configured')
     if b.get('test_verified') is not True:self.fail(400,'Explicit test verification required')
     r=d.execute("UPDATE orders SET status='paid' WHERE id=? AND status='pending'",(oid,))
    else:r=d.execute("UPDATE orders SET status='revoked' WHERE id=? AND status='paid'",(oid,))
    if r.rowcount!=1:self.fail(409,'Invalid state transition')
    audit(d,'admin',p,oid);d.commit();return self.send(200,{'ok':True})
   u=self.user(d)
   if p=='/api/checkout':
    if not TEST:self.fail(503,'Real sales disabled')
    self.rate('checkout',15);slugs=b.get('items');code=str(b.get('coupon','')).strip().upper()
    if not isinstance(slugs,list) or not 1<=len(slugs)<=12 or any(not isinstance(s,str) or s not in CAT for s in slugs) or len(set(slugs))!=len(slugs):self.fail(400,'Invalid cart')
    if code not in ('','AQUATEST10'):self.fail(400,'Invalid coupon')
    # Retry keys are per account and bound to the exact cart and coupon.
    idem=b.get('idempotency_key')
    if idem is not None and (not isinstance(idem,str) or not re.fullmatch(r'[A-Za-z0-9_-]{16,100}',idem)):self.fail(400,'Invalid idempotency key')
    fingerprint=sha(json.dumps([sorted(slugs),code],separators=(',',':')))
    d.execute('BEGIN IMMEDIATE')
    if idem:
     prior=d.execute('SELECT request_hash,order_id FROM checkout_keys WHERE user_id=? AND key=?',(u['id'],idem)).fetchone()
     if prior:
      if prior['request_hash']!=fingerprint:self.fail(409,'Retry key already used for a different cart')
      existing=d.execute('SELECT id,total,status FROM orders WHERE id=?',(prior['order_id'],)).fetchone()
      return self.send(200,{**dict(existing),'test_only':True,'replayed':True})
    subtotal=sum(CAT[s]['price_cents'] for s in slugs);discount=subtotal//10 if code else 0;oid='DB-'+secrets.token_hex(10);total=subtotal-discount
    d.execute('INSERT INTO orders VALUES(?,?,?,?,?,?,?,?)',(oid,u['id'],subtotal,discount,total,'pending',now(),code));d.executemany('INSERT INTO lines VALUES(?,?,?)',[(oid,s,CAT[s]['price_cents']) for s in slugs]);audit(d,u['id'],'create',oid)
    if idem:d.execute('INSERT INTO checkout_keys VALUES(?,?,?,?)',(u['id'],idem,fingerprint,oid))
    d.commit();return self.send(201,{'id':oid,'total':total,'status':'pending','test_only':True})
   if p=='/api/grant':
    self.rate('grant',40);oid=str(b.get('id',''));slug=str(b.get('slug',''));d.execute('BEGIN IMMEDIATE');o=d.execute("SELECT 1 FROM orders o JOIN lines l ON o.id=l.order_id WHERE o.id=? AND o.user_id=? AND o.status='paid' AND l.slug=?",(oid,u['id'],slug)).fetchone()
    if not o:self.fail(403,'Purchase not confirmed')
    # Reissue revokes prior links. Total number of download issues capped per line.
    count=d.execute('SELECT COUNT(*) FROM grants WHERE order_id=? AND slug=?',(oid,slug)).fetchone()[0]
    if count>=3:self.fail(429,'Contact support for additional links')
    d.execute('UPDATE grants SET remaining=0 WHERE order_id=? AND slug=?',(oid,slug));t=token();d.execute('INSERT INTO grants VALUES(?,?,?,?,?)',(sha(t),oid,slug,now()+3600,3));audit(d,u['id'],'issue_link',oid);d.commit();return self.send(200,{'url':'/api/download/'+t,'expires_in':3600,'remaining':3})
   self.fail(404,'Unknown endpoint')
 def dispatch(self,method):
  try:
   if self.headers.get_all('Host')!=[urlsplit(ORIGIN).netloc]:self.fail(403,'Host rejected')
   self.rate('general',240);p=unquote(urlsplit(self.path).path)
   if method=='GET':self.get(p)
   else:self.post(p,self.body())
  except HTTPError as e:self.send(e.status,{'error':e.message})
  except (ValueError,TypeError,KeyError):self.send(400,{'error':'Invalid request'})
  except Exception as e:print(type(e).__name__,flush=True);self.send(500,{'error':'Server error'})
 def do_GET(self):self.dispatch('GET')
 def do_POST(self):self.dispatch('POST')
if __name__=='__main__':init();print(f'DIGITAL BOX staging at {ORIGIN}',flush=True);ThreadingHTTPServer((HOST,PORT),H).serve_forever()
