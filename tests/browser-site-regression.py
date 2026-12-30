"""Public site behavior contract. Each case has a stable ID in the trace matrix.
Run from any directory: python tests/browser-site-regression.py.
Uses only checkout files, a loopback server and a fictional local record.
"""
import json
import os
import re
import sys
import tempfile
import threading
import traceback
import zipfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
LANGS = {
    "zh": ("全站目录", "主导航", "全站搜索", "无结果", "下载整站离线包"),
    "ja": ("サイトメニュー", "メインナビゲーション", "サイト内検索", "一致なし", "サイトを保存"),
    "en": ("Site menu", "Main navigation", "Search", "No results", "Download offline site"),
}
NEXT = {"zh": "日本語", "ja": "English", "en": "中文"}
PREFIX = {"zh": "汽车嵌入式", "ja": "車載組込み", "en": "Automotive"}
CASES = []


def case(id):
    def register(fn):
        CASES.append((id, fn))
        return fn
    return register


def serve(root):
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root))
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"


def open_home(page, url, lang="en", fragment=""):
    page.goto(f"{url}/index.html?lang={lang}{fragment}", wait_until="networkidle")
    expect(page.locator("html")).to_have_attribute("lang", lang)
    expect(page.locator("#directoryToggle")).to_be_visible()
    return page


def assert_language(page, lang):
    menu, nav, search, _, offline = LANGS[lang]
    expect(page.locator("html")).to_have_attribute("lang", lang)
    expect(page.locator("#lang")).to_have_text(NEXT[lang])
    expect(page.locator("#directoryToggle")).to_have_attribute("aria-label", menu)
    expect(page.locator("header nav")).to_have_attribute("aria-label", nav)
    expect(page.locator("#finder")).to_have_attribute("placeholder", re.compile("^" + search))
    expect(page.locator("#publicCopy")).to_have_text(offline)
    expect(page.locator(".intro h1")).to_contain_text(re.compile(PREFIX[lang], re.I))
    expect(page.locator("#busV15")).to_have_attribute("href", f"bus-diagnostics.html?lang={lang}")
    expect(page.locator("#directory a[data-open-log]")).to_have_attribute(
        "href", f"?tool=canoe&lang={lang}#bench"
    )


def directory(page):
    page.locator("#directoryToggle").click()
    expect(page.locator("#directory")).to_be_visible()
    expect(page.locator("#directoryToggle")).to_have_attribute("aria-expanded", "true")


def closed(page):
    expect(page.locator("#directory")).to_be_hidden()
    expect(page.locator("#directoryToggle")).to_have_attribute("aria-expanded", "false")


def search(page, value, action=None):
    page.locator("#finder").fill(value)
    if action is not None:
        hit = page.locator(f'#hits [data-act="{action}"]')
        expect(hit).to_be_visible()
        hit.click()


def hash_is(page, value):
    expect(page).to_have_url(re.compile(re.escape(value) + "$"))


def within_width(locator, width):
    box = locator.bounding_box()
    assert box and box["x"] >= -1 and box["x"] + box["width"] <= width + 1, box
    return box


@case("SITE-L01")
def three_language_cycle(page, url, tmp):
    open_home(page, url, "zh")
    for lang, next_lang in (("zh", "ja"), ("ja", "en"), ("en", "zh")):
        assert_language(page, lang)
        # One whole reload in each language verifies URL-based state restoration.
        open_home(page, url, lang)
        assert_language(page, lang)
        directory(page)
        page.locator("#lang").click()
        closed(page)
        assert_language(page, next_lang)
        page.reload(wait_until="networkidle")
        assert_language(page, next_lang)


@case("SITE-N01")
def menu_controls(page, url, tmp):
    open_home(page, url)
    closed(page)
    directory(page)
    page.keyboard.press("Escape")
    closed(page)
    expect(page.locator("#directoryToggle")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("#directory")).to_be_visible()
    page.locator("#directoryToggle").click()
    closed(page)
    directory(page)
    page.locator("#directory a").first.focus()
    page.locator("header .logo").focus()
    closed(page)
    directory(page)
    page.locator("header .logo").click()
    closed(page)


