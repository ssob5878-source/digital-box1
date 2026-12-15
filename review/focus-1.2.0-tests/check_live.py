import json, urllib.request, urllib.error
from pathlib import Path
base="https://digital-box-preview.onrender.com"
def get(path):
    req=urllib.request.Request(base+path,headers={"User-Agent":"DigitalBox-release-verification/1.0"})
    try:
        with urllib.request.urlopen(req,timeout=45) as r: return r.status,r.read()
    except urllib.error.HTTPError as e: return e.code,b""
out=[]
def check(path,expected,validate=lambda b: True):
    status,b=get(path); ok=status==expected and validate(b);out.append({"path":path,"status":status,"pass":ok}); print(out[-1],flush=True)
check("/healthz",200,lambda b: (lambda x:x["products"]==0 and x["sales_enabled"] is False and x["orders_enabled"] is False and x["release"]=="5413b88cf23b8034fc6a5beda4929d171fd37b0b")(json.loads(b)))
check("/api/catalog",200,lambda b:json.loads(b)==[])
check("/catalog.json",200,lambda b:json.loads(b)==[])
check("/catalog.js",200,lambda b:b.strip()==b"const catalog = [];")
check("/",200,lambda b:"لا توجد منتجات معتمدة حاليًا".encode() in b)
for slug in ("ai","biz","brand","content","engineering","finance","focus","launch","store","study","web","workflow"):
    for asset in ("sample.html","cover.svg","thumbnail.svg","screenshot.png"): check("/previews/"+slug+"/"+asset,404)
check("/10-arabic-ai-prompts.pdf",404)
check("/digital-products/focus/product.zip",404)
p=Path("review-output");p.mkdir(exist_ok=True);(p/"live-check.json").write_text(json.dumps(out,indent=2))
assert all(x["pass"] for x in out)
