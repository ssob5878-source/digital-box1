import io, json, os, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from hosted_preview import application
class Preview(unittest.TestCase):
    def call(self,path,method="GET"):
        result={}
        def start(status,headers): result["status"]=status;result["headers"]=dict(headers)
        body=b"".join(application({"PATH_INFO":path,"REQUEST_METHOD":method},start))
        return result,body
    def test_public_catalog_and_closed_commerce(self):
        r,b=self.call("/");self.assertEqual(r["status"],"200 OK");self.assertIn("معاينة مستضافة فقط".encode(),b)
        r,b=self.call("/api/catalog");self.assertEqual(json.loads(b),[])
        r,b=self.call("/healthz");self.assertFalse(json.loads(b)["sales_enabled"]);self.assertEqual(json.loads(b)["products"],0)
        self.assertEqual(json.loads(self.call("/catalog.json")[1]),[])
        self.assertEqual(self.call("/catalog.js")[1],b"const catalog = [];")
        html=self.call("/")[1].decode()
        self.assertNotIn("12 منتجًا رقميًا",html)
        self.assertNotIn("[products[1],products[0],products[2]]",html)
        self.assertIn("0 خدمات متاحة",html)
        self.assertIn("أقسام الخدمات المخطط لها",html)
        self.assertIn("لا توجد خدمات معتمدة للطلب حاليًا",html)
        self.assertNotIn("<form",html)
        self.assertEqual(self.call("/index.html")[1],self.call("/")[1])
        self.assertEqual(json.loads(self.call("/api/services")[1]),[])
        self.assertTrue(self.call("/api/services","POST")[0]["status"].startswith("503"))
        for slug in ("ai","biz","brand","content","engineering","finance","focus","launch","store","study","web","workflow"):
            self.assertTrue(self.call("/previews/"+slug+"/sample.html")[0]["status"].startswith("404"))
        self.assertTrue(self.call("/10-arabic-ai-prompts.pdf")[0]["status"].startswith("404"))
        for p in ("//catalog.js","//catalog.json","//previews/ai/sample.html","/previews//ai/sample.html","/catalog.json/","//10-arabic-ai-prompts.pdf"):
            self.assertTrue(self.call(p)[0]["status"].startswith("404"))
        for p in ("/api/register","/api/checkout","/api/grant","/api/admin/confirm"):
            self.assertTrue(self.call(p,"POST")[0]["status"].startswith("503"))
        for p in ("/digital-products/ai/product.zip","/../digital-products/ai/product.zip","/.env","/server/app.py","/database/schema.sql"):
            self.assertTrue(self.call(p)[0]["status"].startswith("404"))
        self.assertTrue(self.call("/api/download/test")[0]["status"].startswith("503"))
if __name__=="__main__": unittest.main(verbosity=2)
