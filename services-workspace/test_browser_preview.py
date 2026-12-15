from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=root.parent/'services-review-output'
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width,height in [(320,780),(390,844),(1280,900)]:
        page=browser.new_page(viewport={'width':width,'height':height})
        errors=[]; network=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: network.append(r.url))
        page.goto((root/'preview.html').as_uri())
        assert page.locator('html').get_attribute('dir')=='rtl'
        assert page.locator('#serviceCount').inner_text()=='0 خدمات متاحة'
        assert page.locator('form,input[type=file],iframe').count()==0
        assert page.locator('.svc-category').count()==3
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for link in page.locator('nav a').all():
            link.click()
            assert page.locator(link.get_attribute('href')).is_visible()
        page.get_by_text('هل يمكنني طلب خدمة الآن؟',exact=True).click()
        assert page.locator('details').first.get_attribute('open') is not None
        page.locator('#theme').click()
        assert page.locator('body').evaluate("(e)=>e.classList.contains('dark')")
        page.reload()
        assert page.locator('body').evaluate("(e)=>e.classList.contains('dark')")
        page.screenshot(path=str(out/f'preview-{width}-dark.png'),full_page=True)
        page.locator('#theme').click()
        page.screenshot(path=str(out/f'preview-{width}-light.png'),full_page=True)
        assert not errors,errors
        assert not [x for x in network if x.startswith(('http:','https:'))],network
        page.close()
    browser.close()
(out/'QA.txt').write_text('Chromium 320/390/1280: navigation, theme persistence, FAQ, zero services, no form/network, viewport width passed. Physical mobile and independent sign-off not performed.\n')
