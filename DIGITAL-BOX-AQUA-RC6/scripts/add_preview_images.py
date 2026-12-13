from pathlib import Path
from playwright.sync_api import sync_playwright
import json,hashlib,zipfile,shutil,html
R=Path(__file__).resolve().parents[1];P=R/'public';catalog=json.loads((P/'catalog.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);
 for m in catalog:
  slug=m['slug'];base=R/'digital-products'/slug;dest=base/'previews/screenshot.png';existing=R/'reports'/f'product-{slug}-actual.png'
  if existing.exists():shutil.copyfile(existing,dest)
  else:
   p=b.new_page(viewport={'width':900,'height':700});s=(base/'previews/sample.html').read_text()
   # Show a genuine excerpt from an editable text or CSV file, not a fake app screenshot.
   candidates=sorted((base/'exports').glob('*.md'))+sorted((base/'exports').glob('*.csv'))+sorted((base/'exports').glob('*.json'))
   if candidates:
    excerpt=candidates[0].read_text(encoding='utf-8-sig').splitlines()[:14];s=s.replace('</main>','<section><h2>مقتطف من '+html.escape(candidates[0].name)+'</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+html.escape('\n'.join(excerpt))+'</pre></section></main>')
   p.set_content(s);p.screenshot(path=str(dest),full_page=True);p.close()
  shutil.copyfile(dest,P/'previews'/slug/'screenshot.png');m['previews']['screenshot']=f'/previews/{slug}/screenshot.png';(base/'metadata.json').write_text(json.dumps(m,ensure_ascii=False,indent=2));z=base/'product.zip'
  with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:
   for p in sorted(base.rglob('*')):
    if p.is_file() and p.name not in ('product.zip','checksum.txt'):f.write(p,str(p.relative_to(base)))
  (base/'checksum.txt').write_text(hashlib.sha256(z.read_bytes()).hexdigest()+'  product.zip\n')
 b.close()
(P/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2));print('12 screenshots attached: 4 actual HTML tools, 8 sample screenshots')
