import hashlib, json, struct, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from hosted_preview import ORIGINAL, PRODUCT_COVERS, application
class Preview(unittest.TestCase):
    def call(self,path,method="GET"):
        result={}
        def start(status,headers): result["status"]=status;result["headers"]=dict(headers)
        body=b"".join(application({"PATH_INFO":path,"REQUEST_METHOD":method},start))
        return result,body
    def test_archived_frontend_files_remain_byte_identical(self):
        manifest=json.loads((ORIGINAL/"archive-source.sha256.json").read_text())
        expected={"index.html","tsconfig.json","public/FREE-SAMPLE.pdf"}
        for folder in ("src","public/assets/aistudio"):
            expected.update(p.relative_to(ORIGINAL).as_posix() for p in (ORIGINAL/folder).rglob("*") if p.is_file())
        self.assertEqual(set(manifest) | {p.lstrip("/") for p in PRODUCT_COVERS},expected)
        for name, sha in manifest.items():
            self.assertEqual(hashlib.sha256((ORIGINAL/name).read_bytes()).hexdigest(),sha,name)

    def test_original_storefront_with_sar_offers_and_locked_checkout(self):
        r,b=self.call("/")
        self.assertEqual(r["status"],"200 OK")
        html=b.decode()
        for route in ("/index.html", "/offers.html"):
            self.assertEqual(self.call(route)[1], b)
        self.assertIn('lang="ar" dir="rtl"',html)
        self.assertIn('<div id="root"></div>',html)
        self.assertIn('src="/assets/original-store.js"',html)
        self.assertIn('href="/assets/original-store.css"',html)
        self.assertIn("form-action 'none'",r["headers"]["Content-Security-Policy"])
        j,js=self.call("/assets/original-store.js")
        self.assertEqual(j["status"],"200 OK")
        self.assertIn("javascript",j["headers"]["Content-Type"])
        for t in ("25 ر.س","29 ر.س","39 ر.س","45 ر.س","99 ر.س","هدية مجانية مع أي طلب",
                  "© 2026 Saeed pro.","تصفح المنتجات الرقمية","معاينة العينة المجانية"):
            self.assertIn(t,js.decode())
        css,_=self.call("/assets/original-store.css")
        self.assertIn("text/css",css["headers"]["Content-Type"])
        for route in ("/src/assets/images/hero_slide_digital_box_1797582065228.jpg",
                      "/assets/aistudio/image_19bfcf8_3c4b0600.jpg"):
            im,body=self.call(route)
            self.assertEqual(im["status"],"200 OK")
            self.assertEqual(im["headers"]["Content-Type"],"image/jpeg")
            self.assertTrue(body.startswith(b"\xff\xd8"))
        for route in ("/src/App.tsx","/assets/no-such-file.jpg","/original-ui/index.html","/FREE-SAMPLE.pdf"):
            self.assertTrue(self.call(route)[0]["status"].startswith("404"))

    def test_saudi_order_help_and_standalone_guide_preview(self):
        _, bundled=self.call("/assets/original-store.js")
        script=bundled.decode()
        for label in (
            "تحويل بنكي سعودي محلي", "تأكيد التحويل يدويًا", "وسائل التحصيل داخل اليمن",
            "عينة مجانية من دليل التجارة الرقمية", "العودة إلى المتجر", "ابحث باسم الحزمة",
        ):
            self.assertTrue(label in script,f"Missing storefront label: {label}")
        self.assertFalse("DIGITAL COMMERCE PRO)..." in script)

    def test_guide_order_and_saudi_collection_are_present(self):
        _, bundled=self.call("/assets/original-store.js")
        script=bundled.decode()
        for label in (
            "dcp-final-package-v3", "دليل «التجارة الرقمية الاحترافية»",
            "يُحدَّد السعر يدويًا عبر واتساب",
            "تحويل بنكي سعودي محلي (تأكيد يدوي عبر واتساب)",
        ):
            self.assertTrue(label in script,f"Missing manual order label: {label}")

    def test_product_covers_are_public_but_other_pngs_are_not(self):
        self.assertEqual(len(PRODUCT_COVERS),6)
        _, bundle=self.call("/assets/original-store.js")
        for path in PRODUCT_COVERS:
            with self.subTest(path=path):
                result, body=self.call(path)
                self.assertEqual(result["status"],"200 OK")
                self.assertEqual(result["headers"]["Content-Type"],"image/png")
                self.assertTrue(body.startswith(b"\x89PNG\r\n\x1a\n"))
                self.assertEqual(body,(ORIGINAL/path.lstrip("/")).read_bytes())
                self.assertIn(path.encode(),bundle)
                self.assertTrue(any(
                    f"driveFileKey:{quote}{Path(path).stem.removeprefix('cover-')}{quote},imageUrl:{quote}{path}{quote}".encode() in bundle
                    for quote in map(chr, (34, 39, 96))
                ), f"Incorrect driveFileKey or imageUrl: {path}")
        self.assertTrue(self.call("/src/assets/images/unlisted.png")[0]["status"].startswith("404"))

    def test_pwa_install_resources(self):
        result, html=self.call("/")
        self.assertEqual(result["status"],"200 OK")
        for link in (b'rel="manifest" href="/manifest.webmanifest"', b'href="/icon-192.png"',
                     b'href="/apple-touch-icon.png"', b'src="/pwa-register.js" defer'):
            self.assertTrue(link in html,link)
        result, body=self.call("/manifest.webmanifest")
        self.assertEqual(result["status"],"200 OK")
        self.assertEqual(result["headers"]["Content-Type"],"application/manifest+json")
        manifest=json.loads(body)
        self.assertEqual({k:manifest[k] for k in ("name","display","dir","background_color","start_url","scope")},
                         {"name":"ديجيتال بوكس","display":"standalone","dir":"rtl","background_color":"#0B0B0D","start_url":"/","scope":"/"})
        self.assertEqual({i["src"]:i["sizes"] for i in manifest["icons"]},
                         {"/icon-192.png":"192x192","/icon-512.png":"512x512"})
        for path, size in (("/icon-192.png",192),("/icon-512.png",512),("/apple-touch-icon.png",180)):
            result, body=self.call(path)
            self.assertEqual(result["status"],"200 OK")
            self.assertEqual(result["headers"]["Content-Type"],"image/png")
            self.assertEqual(body[:8],b"\x89PNG\r\n\x1a\n")
            self.assertEqual(struct.unpack(">II",body[16:24]),(size,size))
        for path in ("/pwa-register.js","/sw.js"):
            result, _=self.call(path)
            self.assertEqual(result["status"],"200 OK")
            self.assertIn("javascript",result["headers"]["Content-Type"])
        self.assertTrue(self.call("/other.webmanifest")[0]["status"].startswith("404"))

    def test_public_catalog_and_closed_commerce(self):
        r,b=self.call("/api/catalog");self.assertEqual(json.loads(b),[])
        r,b=self.call("/healthz");self.assertFalse(json.loads(b)["sales_enabled"]);self.assertEqual(json.loads(b)["products"],0)
        self.assertEqual(json.loads(self.call("/catalog.json")[1]),[])
        self.assertEqual(self.call("/catalog.js")[1],b"const catalog = [];")
        for slug in ("ai","biz","brand","content","engineering","finance","focus","launch","store","study","web","workflow",
                     "ai-business-assistant-kit","smart-business-dashboard","personal-finance-system"):
            self.assertTrue(self.call("/previews/"+slug+"/sample.html")[0]["status"].startswith("404"))
        sample, file_bytes=self.call("/10-arabic-ai-prompts.pdf")
        self.assertEqual(sample["status"], "200 OK")
        self.assertEqual(sample["headers"]["Content-Type"], "application/pdf")
        self.assertTrue(file_bytes.startswith(b"%PDF-"))
        for p in ("//catalog.js","//catalog.json","//previews/ai/sample.html","/previews//ai/sample.html","/catalog.json/","//10-arabic-ai-prompts.pdf"):
            self.assertTrue(self.call(p)[0]["status"].startswith("404"))
        for p in ("/api/register","/api/checkout","/api/grant","/api/admin/confirm"):
            self.assertTrue(self.call(p,"POST")[0]["status"].startswith("503"))
        for p in ("/digital-products/ai/product.zip","/../digital-products/ai/product.zip","/.env","/server/app.py","/database/schema.sql"):
            self.assertTrue(self.call(p)[0]["status"].startswith("404"))
        self.assertTrue(self.call("/api/download/test")[0]["status"].startswith("503"))
if __name__=="__main__": unittest.main(verbosity=2)
