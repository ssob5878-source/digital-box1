"""Apply reviewed quality fixes to untouched RC6 private and RC5 public sources.
Usage: python maintenance/apply_quality_fixes.py <RC6-root> <RC5-public-root>
This is a maintenance script, NOT a deployable application. Payment remains disabled.
"""
from pathlib import Path
import sys
root=Path(sys.argv[1]); public=Path(sys.argv[2])
def replace(s,a,b):
    if s.count(a)!=1: raise ValueError(f'Expected exactly one source occurrence: {a[:90]} ({s.count(a)})')
    return s.replace(a,b,1)
for folder in [root/'public',public]:
    p=folder/'index.html'; s=p.read_text()
    s=replace(s,'إصدار 1.0 · للمراجعة','إصدار ${p.version} · للمراجعة')
    s=replace(s,"if(b.dataset.fav){let id=b.dataset.fav;","if(b.dataset.fav){let id=b.dataset.fav;if(!products.some(p=>p.id===id))return;")
    s=replace(s,"document.querySelectorAll('[data-gallery]').forEach(b=>b.classList.toggle('active',+b.dataset.gallery===gallery));","document.querySelectorAll('[data-gallery]').forEach(b=>{const selected=+b.dataset.gallery===gallery;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});")
    s=replace(s,"document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',+b.dataset.tab===tab));","document.querySelectorAll('[data-tab]').forEach(b=>{const selected=+b.dataset.tab===tab;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});")
    s=replace(s,"b.textContent=document.body.classList.contains('dark')?'☀':'☾';","b.textContent=document.body.classList.contains('dark')?'☀':'☾';b.setAttribute('aria-label',document.body.classList.contains('dark')?'الوضع النهاري':'الوضع الليلي');")
    s=replace(s,'document.querySelector("#theme").textContent="☀"','document.querySelector("#theme").textContent="☀";document.querySelector("#theme").setAttribute("aria-label","الوضع النهاري")')
    if folder==root/'public':
        s=replace(s,'<a href="#account">حسابي</a><a href="#cart">','<a href="#account" id="nav-account">حسابي</a><a href="#cart" id="nav-cart">')
        s=replace(s,"else if(hash==='cart'){renderCart()}else if(hash==='account'){account()}","else if(hash==='cart'){document.querySelector('#nav-cart').setAttribute('aria-current','page');renderCart()}else if(hash==='account'){document.querySelector('#nav-account').setAttribute('aria-current','page');account()}")
        s=replace(s,"const r=await fetch('/api/'+path,o);let v;try{v=await r.json()}catch{throw Error('الخادم غير متاح؛ شغّل النسخة بواسطة README.')}if(!r.ok)throw Error(v.error||'حدث خطأ');return v","let r,v;try{r=await fetch('/api/'+path,o);v=await r.json()}catch{throw Error('تعذر الاتصال بالخادم. حاول مجددًا.')}if(!r.ok){const err=Error(v.error||'حدث خطأ');err.status=r.status;throw err}return v")
        s=replace(s,"catch(e){if(!el.isConnected)return;el.innerHTML='<div class=\"commerce-form\">","catch(e){if(!el.isConnected)return;if(e.status!==401){el.textContent='تعذر تحميل الحساب. يمكنك إعادة المحاولة.';const retry=document.createElement('button');retry.className='btn outline';retry.textContent='إعادة المحاولة';retry.addEventListener('click',account,{once:true});el.append(' ',retry);return}el.innerHTML='<div class=\"commerce-form\">")
        s=replace(s,"async function loadAdmin(){let key=document.querySelector('#adminkey').value;let [a,summary]","async function loadAdmin(){let key=document.querySelector('#adminkey').value;const box=document.querySelector('#adminorders');let [a,summary]")
        s=replace(s,"api('admin/summary',undefined,key)]);document.querySelector('#adminsummary')","api('admin/summary',undefined,key)]);if(!box.isConnected)return;document.querySelector('#adminsummary')")
        s=replace(s,"else if(b.dataset.auth){await api(b.dataset.auth,{email:document.querySelector('#email').value,password:document.querySelector('#password').value});await account()}","else if(b.dataset.auth){if(b.disabled)return;const buttons=[...document.querySelectorAll('[data-auth]')];buttons.forEach(x=>x.disabled=true);try{await api(b.dataset.auth,{email:document.querySelector('#email').value,password:document.querySelector('#password').value});if(b.isConnected)await account()}finally{buttons.forEach(x=>x.disabled=false)}}")
        s=replace(s,"else if(b.id==='logout'){await api('logout',{});await account()}","else if(b.id==='logout'){if(b.disabled)return;b.disabled=true;try{await api('logout',{});checkoutRetry=null;if(b.isConnected)await account()}finally{b.disabled=false}}")
        s=replace(s,"else if(b.dataset.grant){let v=await api('grant',{id:b.dataset.grant,slug:b.dataset.slug});let a=document.createElement('a');a.href=v.url;a.textContent='تنزيل الحزمة الآن (صالح لساعة)';a.className='btn outline';b.parentElement.append(' ',a);b.disabled=true;msg('تم إصدار الرابط. إعادة الإصدار تلغي الرابط السابق.')}","else if(b.dataset.grant){if(b.disabled)return;b.disabled=true;try{let v=await api('grant',{id:b.dataset.grant,slug:b.dataset.slug});if(!b.isConnected)return;let a=document.createElement('a');a.href=v.url;a.textContent='تنزيل الحزمة الآن (صالح لساعة)';a.className='btn outline';b.parentElement.append(' ',a);msg('تم إصدار الرابط. إعادة الإصدار تلغي الرابط السابق.')}catch(e){b.disabled=false;throw e}}")
        s=replace(s,"else if(b.dataset.confirm||b.dataset.revoke){let id=b.dataset.confirm||b.dataset.revoke;await api('admin/'+(b.dataset.confirm?'confirm':'revoke'),{id,test_verified:true},document.querySelector('#adminkey').value);await loadAdmin()}","else if(b.dataset.confirm||b.dataset.revoke){if(b.disabled)return;b.disabled=true;let id=b.dataset.confirm||b.dataset.revoke;try{await api('admin/'+(b.dataset.confirm?'confirm':'revoke'),{id,test_verified:true},document.querySelector('#adminkey').value);if(b.isConnected)await loadAdmin()}finally{b.disabled=false}}")
    p.write_text(s)
