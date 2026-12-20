"""Read-only hosted preview; never starts or relaxes the RC6 local server."""
import json, os, mimetypes
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUBLIC=(ROOT/"public").resolve()
ORIGINAL=(ROOT/"original-ui").resolve()
PRODUCT_COVERS = frozenset({
    "/src/assets/images/cover-01-launch-box.png",
    "/src/assets/images/cover-02-personal-finance.png",
    "/src/assets/images/cover-03-smart-dashboard.png",
    "/src/assets/images/cover-04-ai-assistant.png",
    "/src/assets/images/cover-05-full-bundle-99.png",
    "/src/assets/images/cover-00-free-productivity-gift.png",
})

STORE_ASSETS={
    "/assets/original-store.js": ("generated/assets/original-store.js","text/javascript; charset=utf-8"),
    "/assets/original-store.css": ("generated/assets/original-store.css","text/css; charset=utf-8"),
}
PWA_ASSETS={
    "/manifest.webmanifest":"application/manifest+json",
    "/icon-192.png":"image/png",
    "/icon-512.png":"image/png",
    "/apple-touch-icon.png":"image/png",
    "/pwa-register.js":"text/javascript; charset=utf-8",
    "/sw.js":"text/javascript; charset=utf-8",
}
# Explicit release allowlist; draft products stay private.
APPROVED_SLUGS=frozenset()
SOURCE_CATALOG=json.loads((PUBLIC/"catalog.json").read_text(encoding="utf-8"))
CAT=[p for p in SOURCE_CATALOG if p["slug"] in APPROVED_SLUGS]
CAT_SLUGS=frozenset(p["slug"] for p in CAT)
RELEASE=os.getenv("RENDER_GIT_COMMIT","local-preview")
def response(start,status,data,mime="application/json; charset=utf-8"):
    if isinstance(data,dict) or isinstance(data,list): data=json.dumps(data,ensure_ascii=False).encode()
    if isinstance(data,str): data=data.encode()
    # The imported layout uses Google Fonts and React-managed style attributes.
    policy=("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; "
            "frame-ancestors 'none'; base-uri 'self'; form-action 'none'")
    start(status,[("Content-Type",mime),("Content-Length",str(len(data))),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("X-Frame-Options","DENY"),("Referrer-Policy","no-referrer"),("X-Robots-Tag","noindex, nofollow"),("Content-Security-Policy",policy)])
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
    if p.startswith("/api/"): return response(start,"503 Service Unavailable",{"error":"Preview only. Private commerce not enabled."})
    # Never expose the imported TSX source, the archive-only PDF, or product ZIPs.
    if "\\" in p or "\x00" in p or any(x in (".","..") or x.startswith(".") for x in p.split("/") if x):
        return response(start,"404 Not Found",{"error":"Not found"})
    if p in ("/", "/index.html", "/offers.html"):
        return response(start,"200 OK",(ORIGINAL/"generated/index.html").read_bytes(),"text/html; charset=utf-8")
    if p in PWA_ASSETS:
        file=(PUBLIC/p.lstrip("/")).resolve()
        if not file.is_relative_to(PUBLIC) or not file.is_file():
            return response(start,"404 Not Found",{"error":"Not found"})
        return response(start,"200 OK",file.read_bytes(),PWA_ASSETS[p])
    asset=STORE_ASSETS.get(p)
    if p in PRODUCT_COVERS:
        asset=(p.lstrip("/"),"image/png")
    if p.endswith(".jpg") and p.count("/")==4 and p.startswith("/src/assets/images/"):
        asset=(p.lstrip("/"),"image/jpeg")
    if p.endswith(".jpg") and p.count("/")==3 and p.startswith("/assets/aistudio/"):
        asset=("public"+p,"image/jpeg")
    if asset:
        file=(ORIGINAL/asset[0]).resolve()
        if not file.is_relative_to(ORIGINAL) or not file.is_file():
            return response(start,"404 Not Found",{"error":"Not found"})
        return response(start,"200 OK",file.read_bytes(),asset[1])
    # Only the explicitly public asset directory can ever be served.
    try: f=(PUBLIC/(p.lstrip("/"))).resolve()
    except (ValueError,OSError): return response(start,"404 Not Found",{"error":"Not found"})
    if not f.is_relative_to(PUBLIC) or not f.is_file() or f.suffix.lower() not in {".html",".js",".json",".webp",".png",".jpg",".jpeg",".svg",".pdf",".css",".txt",".csv",".xlsx",".docx",".zip"}:
        return response(start,"404 Not Found",{"error":"Not found"})
    return response(start,"200 OK",f.read_bytes(),mimetypes.guess_type(f.name)[0] or "application/octet-stream")
