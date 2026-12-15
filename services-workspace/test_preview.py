from pathlib import Path
from html.parser import HTMLParser
import re
root=Path(__file__).resolve().parent
html=(root/'preview.html').read_text()
class Audit(HTMLParser):
    def __init__(self): super().__init__(); self.ids=set(); self.anchors=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        assert tag not in ('form','iframe'), tag
        if 'id' in a: self.ids.add(a['id'])
        if tag=='a':
            assert a['href'].startswith('#')
            self.anchors.append(a['href'][1:])
        assert not any(k in a and a[k].startswith(('http://','https://')) for k in ('src','href'))
p=Audit(); p.feed(html); assert set(p.anchors)<=p.ids
assert '0 خدمات متاحة' in html and 'لا توجد خدمات معتمدة للطلب حاليًا' in html
assert 'dbx-services-theme' in html and 'لا طلبات أو دفع حقيقي' in html
assert len(list((root/'roles').glob('*.md')))==5
print('Services private preview static checks passed; not a browser or independent audit.')