p=root/'server/app.py';s=p.read_text()
s=replace(s,"  n=int(self.headers.get('Content-Length','0'))\n  if not 0<n<=24000:self.fail(413,'Invalid body size')\n  x=json.loads(self.rfile.read(n));","  if self.headers.get('Transfer-Encoding') is not None:self.fail(400,'Transfer encoding unsupported')\n  lengths=self.headers.get_all('Content-Length') or []\n  if len(lengths)!=1 or not re.fullmatch(r'[0-9]{1,10}',lengths[0]):self.fail(400,'Invalid content length')\n  n=int(lengths[0])\n  if not 0<n<=24000:self.fail(413,'Invalid body size')\n  raw=self.rfile.read(n)\n  if len(raw)!=n:self.fail(400,'Incomplete request')\n  x=json.loads(raw);")
s=replace(s,"   self.rate('general',240);p=unquote(urlsplit(self.path).path)","   if self.headers.get('Host')!=urlsplit(ORIGIN).netloc:self.fail(403,'Host rejected')\n   self.rate('general',240);p=unquote(urlsplit(self.path).path)")
s=replace(s,"class H(BaseHTTPRequestHandler):\n def log_message","class H(BaseHTTPRequestHandler):\n def setup(self):\n  super().setup();self.connection.settimeout(15)\n def log_message")
p.write_text(s)
