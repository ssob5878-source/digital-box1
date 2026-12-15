import json, zipfile, hashlib, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path("review/focus-1.2.0").resolve();out=Path("review-output").resolve();out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(); page=browser.new_page(viewport={"width":390,"height":844},accept_downloads=True);page.on("dialog",lambda d:d.accept())
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"exports/focus.html").as_uri());page.locator("#task").fill("مراجعة التقرير");page.locator("#taskform button").first.click()
    page.locator("#list input").check();page.get_by_role("button",name="تعديل",exact=True).click();page.locator("#task").fill("مراجعة التقرير النهائي");page.locator("#submitTask").click()
    assert "مراجعة التقرير النهائي" in page.locator("#list").inner_text();assert page.locator("#done").inner_text()=="1 / 1"
    page.locator("#habit").fill("قراءة");page.locator("#habitform button").click();page.locator("#day").fill("2026-12-01");page.locator("#habits input").check();assert page.locator("#hc").inner_text()=="1 / 1"
    page.locator("#day").fill("2026-12-02");assert page.locator("#hc").inner_text()=="0 / 1"
    with page.expect_download() as d: page.locator("#export").click()
    backup=out/"test-backup.json";d.value.save_as(str(backup))
    page.locator("#import").set_input_files(str(backup));assert "مراجعة التقرير النهائي" in page.locator("#list").inner_text()
    invalid=out/"invalid.json";invalid.write_text('{"tasks":[{"name":"bad","priority":"عالية","done":false,"due":123}],"habits":[]}',encoding="utf8")
    page.locator("#import").set_input_files(str(invalid));page.wait_for_function("document.getElementById('msg').textContent.includes('غير صالح')")
    assert "مراجعة التقرير النهائي" in page.locator("#list").inner_text()
    page.reload();assert "مراجعة التقرير النهائي" in page.locator("#list").inner_text()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=str(out/"actual-mobile.png"),full_page=True)
    page.set_viewport_size({"width":1280,"height":900});page.screenshot(path=str(out/"actual-desktop.png"),full_page=True)
    assert not errors,errors;browser.close()
backup.unlink();invalid.unlink()
package=out/"focus-1.2.0-review.zip"
with zipfile.ZipFile(package,"w",zipfile.ZIP_DEFLATED) as z:
    for path in sorted(root.rglob("*")):
        if path.is_file():z.write(path,path.relative_to(root))
    z.write(out/"actual-mobile.png","previews/screenshot.png")
with zipfile.ZipFile(package) as z: assert z.testzip() is None
(out/"SHA256.txt").write_text(hashlib.sha256(package.read_bytes()).hexdigest()+"  "+package.name+"\n")
(out/"QA.txt").write_text("Automated Chromium: edit, completion, historical habit date, export/import, invalid date rejection, reload, mobile width and real screenshots passed. Independent audit and physical device tests NOT performed. Not approved for sale.\n")
