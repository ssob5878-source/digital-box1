from pathlib import Path
import base64,json,os,re
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1];P=R/'public';s=(P/'index.html').read_text();s=s.replace('<script src="catalog.js"></script>','<script>'+(P/'catalog.js').read_text()+'</script>');s=s.replace("aqua-texture.webp",'data:image/webp;base64,'+base64.b64encode((P/'aqua-texture.webp').read_bytes()).decode());cat=json.loads((P/'catalog.json').read_text());cover={m['previews']['cover']:'data:image/svg+xml;base64,'+base64.b64encode((P/m['previews']['cover'].lstrip('/')).read_bytes()).decode() for m in cat};
# Data URI assets only in isolated visual tests. Server/API exercised separately.
for item in cat:
 url=item['previews']['screenshot']
 cover[url]='data:image/png;base64,'+base64.b64encode((P/url.lstrip('/')).read_bytes()).decode()
for k,v in cover.items():s=s.replace(k,v)
s=s.replace('<head>','<head><script>const mem={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)}}});</script>',1)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1440,'height':900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_content(s,wait_until='load');p.wait_for_selector('.homehero',timeout=5000);p.screenshot(path=str(R/'reports/store-desktop.png'),full_page=True);p.evaluate('shop()');p.wait_for_selector('#cards .card');assert p.locator('#cards .card').count()==15;p.fill('#search','المخزون');assert p.locator('#cards .card').count()==1;p.fill('#search','');p.select_option('#sort','price');assert p.locator('#cards .card').count()==15;p.click('#theme');assert p.locator('body').evaluate('(b)=>b.classList.contains("dark")');p.click('#theme');p.evaluate('detail(products.find(x=>x.id==="biz"))');p.screenshot(path=str(R/'reports/product-desktop.png'),full_page=True);p.evaluate('gallery=2;drawDetail(products.find(x=>x.id==="biz"))');assert p.locator('#gallery .preview-shot').count()==1;p.click('[data-add]');p.evaluate('renderCart()');p.fill('#coupon','AQUATEST10');p.click('#applycoupon');assert '8.99' in p.locator('#main').inner_text() or '9.00' in p.locator('#main').inner_text();assert not errors,errors
 m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True);m.set_content(s,wait_until='load');m.evaluate('shop()');assert m.evaluate('document.documentElement.scrollWidth <= innerWidth');m.screenshot(path=str(R/'reports/store-mobile.png'),full_page=True);m.evaluate('detail(products.find(x=>x.id==="biz"))');assert m.evaluate('document.documentElement.scrollWidth <= innerWidth');m.screenshot(path=str(R/'reports/product-mobile.png'),full_page=True)
 # Actual standalone product HTML files, not mockups.
 m.set_viewport_size({'width':900,'height':760});
 for slug,filename in [('engineering','calculator.html'),('store','invoice.html'),('focus','focus.html'),('web','index.html')]:
  m=b.new_page(viewport={'width':900,'height':760});m.set_content((R/'digital-products'/slug/'exports'/filename).read_text());
  if slug=='engineering':m.fill('#a','12');m.fill('#b','6');m.click('#form button[type=submit], #form button:not([type])');assert m.locator('#out').inner_text()=='2 A';m.fill('#b','0');m.click('#form button[type=submit], #form button:not([type])');assert 'غير صالحة' in m.locator('#out').inner_text()
  if slug=='store':m.fill('#q','3');m.fill('#p','20');m.fill('#t','5');assert m.locator('#out').inner_text()=='63.00'
  if slug=='focus':m.fill('#task','مهمة اختبار');m.click('#taskform button');assert 'مهمة اختبار' in m.locator('#list').inner_text();m.check('#list input');assert '1 / 1' in m.locator('#done').inner_text()
  if slug=='web':
   m.fill('#n','مستخدم اختبار');m.fill('#email','sample@example.test');m.fill('#m','رسالة اختبار');m.click('#contactform button')
   assert 'لم ترسل رسالة' in m.locator('#out').inner_text()
   with m.expect_download() as draft:m.click('#download')
   assert json.loads(Path(draft.value.path()).read_text())['message']=='رسالة اختبار'
  m.screenshot(path=str(R/'reports'/f'product-{slug}-actual.png'),full_page=True)
 b.close()
print('PASS: isolated Chromium rendering, search, sort, theme, gallery, cart/coupon, mobile widths, four actual interactive products. HTTP browser navigation blocked; API tests separate.')
