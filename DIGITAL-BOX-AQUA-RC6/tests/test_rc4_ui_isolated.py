from pathlib import Path
from playwright.sync_api import sync_playwright
import json,mimetypes,base64,os
import sys
root=Path(__file__).resolve().parents[1]; public=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else None; report=root/'reports'; log=[]
def check(x,m):
 assert x,m
 log.append('PASS '+m);print(log[-1],flush=True)
def content(folder):
 s=(folder/'index.html').read_text().replace('<script src="catalog.js"></script>','<script>'+(folder/'catalog.js').read_text()+'</script>')
 for f in [folder/'aqua-texture.webp',*folder.glob('previews/*/screenshot.png')]:
  uri='data:'+mimetypes.guess_type(str(f))[0]+';base64,'+base64.b64encode(f.read_bytes()).decode();rel=f.relative_to(folder).as_posix();s=s.replace('/'+rel,uri) if rel.startswith('previews/') else s.replace(rel,uri)
 return s.replace('<head>','<head><script>const mem={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)}}});</script>',1)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for folder,label in ([(public,'public')] if public else []) + [(root/'public','private')]:
  expected=len(json.loads((folder/'catalog.json').read_text())); assert expected > 0
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_content(content(folder),wait_until='load');p.wait_for_selector('.homehero');p.screenshot(path=str(report/f'rc4-{label}-home-mobile.png'),full_page=False)
  p.evaluate('location.hash="shop"');p.wait_for_selector('#cards .card');check(p.locator('#cards .card').count()==expected,label+f' catalog {expected}');top=p.locator('#cards').bounding_box()['y'];check(top<450,label+f' mobile products begin at {top:.0f}px');check(p.evaluate('document.documentElement.scrollWidth<=innerWidth'),label+' mobile no overflow');p.screenshot(path=str(report/f'rc4-{label}-shop-mobile.png'),full_page=False)
  p.fill('#search','المخزون');check(p.locator('#cards .card').count()==1,label+' search');p.fill('#search','');p.select_option('#sort','price');check(p.locator('#cards .card').count()==expected,label+' sort');p.locator('#cards .heart').first.click();check(p.locator('#favcount').inner_text()=='1',label+' favorite');check(p.evaluate('JSON.parse(mem["dbx-aqua-favorites"]).length')==1,label+' favorites storage write');p.locator('#favorites').click();check(p.locator('#cards .card').count()==1,label+' favorites filter');p.evaluate('location.hash="product/biz"');p.wait_for_selector('[data-gallery="2"]');p.locator('[data-gallery="2"]').click();p.wait_for_function('document.querySelector(".preview-shot")?.naturalWidth>0');check(True,label+' real screenshot');p.locator('[data-tab="1"]').click();check(p.locator('#tabpane li').count()>0,label+' contents');p.locator('[data-gallery="0"]').click();p.evaluate('scrollTo(0,0)');p.screenshot(path=str(report/f'rc4-{label}-product-mobile.png'),full_page=False);p.locator('[data-add]').click();check(p.locator('#cartcount').inner_text()=='1',label+' cart add');p.evaluate('location.hash="cart"');p.wait_for_selector('[data-remove]');check(p.locator('[data-remove]').count()==1,label+' cart list');p.locator('[data-remove]').click();check(p.locator('#cartcount').inner_text()=='0',label+' cart remove');p.locator('#theme').click();check(p.locator('body').evaluate('(b)=>b.classList.contains("dark")'),label+' dark theme');check(p.evaluate('mem["dbx-aqua-theme"]')=='dark',label+' theme storage write');p.evaluate('cat="الكل";onlyFav=false;query="";location.hash="shop"');p.wait_for_selector('#cards .card');p.screenshot(path=str(report/f'rc4-{label}-dark-mobile.png'),full_page=False);p.locator('#theme').click();p.set_viewport_size({'width':1440,'height':900});p.evaluate('location.hash="home"');p.wait_for_selector('.homehero');p.screenshot(path=str(report/f'rc4-{label}-home-desktop.png'),full_page=False);p.evaluate('location.hash="shop"');p.wait_for_selector('#cards .card');p.screenshot(path=str(report/f'rc4-{label}-shop-desktop.png'),full_page=False);check(not errors,label+' zero JS errors: '+str(errors));p.close()
 b.close()
assets=public or root/'public'
cat=json.loads((assets/'catalog.json').read_text())
check(all((assets/v.lstrip('/')).is_file() for p in cat for v in p['previews'].values()),f'{sum(len(p["previews"]) for p in cat)} catalog preview files exist')
check(not any(x.suffix in ('.zip','.xlsx','.sqlite3','.py','.env') for x in assets.rglob('*') if x.is_file()),'no private product archives or server files in public assets')
if public:
 check('/api/' not in (public/'index.html').read_text(),'static preview has no API calls')
(report/'rc4-ui-tests.log').write_text('\n'.join(log)+'\n')