@case("SITE-N02")
def all_internal_destinations(page, url, tmp):
    open_home(page, url)
    directory(page)
    links = page.locator("#directory a, #portfolio .jump a, header nav > a")
    hrefs = links.evaluate_all("as=>as.map(a=>a.getAttribute('href'))")
    assert hrefs and all(hrefs)
    for href in hrefs:
        if href.startswith("#"):
            target = href[1:]
            # SWE links are handled by field.js route(), not static IDs.
            if re.fullmatch(r"SWE\.[1-6]", target) or target == "coverage":
                continue
            assert page.evaluate("(id)=>!!document.getElementById(id)", target), href
    page.locator('#directory a[href="#note1"]').click()
    hash_is(page, "#note1")
    expect(page.locator("#note1")).to_have_attribute("open", "")
    closed(page)
    page.locator("#directoryToggle").click()
    page.locator('#directory a[href="#finder"]').click()
    hash_is(page, "#finder")
    expect(page.locator("#finder")).to_be_focused()
    for stage in range(1, 7):
        open_home(page, url, "en", f"#SWE.{stage}")
        expect(page.locator("#panel")).to_be_visible()
        expect(page.locator("#panel h2")).to_contain_text(f"SWE.{stage}")
        expect(page.locator(f'#vm [data-act="s{stage-1}"]')).to_have_attribute("aria-expanded", "true")
    page.goto(url + "/swe.html?lang=ja#SWE.4")
    hash_is(page, "#SWE.4")
    expect(page.locator("html")).to_have_attribute("lang", "ja")
    expect(page.locator("#panel h2")).to_contain_text("SWE.4")


@case("SITE-M01")
def mobile_navigation(page, url, tmp):
    for width in (320, 390, 768):
        page.set_viewport_size({"width": width, "height": 844})
        for lang in LANGS:
            open_home(page, url, lang)
            assert_language(page, lang)
            for selector in ("#directoryToggle", "#lang"):
                box = within_width(page.locator(selector), width)
                assert box["height"] >= 44, (width, lang, selector, box)
            directory(page)
            within_width(page.locator("#directory"), width)
            links = page.locator("#directory a")
            assert links.count() >= 20
            for link in links.all():
                expect(link).to_be_visible()
                box = within_width(link, width)
                assert box["height"] >= 44, (width, lang, link.inner_text(), box)
            page.locator('#directory a[href="#note2"]').click()
            expect(page.locator("#note2")).to_have_attribute("open", "")
            closed(page)
            expect(page.locator("#busV14")).to_be_visible()
            expect(page.locator("#busV15")).to_be_visible()
            within_width(page.locator("#busV14"), width)
            within_width(page.locator("#busV15"), width)


@case("SITE-S01")
def localized_search(page, url, tmp):
    for lang in LANGS:
        print("  language:", lang, flush=True)
        open_home(page, url, lang)
        page.locator(".logo").focus()
        page.keyboard.press("/")
        expect(page.locator("#finder")).to_be_focused()
        search(page, "zz_no_such_item_8827")
        expect(page.locator("#hits")).to_have_text(LANGS[lang][3])
        search(page, "")
        expect(page.locator("#hits")).to_be_empty()
        # Query text from the actual localized note; test hit and opening the target.
        note = page.locator("#note0 summary b").inner_text()
        search(page, note)
        page.locator("#hits").get_by_role("button", name=re.compile(re.escape(note))).click()
        expect(page.locator("#note0")).to_have_attribute("open", "")
        search(page, "  BP3  ")
        expect(page.locator('#hits [data-act^="r"]')).not_to_have_count(0)
        search(page, "PWM")
        page.locator("#hits").get_by_role("button", name=page.locator("#lab h2").inner_text(), exact=True).click()
        expect(page.locator("#lab")).to_be_in_viewport()
        search(page, "Bus Diagnostics V14", "tool:canoe")
        expect(page.locator('#bench [data-tool="canoe"]')).to_have_attribute("aria-pressed", "true")
        search(page, "Bus Diagnostics V15", "tool:workbench")
        expect(page.locator("#busV15")).to_be_focused()


