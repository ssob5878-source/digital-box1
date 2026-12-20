"""Read-only hosted preview; never starts or relaxes the RC6 local server."""
import json, os, mimetypes
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUBLIC=(ROOT/"public").resolve()
# Explicit release allowlist; draft products stay private.
APPROVED_SLUGS=frozenset()
SOURCE_CATALOG=json.loads((PUBLIC/"catalog.json").read_text(encoding="utf-8"))
CAT=[p for p in SOURCE_CATALOG if p["slug"] in APPROVED_SLUGS]
CAT_SLUGS=frozenset(p["slug"] for p in CAT)
RELEASE=os.getenv("RENDER_GIT_COMMIT","local-preview")
def response(start,status,data,mime="application/json; charset=utf-8"):
    if isinstance(data,dict) or isinstance(data,list): data=json.dumps(data,ensure_ascii=False).encode()
    if isinstance(data,str): data=data.encode()
    start(status,[("Content-Type",mime),("Content-Length",str(len(data))),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("X-Frame-Options","DENY"),("Referrer-Policy","no-referrer"),("X-Robots-Tag","noindex, nofollow"),("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")])
    return [data]
def application(env,start):
    p=env.get("PATH_INFO","/")
    if env.get("REQUEST_METHOD") not in ("GET","HEAD"):
        return response(start,"503 Service Unavailable",{"error":"Hosted preview only. Orders and payments disabled."})
    # Reject aliases before applying the public release allowlist.
    if not p.startswith("/") or "//" in p or (p!="/" and p.endswith("/")):
        return response(start,"404 Not Found",{"error":"Not found"})
    if p=="/healthz":
        db="not_configured"
        if os.getenv("DIGITAL_BOX_DATABASE_URL"):
            try:
                from postgres_catalog import connect
                with connect() as c:
                    n=c.execute("SELECT count(*) FROM digital_box.private_packages").fetchone()[0]
                db="connected" if n==len(SOURCE_CATALOG) else "incomplete"
            except Exception: db="unavailable"
        return response(start,"200 OK",{"status":"ok","release":RELEASE,"mode":"read-only-preview","database":db,"sales_enabled":False,"orders_enabled":False,"products":len(CAT)})
    if p=="/api/config": return response(start,"200 OK",{"test_mode":False,"sales_enabled":False,"orders_enabled":False,"currency":"USD"})
    if p=="/api/catalog": return response(start,"200 OK",CAT)
    if p=="/catalog.json": return response(start,"200 OK",CAT)
    if p=="/catalog.js": return response(start,"200 OK","const catalog = "+json.dumps(CAT,ensure_ascii=False)+";","application/javascript; charset=utf-8")
    if p.startswith("/previews/") and p.split("/")[2] not in CAT_SLUGS:
        return response(start,"404 Not Found",{"error":"Not found"})
    if not CAT and p=="/10-arabic-ai-prompts.pdf":
        return response(start,"404 Not Found",{"error":"Not found"})
    if p.startswith("/api/"): return response(start,"503 Service Unavailable",{"error":"Preview only. Private commerce not enabled."})
    # The hosted storefront is a static offer sheet, not the local test shop.
    if p in ("/", "/index.html", "/offers.html"):
        return response(start,"200 OK",(PUBLIC/"offers.html").read_bytes(),"text/html; charset=utf-8")
    # Only the explicitly public asset directory can ever be served.
    if "\\" in p or "\x00" in p or any(x in (".","..") or x.startswith(".") for x in p.split("/") if x):
        return response(start,"404 Not Found",{"error":"Not found"})
    try: f=(PUBLIC/(p.lstrip("/"))).resolve()
    except (ValueError,OSError): return response(start,"404 Not Found",{"error":"Not found"})
    if not f.is_relative_to(PUBLIC) or not f.is_file() or f.suffix.lower() not in {".html",".js",".json",".webp",".png",".jpg",".jpeg",".svg",".pdf",".css",".txt",".csv",".xlsx",".docx",".zip"}:
        return response(start,"404 Not Found",{"error":"Not found"})
    return response(start,"200 OK",f.read_bytes(),mimetypes.guess_type(f.name)[0] or "application/octet-stream")
