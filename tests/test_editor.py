"""Render, reorder, annotate and save without using a real user's PDF."""
import os
from pathlib import Path
import fitz
from playwright.sync_api import sync_playwright

assets = Path("extension").resolve()
source = fitz.open()
source.new_page().insert_text((55, 55), "Original")
image = fitz.Pixmap(fitz.csRGB, fitz.IRect(0, 0, 120, 160), False)
image.clear_with(120)

def serve(route):
    target = assets / route.request.url.rsplit("/", 1)[-1]
    if target.is_file() and target.resolve().parent == assets:
        route.fulfill(path=target)
    else:
        route.abort()

with sync_playwright() as runtime:
    browser = runtime.chromium.launch(executable_path=os.getenv("AI_EXPORTER_PRO_MAX_CHROMIUM"))
    page = browser.new_page()
    page.set_default_timeout(8000)
    page.route("**/*", serve)
    page.goto("https://editor.test/editor.html")
    page.set_input_files("#files", [
        dict(name="sample.png", mimeType="image/png", buffer=image.tobytes("png")),
        dict(name="sample.pdf", mimeType="application/pdf", buffer=source.tobytes()),
    ])
    page.locator("canvas").wait_for()
    page.select_option("#tool", "Text")
    page.fill("#words", "Sample note")
    page.click("canvas")
    page.click("#right")
    page.get_by_text("2 / 2", exact=True).wait_for()
    page.locator("canvas").wait_for()
    with page.expect_download() as finished:
        page.click("#save")
    with fitz.open(stream=finished.value.path().read_bytes(), filetype="pdf") as result:
        assert len(result) == 2
        assert "Original" in result[0].get_text()
        assert len(result[1].get_images()) >= 2
    browser.close()
