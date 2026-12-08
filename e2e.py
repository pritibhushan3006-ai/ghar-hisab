"""End-to-end + accessibility + security checks in a real browser.
Run: pip install playwright && playwright install chromium && python3 tests/e2e.py"""
import http.server, threading, os, functools, sys
from playwright.sync_api import sync_playwright

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
handler = functools.partial(Quiet, directory=root)
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/index.html"
errors, passed = [], 0

def check(cond, msg):
    global passed
    if not cond:
        print("FAIL:", msg); sys.exit(1)
    passed += 1

with sync_playwright() as p:
    b = p.chromium.launch()
    for loc in ("en-US", "hi-IN"):
        pg = b.new_context(viewport={"width": 360, "height": 780}, locale=loc).new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append(m.text) if m.type in ("error", "warning") else None)
        pg.goto(URL)
        # --- accessibility ---
        check(pg.evaluate("[...document.querySelectorAll('input,select,textarea')].every(e=>e.labels.length||e.getAttribute('aria-label'))"), "every field has a label")
        check(pg.evaluate("[...document.querySelectorAll('button')].every(b=>b.textContent.trim()||b.getAttribute('aria-label'))"), "every button has a name")
        check(pg.evaluate("document.querySelectorAll('[role=tab]').length==4 && document.querySelectorAll('[role=tabpanel]').length==4"), "tabs and panels")
        check(pg.evaluate("document.documentElement.lang") == ("hi" if loc == "hi-IN" else "en"), "html lang follows language")
        pg.focus("#tab-u"); pg.keyboard.press("ArrowRight")
        check(pg.get_attribute("#tab-k", "aria-selected") == "true", "arrow keys switch tabs")
        pg.click("#tab-u")
        # --- security ---
        check(pg.evaluate("!document.querySelector('[style]')"), "no inline styles (CSP-safe)")
        pg.fill("#un", "<img src=x onerror=alert(1)>"); pg.fill("#ua", "1"); pg.click("#ug")
        check(pg.eval_on_selector_all("#ul img", "e=>e.length") == 0, "XSS payload is escaped")
        pg.evaluate("localStorage.clear()"); pg.reload()
        # --- udhaar flow: overdue banner, balance, settle ---
        pg.fill("#un", "Gauri"); pg.fill("#up", "98765 43210"); pg.fill("#ua", "900"); pg.fill("#ud", "2020-01-01"); pg.click("#ug")
        check("900" in pg.inner_text("#al"), "overdue banner shows amount")
        check(pg.get_attribute("#al a.btn", "href").startswith("https://wa.me/919876543210?text="), "WhatsApp link targets her number")
        check(pg.get_attribute("#al a.btn", "rel") == "noopener", "external link has rel=noopener")
        pg.fill("#un", "gauri"); pg.fill("#ua", "900"); pg.click("#ut")
        check(pg.inner_html("#al") == "", "banner clears once settled")
        check(pg.eval_on_selector_all("#ul .card", "e=>e.length") == 1, "same name (any case) is one person")
        # validation
        pg.fill("#un", ""); pg.fill("#ua", "5"); pg.click("#ug"); check(pg.inner_text("#ue") != "", "empty name rejected")
        pg.fill("#un", "X"); pg.fill("#ua", "-5"); pg.click("#ug"); check(pg.inner_text("#ue") != "", "negative amount rejected")
        pg.fill("#ua", "5"); pg.fill("#up", "123"); pg.click("#ug"); check(pg.inner_text("#ue") != "", "bad phone rejected")
        # --- two-tap delete keeps the history open ---
        pg.fill("#up", ""); pg.fill("#un", "Ramesh"); pg.fill("#ua", "50"); pg.click("#ug")
        pg.locator("#ul details summary").last.click(); pg.locator("[data-dt]").last.click()
        check(pg.locator("[data-dt]").last.is_visible(), "history stays open after first delete tap")
        pg.locator("[data-dt]").last.click()
        # --- expenses & split ---
        pg.click("#tab-k"); pg.fill("#ka", "120.5"); pg.click("#kadd")
        check("120.5" in pg.inner_text("#kt"), "expense total")
        check(pg.eval_on_selector_all("progress.bar", "e=>e.length") == 1, "category bar rendered")
        pg.click("#tab-s"); pg.fill("#sb", "1000"); pg.fill("#sp", "3")
        check("333.33" in pg.inner_text("#sr") and "1,002" in pg.inner_text("#sx"), "split with round-up")
        pg.fill("#sp", "0"); check(pg.inner_text("#se") != "", "split rejects 0 people")
        # --- backup round trip ---
        pg.click("#tab-b"); pg.click("#bshow"); data = pg.input_value("#bt")
        pg.click("#bwipe"); pg.click("#bwipe")
        pg.evaluate("v=>{document.getElementById('bt').value=v}", data); pg.click("#brest")
        pg.click("#tab-u"); check(pg.eval_on_selector_all("#ul .card", "e=>e.length") >= 1, "restore brings data back")
        pg.click("#tab-b"); pg.evaluate("document.getElementById('bt').value='garbage'"); pg.click("#brest")
        check(pg.inner_text("#be") != "", "garbage backup rejected")
        pg.reload(); check(pg.eval_on_selector_all("#ul .card", "e=>e.length") >= 1, "data persists after reload")
        check(not pg.evaluate("document.documentElement.scrollWidth>innerWidth"), "no horizontal scroll on 360px")
    # storage blocked: app must still work
    pg = b.new_context().new_page()
    pg.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})")
    pg.on("pageerror", lambda e: errors.append("blocked-mode: " + str(e)))
    pg.goto(URL); pg.fill("#un", "A"); pg.fill("#ua", "5"); pg.click("#ug")
    check(pg.eval_on_selector_all("#ul .card", "e=>e.length") == 1 and not pg.eval_on_selector("#warn", "e=>e.classList.contains('hide')"), "works with storage blocked, shows warning")
    b.close()
check(not errors, f"no console/page/CSP errors: {errors}")
print(f"E2E OK: {passed} checks passed")
