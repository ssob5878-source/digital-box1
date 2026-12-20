from pathlib import Path
import tempfile,os,sys,socket,subprocess,time,urllib.request,urllib.error,json
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1];S=socket.socket();S.bind(('127.0.0.1',0));port=S.getsockname()[1];S.close();url=f'http://127.0.0.1:{port}';key='test-browser-'+ 'a'*36
with tempfile.TemporaryDirectory() as tmp:
 env={**os.environ,'HOST':'127.0.0.1','PORT':str(port),'APP_ORIGIN':url,'ADMIN_KEY':key,'TEST_MODE':'1','DB_PATH':str(Path(tmp)/'db.sqlite')};proc=subprocess.Popen([sys.executable,str(R/'server/app.py')],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  for _ in range(80):
   try:urllib.request.urlopen(url+'/api/config',timeout=1);break
   except:time.sleep(.05)
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);ctx=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
   # Chromium policy blocks loopback. Route browser requests to the real local HTTP server
   # via Python. The origin translation below is test harness only, not production code.
   local=url;url='https://digital-box.test'
   def bridge(route):
    req=route.request;hdr=req.all_headers();hdr.pop('host',None);hdr.pop('content-length',None);hdr.pop('accept-encoding',None)
    if 'origin' in hdr:hdr['origin']=local
    r=urllib.request.Request(local+req.url[len(url):],data=req.post_data_buffer,headers=hdr,method=req.method)
    try:res=urllib.request.urlopen(r,timeout=5)
    except urllib.error.HTTPError as e:res=e
    data=res.read();headers={k:v for k,v in res.headers.items() if k.lower() not in ('content-length','connection','transfer-encoding')};route.fulfill(status=res.status,headers=headers,body=data);res.close()
   ctx.route(url+'/**',bridge);p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url);p.wait_for_selector('.homehero');p.screenshot(path=str(R/'reports/store-desktop.png'),full_page=True);p.goto(url+'/#shop');p.wait_for_selector('#cards .card');assert p.locator('#cards .card').count()==15;p.fill('#search','المخزون');assert p.locator('#cards .card').count()==1;p.fill('#search','');p.select_option('#sort','price');assert p.locator('#cards .card').count()==15;p.click('#theme');assert p.locator('body').evaluate('(b)=>b.classList.contains("dark")');p.click('#theme');p.goto(url+'/#product/biz');p.wait_for_selector('[data-add]');p.click('[data-gallery="2"]');assert p.locator('#gallery .preview-shot').count()==1;p.click('[data-gallery="0"]');p.screenshot(path=str(R/'reports/product-desktop.png'),full_page=True);p.click('[data-add]');p.goto(url+'/#account');p.wait_for_selector('#email');p.fill('#email','browser@example.test');p.fill('#password','Example-password-123');p.click('[data-auth="register"]');p.wait_for_selector('#logout');p.goto(url+'/#cart');p.fill('#coupon','AQUATEST10');p.click('#applycoupon');p.click('#checkout');p.locator('#accountbody .orderrow').get_by_text('بانتظار التأكيد التجريبي',exact=False).wait_for();p.goto(url+'/#admin');p.fill('#adminkey',key);p.click('#adminload');p.wait_for_selector('[data-confirm]');p.click('[data-confirm]');p.wait_for_selector('[data-revoke]');p.goto(url+'/#account');p.wait_for_selector('[data-grant]');p.click('[data-grant]');p.wait_for_selector('a[href^="/api/download/"]');with_download=p.expect_download();
   with with_download as d:p.click('a[href^="/api/download/"]')
   assert d.value.suggested_filename=='biz.zip'
   nexora=('ai-business-assistant-kit','smart-business-dashboard','personal-finance-system')
   for slug in nexora:
    p.goto(url+'/#product/'+slug);p.wait_for_selector('[data-add]')
    p.click('[data-gallery="2"]')
    shot=p.locator('#gallery .preview-shot');shot.wait_for()
    for _ in range(20):
     if shot.evaluate('(img)=>img.naturalWidth > 0'):break
     p.wait_for_timeout(100)
    assert shot.evaluate('(img)=>img.naturalWidth > 0')
    with ctx.expect_page() as sample:
     p.locator('#gallery a.btn:not(.outline)').click()
    tab=sample.value;tab.wait_for_selector('footer');assert '© 2026 Saeed pro.' in tab.locator('footer').inner_text();tab.close()
   assert not errors,errors
   mobilectx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True);mobilectx.route(url+'/**',bridge);mobile=mobilectx.new_page();mobile.goto(url+'/#shop');mobile.wait_for_selector('#cards .card');assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(R/'reports/store-mobile.png'),full_page=True);mobile.goto(url+'/#product/biz');mobile.wait_for_selector('[data-add]');assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth');mobile.screenshot(path=str(R/'reports/product-mobile.png'),full_page=True)
   for slug in nexora:
    mobile.goto(url+'/#product/'+slug);mobile.wait_for_selector('[data-add]')
    assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
   b.close()
  print('PASS: Chromium bridged to actual local HTTP server; desktop/mobile, catalog search and sort, theme, product preview, registration, cart coupon, order confirmation, authorized browser ZIP download, no horizontal overflow')
 finally:proc.terminate();proc.wait(timeout=5)
