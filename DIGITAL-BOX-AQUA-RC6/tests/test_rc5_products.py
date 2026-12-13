from pathlib import Path
import json,html,base64,xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]; D=R/'digital-products'; log=[]
def check(condition,desc):
 assert condition,desc
 log.append('PASS '+desc); print(log[-1],flush=True)
def get(slug,name):return (D/slug/'exports'/name).read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':900,'height':720},accept_downloads=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 def show(s):
  page.goto('about:blank');page.set_content(s.replace('<head>','<head><script>if(!window.__memory){window.__memory={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__memory[k]??null,setItem:(k,v)=>{window.__memory[k]=String(v)}}});}</script>',1));
 show(get('focus','focus.html'));page.fill('#task','مراجعة الفواتير');page.fill('#due','2020-01-01');page.locator('#taskform button').click();check(page.locator('#late').inner_text()=='1','focus overdue');page.locator('#list input').check();check(page.locator('#done').inner_text()=='1 / 1','focus task completion');page.fill('#habit','قراءة');page.locator('#habitform button').click();page.locator('#habits input').check();check(page.locator('#hc').inner_text()=='1 / 1','focus habit completion');page.fill('#day','2020-01-01');check(not page.locator('#habits input').is_checked(),'focus separate habit dates');page.locator('#habits input').check();page.fill('#day',page.evaluate('today()'));check(page.locator('#habits input').is_checked(),'focus today unchanged');page.select_option('#filter','late');check(page.locator('#list input').count()==0,'focus filter');page.select_option('#filter','all');
 with page.expect_download() as ev:page.click('#export')
 data=json.loads(Path(ev.value.path()).read_text());check(len(data['tasks'])==1 and len(data['habits'][0]['days'])==2,'focus JSON export');page.locator('#import').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':json.dumps(data).encode()});page.wait_for_function('document.querySelector("#msg").textContent==="تم الحفظ محليًا"');check(page.locator('#done').inner_text()=='1 / 1','focus valid import');page.locator('#import').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"tasks":[null],"habits":[]}'});page.wait_for_function('document.querySelector("#msg").textContent.includes("غير صالح")');check(page.locator('#done').inner_text()=='1 / 1','focus invalid import preserves data');page.screenshot(path=str(D/'focus/previews/screenshot.png'),full_page=True)
 show(get('engineering','calculator.html'));cases=[('ohm',12,6,'2 A'),('power',12,0,'0 W'),('pressure',100,.02,'5000 Pa'),('speed',60,10,'6 m/s'),('torque',20,.5,'10 N·m'),('density',2,.001,'2000 kg/m³'),('flow',.02,3,'0.06 m³/s'),('energy',100,60,'6000 J')]
 for kind,a,c,out in cases:
  page.select_option('#kind',kind);page.fill('#a',str(a));page.fill('#b',str(c));page.locator('#form button').click();check(page.locator('#out').inner_text()==out,'engineering '+kind)
 page.select_option('#kind','ohm');page.fill('#a','12');page.fill('#b','0');page.locator('#form button').click();check('غير صالحة' in page.locator('#out').inner_text(),'engineering zero denominator');page.fill('#b','6');page.locator('#form button').click();page.screenshot(path=str(D/'engineering/previews/screenshot.png'),full_page=True)
 show(get('web','index.html'));page.click('#lang');check(page.locator('html').get_attribute('dir')=='ltr' and page.locator('header h1').inner_text()=='Business Studio','web English LTR');page.fill('#n','Test');page.fill('#email','demo@example.test');page.fill('#m','Test draft');page.locator('#contactform button').click();check('no message sent' in page.locator('#out').inner_text(),'web local-only form');
 with page.expect_download() as ev:page.click('#download')
 check(json.loads(Path(ev.value.path()).read_text())['email']=='demo@example.test','web draft download');page.click('#lang');check(page.locator('html').get_attribute('dir')=='rtl','web Arabic RTL');page.set_viewport_size({'width':390,'height':844});check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'web mobile no overflow');page.set_viewport_size({'width':900,'height':720});page.screenshot(path=str(D/'web/previews/screenshot.png'),full_page=True)
 # Capture genuine excerpts and editable vector content, not mock application screenshots.
 for slug,name in [('ai','prompts.json'),('workflow','playbook.json')]:
  data=json.loads(get(slug,name));check(len(data)==(32 if slug=='ai' else 8),slug+' original item count');shown=data[0];show('<html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>body{font:18px/1.8 Tahoma,Arial;color:#103c48;background:#f5fbfc;padding:32px}article{background:white;padding:24px;border:1px solid #82cdd2;border-radius:16px}dt{font-weight:bold}dd{margin:0 0 10px}</style></head><article><small>DIGITAL BOX / مقتطف فعلي من '+name+'</small><h1>'+html.escape(shown.get('title',shown.get('name','')))+'</h1><dl>'+''.join('<dt>'+html.escape(k)+'</dt><dd>'+html.escape(str(v))+'</dd>' for k,v in shown.items())+'</dl></article></html>');page.screenshot(path=str(D/slug/'previews/screenshot.png'),full_page=True)
 for slug in ['brand','content']:
  files=sorted((D/slug/'exports').glob('*.svg'));check(len(files)==(8 if slug=='brand' else 12),slug+' SVG count');imgs=[]
  for f in files:
   tree=ET.parse(f);check(tree.getroot().tag.endswith('svg'),f'{slug}/{f.name} valid XML');imgs.append('<figure><img style="width:100%;height:220px;object-fit:contain" src="data:image/svg+xml;base64,'+base64.b64encode(f.read_bytes()).decode()+'"><figcaption>'+f.name+'</figcaption></figure>')
  show('<html><head><meta charset="utf-8"><style>body{font:16px Arial;color:#103c48;background:#f5fbfc;padding:24px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}figure{margin:0;background:white;padding:8px;border:1px solid #d9f3f4;text-align:center}</style></head><h1>DIGITAL BOX / '+slug+' · Actual editable assets</h1><div class="grid">'+''.join(imgs)+'</div></html>');check(page.locator('img').evaluate_all('(els)=>els.every(e=>e.complete&&e.naturalWidth>0)'),slug+' all SVGs render');page.screenshot(path=str(D/slug/'previews/screenshot.png'),full_page=True)
 check(not errors,'no JavaScript errors: '+str(errors));b.close()
(R/'reports/rc5-product-tests.log').write_text('\n'.join(log)+'\n',encoding='utf8')
print(len(log),'checks passed')