@case("SITE-S02")
def search_review_and_coverage(page, url, tmp):
    open_home(page, url)
    search(page, "SWE.1 BP3", "r0-b2")
    expect(page.locator("#r0-b2 details")).to_have_attribute("open", "")
    expect(page.locator("#panel h2")).to_contain_text("SWE.1")
    directory(page)
    page.locator('#directory a[href="#coverage"]').click()
    hash_is(page, "#coverage")
    expect(page.locator('#panel [data-act="pat0"]')).to_be_visible()
    page.locator('#panel [data-act="pat2"]').click()
    expect(page.locator("#panel")).to_contain_text("C1 · 3/4 · 75%")
    page.locator('#panel [data-act="test1"]').click()
    expect(page.locator("#panel")).to_contain_text("C1 · 4/4 · 100%")


@case("SITE-F01")
def pwm_and_review_persistence(page, url, tmp):
    open_home(page, url)
    expect(page.locator("#result")).to_have_text("Sample in the ON interval")
    page.locator("#d").fill("50")
    expect(page.locator("#result")).to_have_text("Sample in the OFF interval")
    page.locator("#d").fill("60")
    expect(page.locator("#result")).to_have_text("Near an edge · check settling")
    page.locator("#reset").click()
    expect(page.locator("#d")).to_have_value("75")
    expect(page.locator("#t")).to_have_value("300")
    expect(page.locator("#result")).to_have_text("Sample in the ON interval")
    open_home(page, url, "en", "#SWE.1")
    page.locator('[data-learn="0-b0"]').check()
    expect(page.locator("#total")).to_contain_text("1/45")
    page.locator("#r0-b0 summary").click()
    page.locator('[data-field="0-b0:s"]').select_option("1")
    expect(page.locator("#counts")).to_contain_text("45/45")
    page.locator('[data-field="0-b0:0"]').fill("Fictional evidence 001")
    expect(page.locator("#counts")).to_contain_text("44/45")
    page.reload(wait_until="networkidle")
    expect(page.locator('[data-learn="0-b0"]')).to_be_checked()
    expect(page.locator('[data-field="0-b0:0"]')).to_have_value("Fictional evidence 001")
    expect(page.locator("#counts")).to_contain_text("44/45")


@case("SITE-F02")
def journal_source_and_localized_search(page, url, tmp):
    rows = json.loads((ROOT / "ai-weeks.json").read_text(encoding="utf-8"))
    assert rows, "No public journal records"
    for lang in LANGS:
        print("  language:", lang, flush=True)
        open_home(page, url, lang)
        expect(page.locator("#weekly details")).to_have_count(len(rows))
        for row in rows:
            expect(page.locator(f'#week-{row["date"]} summary')).to_contain_text(row[lang][0])
        search(page, rows[0][lang][0], "p:weekly")
        expect(page.locator("#weekly")).to_be_in_viewport()


