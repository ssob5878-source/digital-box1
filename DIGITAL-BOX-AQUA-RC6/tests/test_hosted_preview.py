import json, re, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from hosted_preview import application
class Preview(unittest.TestCase):
    def call(self,path,method="GET"):
        result={}
        def start(status,headers): result["status"]=status;result["headers"]=dict(headers)
        body=b"".join(application({"PATH_INFO":path,"REQUEST_METHOD":method},start))
        return result,body
    def test_sar_offers_without_checkout(self):
        r,b=self.call("/")
        self.assertEqual(r["status"],"200 OK")
        html=b.decode()
        for route in ("/index.html", "/offers.html"):
            self.assertEqual(self.call(route)[1], b)
        for slug, price in {"launch":25,"personal-finance-system":29,"smart-business-dashboard":39,
                            "ai-business-assistant-kit":45,"complete":99}.items():
            match=re.search(fr'data-offer="{slug}">(.*?)(?=data-offer=|$)', html, re.S)
            self.assertIsNotNone(match)
            self.assertIn(f'data-price-sar="{price}" value="{price}">{price} ر.س</data>', match.group(1))
        self.assertEqual(html.count('data-price-sar='), 5)
        complete=re.search(r'<details>(.*?)</details>',html,re.S).group(1)
        self.assertEqual(complete.count('<li>'), 15)
        self.assertIn("هدية مجانية مع أي طلب",html)
        self.assertIn("الدفع الإلكتروني مقفل",html)
        self.assertIn("© 2026 Saeed pro. جميع الحقوق محفوظة. يُمنع النسخ أو إعادة البيع أو التوزيع دون إذن خطي.", re.sub(r"<[^>]*>", "", html))
        self.assertIn("حزم رقمية متكاملة تُصنع لتعمل فوراً", re.sub(r"<[^>]*>", "", html))
        self.assertIn('href="#products">تصفح المنتجات الرقمية</a>',html)
        self.assertIn('href="/10-arabic-ai-prompts.pdf">معاينة العينة المجانية</a>',html)
        self.assertIn("--black:#0d0c0b",html)
        self.assertIn("--gold:#f1c76d",html)
        self.assertNotRegex(html, r'<(?:form|script|input)\b|/api/|product\.zip')
        ids=set(re.findall(r'\bid="([^"]+)"',html))
        destinations=set(re.findall(r'\bhref="([^"]+)"',html))
        self.assertEqual(destinations, {"/", "#products", "#complete", "/10-arabic-ai-prompts.pdf"})
        for href in destinations:
            if href.startswith("#"):
                self.assertIn(href[1:], ids)
            else:
                self.assertEqual(self.call(href)[0]["status"],"200 OK")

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
