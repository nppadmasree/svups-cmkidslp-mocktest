"""After npm run build, run with Python Playwright and Chromium installed."""

import os
from pathlib import Path
from time import time
from playwright.sync_api import sync_playwright

dist = Path(__file__).resolve().parents[1] / "dist"
now = int(time() * 1000)
paper = dict(uid="evs", sid="test", q=["First", "Next"], subject="EVS",
             status="Open", roster=["one", "two", "three"],
             opens=now-60000, closes=now+1800000)
older = dict(paper, uid="old", sid="earlier", status="Published", opens=now-86400000)
writing = dict(paper="evs", id="two", started=now-30000, until=now+1770000, sent=0)
data = dict(
    now=now, user=dict(id="teach", name="Teacher", role="Teacher", subject="EVS"),
    series=[dict(uid="test", seriesName="Sample"), dict(uid="earlier", seriesName="Earlier")],
    papers=[paper, older],
    people=[dict(id=i, role="Student", name=i) for i in paper["roster"]],
)
calls = []


def serve(route):
    path = route.request.url.removeprefix("https://school.test/")
    if path == "api":
        calls.append(route.request.post_data_json)
        data["now"] += 5000
        data["rows"] = [writing] if len(calls) % 2 else [writing, dict(writing, id="three")]
        route.fulfill(json=data)
    elif path == "" or path.startswith("assets/"):
        route.fulfill(path=dist / (path or "index.html"))
    else:
        route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 380, "height": 820}, service_workers="block")
    page.set_default_timeout(3000)
    page.clock.install()
    page.route("**/*", serve)
    page.goto("https://school.test/")
    page.get_by_text("Mock test papers").wait_for()
    for screen in ["Papers", "Manage paper", "Attendance"]:
        if screen != "Papers":
            page.get_by_role("button", name=screen, exact=True).first.click()
        if screen == "Manage paper":
            page.locator(".live-panel > summary").click()
        panel = page.locator(".monitor")
        panel.locator(".counts button").first.click()
        panel.evaluate("el => window.originalMonitor = el")
        for _ in range(5):
            before = len(calls)
            page.clock.fast_forward(5100)
            expected = "2" if (before + 1) % 2 == 0 else "1"
            page.wait_for_function(
                "n => document.querySelector('.counts b')?.textContent === n", arg=expected
            )
            assert len(calls) == before + 1
            assert panel.count() == 1
            assert panel.evaluate("el => el === window.originalMonitor")
            assert panel.locator(".roster").is_visible()
        print(screen, "kept one live dashboard across five updates")
    page.get_by_label("Select exam").select_option("old")
    page.clock.fast_forward(5100)
    assert panel.count() == 1 and "Earlier" in panel.inner_text()
    browser.close()