@case("SITE-V01")
def v14_v15_menu_round_trip(page, url, tmp):
    for lang in LANGS:
        print("  language:", lang, flush=True)
        open_home(page, url, lang)
        original = page.locator("#bench").element_handle()
        directory(page)
        page.locator("#directory a[data-open-log]").click()
        closed(page)
        expect(page.locator('#bench [data-tool="canoe"]')).to_have_attribute("aria-pressed", "true")
        assert original.evaluate("node=>node===document.getElementById('bench')")
        directory(page)
        page.locator('#directory a[href^="bus-diagnostics.html"]').click()
        expect(page.locator("html")).to_have_attribute("lang", "zh-CN" if lang=="zh" else lang)
        expect(page.locator("#input")).to_be_enabled(timeout=20000)
        expect(page.locator("a.back")).to_have_attribute("href", f"index.html?tool=canoe&lang={lang}#bench")
        page.locator("a.back").click()
        expect(page.locator("html")).to_have_attribute("lang", lang)
        expect(page.locator('#bench [data-tool="canoe"]')).to_have_attribute("aria-pressed", "true")
        loc = urlparse(page.url)
        assert loc.fragment == "bench" and parse_qs(loc.query)["tool"] == ["canoe"]


@case("SITE-O01")
def offline_navigation_and_search(page, url, tmp):
    open_home(page, url)
    # Store a deliberately fictional marker; public offline archive must not include it.
    marker = "FICTIONAL_PRIVATE_TEST_MARKER_20261230"
    page.evaluate("(s)=>localStorage.setItem('benReview2',JSON.stringify({learn:{},runs:[{m0:s}],run:0,answers:{}}))", marker)
    with page.expect_download() as download:
        page.locator("#publicCopy").click()
    package = tmp / "site.zip"
    download.value.save_as(package)
    with zipfile.ZipFile(package) as z:
        assert z.testzip() is None
        required = {"index.html", "ai-weeks.json", "navigation.js", "navigation.css",
                    "field.js", "field.css", "main.js", "en.js", "swe.js", "swe.html",
                    "panorama.js", "portfolio.js", "portable.js", "bus-diagnostics.html",
                    "workbench.js", "workbench-core.js", "workbench-worker.js",
                    "v15-v14-core.js", "START_LOCAL.cmd", "START.txt"}
        assert required <= set(z.namelist()), required-set(z.namelist())
        for name in z.namelist():
            assert marker.encode() not in z.read(name), name
        z.extractall(tmp / "offline")
    page.context.set_offline(True)
    for lang in LANGS:
        page.goto((tmp / "offline/index.html").as_uri() + f"?lang={lang}", wait_until="load")
        expect(page.locator("html")).to_have_attribute("lang", lang)
        expect(page.locator("#directoryToggle")).to_have_attribute("aria-label", LANGS[lang][0])
        rows = json.loads((ROOT / "ai-weeks.json").read_text(encoding="utf-8"))
        expect(page.locator("#weekly details")).to_have_count(len(rows))
        expect(page.locator("#weekly details").first.locator("summary")).to_contain_text(rows[0][lang][0])
        directory(page)
        # Native fragment navigation can focus the old input before hashchange.
        # field.js rebuilds #finder in its hashchange listener; navigation.js
        # then focuses the replacement. On Windows, filling the old input
        # before those listeners run can lose the query. Synchronize with
        # the actual event after the site's listeners, not a sleep or retry.
        page.evaluate("""() => {
            window.__siteTestFinderRoute = null;
            window.addEventListener('hashchange', () => {
                window.__siteTestFinderRoute = location.hash;
            }, {once: true});
        }""")
        page.locator('#directory a[href="#finder"]').click()
        page.wait_for_function("window.__siteTestFinderRoute === '#finder'")
        hash_is(page, "#finder")
        expect(page.locator("#finder")).to_be_focused()
        search(page, "Bus Diagnostics V14", "tool:canoe")
        expect(page.locator('#bench [data-tool="canoe"]')).to_have_attribute("aria-pressed", "true")
    page.goto((tmp / "offline/bus-diagnostics.html").as_uri()+"?lang=en", wait_until="load")
    expect(page.locator("#offlineNotice")).to_be_visible()
    expect(page.locator("#input")).to_be_disabled()



