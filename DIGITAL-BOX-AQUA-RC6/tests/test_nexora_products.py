import hashlib
import io
import json
import unittest
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = {
    'ai-business-assistant-kit': (0, 2, 0),
    'smart-business-dashboard': (4, 2, 15),
    'personal-finance-system': (4, 2, 10),
}
COPY = '© 2026 Saeed pro. جميع الحقوق محفوظة. يُمنع النسخ أو إعادة البيع أو التوزيع دون إذن خطي.'
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}


class NexoraProducts(unittest.TestCase):
    def test_catalog_and_private_packages(self):
        catalog = json.loads((ROOT / 'public/catalog.json').read_text())
        script = (ROOT / 'public/catalog.js').read_text().strip()
        self.assertEqual(catalog, json.loads(script.removeprefix('const catalog = ').removesuffix(';')))
        by_slug = {p['slug']: p for p in catalog}
        self.assertEqual(len(by_slug), len(catalog))
        for slug, (workbooks, pdfs, sheets) in EXPECTED.items():
            with self.subTest(slug=slug):
                folder = ROOT / 'digital-products' / slug
                self.assertEqual(by_slug[slug], json.loads((folder / 'metadata.json').read_text()))
                self.assertEqual(by_slug[slug]['status'], 'staging_review')
                self.assertFalse(list((ROOT / 'public/previews' / slug).glob('*.zip')))
                for url in by_slug[slug]['previews'].values():
                    self.assertTrue((ROOT / 'public' / url.lstrip('/')).is_file())
                preview = ROOT / 'public' / by_slug[slug]['previews']['sample'].lstrip('/')
                self.assertIn(f'<footer>{COPY}</footer>', preview.read_text())
                archive = (folder / 'product.zip').read_bytes()
                self.assertEqual((folder / 'checksum.txt').read_text().split(),
                                 [hashlib.sha256(archive).hexdigest(), 'product.zip'])
                with zipfile.ZipFile(io.BytesIO(archive)) as product:
                    self.assertIsNone(product.testzip())
                    self.assertEqual(len(product.namelist()), len(set(product.namelist())))
                    manifest = product.read('manifest.json')
                    self.assertEqual(manifest, (folder / 'manifest.json').read_bytes())
                    entries = json.loads(manifest)['files']
                    self.assertEqual({e['path'] for e in entries} | {'manifest.json'}, set(product.namelist()))
                    for entry in entries:
                        path = Path(entry['path'])
                        self.assertFalse(path.is_absolute())
                        self.assertNotIn('..', path.parts)
                        data = product.read(entry['path'])
                        self.assertEqual((len(data), hashlib.sha256(data).hexdigest()),
                                         (entry['bytes'], entry['sha256']))
                    self.assertTrue(set(by_slug[slug]['contents']) <= set(product.namelist()))
                    self.assertIn(COPY, product.read('LICENSE.txt').decode())
                    self.assertIn(COPY, product.read('LICENSE_GUIDE.md').decode())
                    pdf_files = [name for name in product.namelist() if name.endswith('.pdf')]
                    self.assertEqual(len(pdf_files), pdfs)
                    for name in pdf_files:
                        self.assertTrue(product.read(name).startswith(b'%PDF-'))
                    xlsx_files = [name for name in product.namelist() if name.endswith('.xlsx')]
                    self.assertEqual(len(xlsx_files), workbooks)
                    for name in xlsx_files:
                        self.check_workbook(product.read(name), sheets)

    def check_workbook(self, data, expected_sheets):
        with zipfile.ZipFile(io.BytesIO(data)) as workbook:
            self.assertIsNone(workbook.testzip())
            sheets = [name for name in workbook.namelist()
                      if name.startswith('xl/worksheets/sheet') and name.endswith('.xml')]
            self.assertEqual(len(sheets), expected_sheets)
            count = 0
            for name in sheets:
                sheet = ET.fromstring(workbook.read(name))
                self.assertEqual(sheet.find('m:sheetViews/m:sheetView', NS).get('rightToLeft'), '1')
                footers = sheet.findall('m:headerFooter/*', NS)
                self.assertTrue(any(COPY in (footer.text or '') for footer in footers), name)
                for cell in sheet.findall('.//m:c', NS):
                    if cell.find('m:f', NS) is not None:
                        count += 1
                        self.assertNotEqual(cell.get('t'), 'e', (name, cell.get('r')))
                        self.assertIsNotNone(cell.find('m:v', NS), (name, cell.get('r')))
            self.assertGreater(count, 0)


if __name__ == '__main__':
    unittest.main(verbosity=2)