@case("SITE-O02")
def legacy_offline_and_journal_editor(page, url, tmp):
    page.context.set_offline(True)
    page.goto((ROOT/"offline.html").as_uri()+"?lang=ja", wait_until="load")
    expect(page.locator("html")).to_have_attribute("lang", "ja")
    expect(page.locator("#directoryToggle")).to_have_attribute("aria-label", LANGS["ja"][0])
    rows = page.evaluate("window.offlineWeeks")
    assert rows and all(row["date"] for row in rows)
    expect(page.locator("#weekly details")).to_have_count(len(rows))
    with page.expect_download() as d:
        page.locator("#publicCopy").click()
    exported = tmp/"journal-export.json"
    d.value.save_as(exported)
    assert json.loads(exported.read_text(encoding="utf-8")) == rows

    page.goto((ROOT/"editor.html").as_uri(), wait_until="load")
    page.locator("#language").select_option(label="日本語")
    expect(page.locator("html")).to_have_attribute("lang", "ja")
    page.locator("#language").select_option(label="English")
    expect(page.locator("html")).to_have_attribute("lang", "en")
    expect(page.locator("#download")).to_be_disabled()
    page.locator("#source").set_input_files({"name":"invalid.json", "mimeType":"application/json", "buffer":b"{}"})
    expect(page.locator("#state")).to_have_text("Select a valid journal file")
    expect(page.locator("#download")).to_be_disabled()
    page.locator("#source").set_input_files(str(exported))
    expect(page.locator("#state")).to_have_text(f"Entries · {len(rows)}")
    expect(page.locator("#download")).to_be_enabled()
    # Fixed date outside the audited public data; dynamically find a free end date.
    from datetime import date, timedelta
    end = date.fromisoformat(max(row["date"] for row in rows)) + timedelta(days=1)
    page.locator("#begin").fill(end.isoformat())
    page.locator("#end").fill(end.isoformat())
    page.locator("#ids").fill("2,8")
    fields = [f"Fictional journal test {i}" for i in range(6)]
    for i, value in enumerate(fields):
        page.locator(f"#en{i}").fill(value)
    with page.expect_download() as d:
        page.locator("#download").click()
    result = tmp/"journal-edited.json"
    d.value.save_as(result)
    updated = json.loads(result.read_text(encoding="utf-8"))
    assert len(updated) == len(rows)+1
    assert updated[0] == {"start":end.isoformat(), "date":end.isoformat(), "accounts":[2,8],
                          "zh":fields, "ja":fields, "en":fields}
    assert updated[1:] == sorted(rows, key=lambda row:row["date"], reverse=True)

def main():
    server, url = serve(ROOT)
    results = []
    try:
        with sync_playwright() as pw, tempfile.TemporaryDirectory() as td:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                         args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"])
            print("Browser:", browser.version, flush=True)
            for id, fn in CASES:
                ctx = browser.new_context(accept_downloads=True, viewport={"width":1440,"height":1000})
                page = ctx.new_page()
                page.set_default_timeout(10000)
                errors, external = [], []
                page.on("pageerror", lambda e: errors.append(str(e)))

                def outbound(route):
                    u = route.request.url
                    if u.startswith(url+"/") or u.startswith(("file:", "data:", "blob:")):
                        route.continue_()
                    else:
                        external.append(u)
                        route.abort()
                ctx.route("**/*", outbound)
                try:
                    fn(page, url, Path(td))
                    assert not errors, errors
                    assert not external, external
                    results.append((id, "PASS"))
                    print(f"PASS {id} {fn.__name__}", flush=True)
                except Exception:
                    results.append((id, "FAIL"))
                    print(f"FAIL {id} {fn.__name__}", flush=True)
                    traceback.print_exc()
                finally:
                    ctx.close()
            browser.close()
    finally:
        server.shutdown()
    print(json.dumps(dict(results)), flush=True)
    print(f"TOTAL {len(results)}; PASS {sum(v=='PASS' for _,v in results)}; FAIL {sum(v=='FAIL' for _,v in results)}", flush=True)
    return int(any(v != "PASS" for _, v in results))


if __name__ == "__main__":
    sys.exit(main())
