#!/usr/bin/env python3
"""Record the map data for the live demo (demo/data/) once, for the public example location in the demo.

Usage: python3 scripts/record_demo_data.py

Opens the demo in Chromium (Playwright) with the fetch shim turned off, lets the card load its data from PDOK and
3DBAG as it does in Home Assistant, and saves every answer in demo/data/ with demo/data/manifest.json (URL → file).
The published demo then answers the same requests from these files and blocks all others, so visitors of the demo
never cause requests to PDOK or 3DBAG. Run it again only when the card asks for different data (for example after a
change in the map model), and check the result before you commit: only public data for the example location.
"""
import hashlib, http.server, json, pathlib, shutil, socketserver, tempfile, threading, time
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEMO, DATA = ROOT / "demo", ROOT / "demo" / "data"
EXT = {"application/json": "json", "application/geo+json": "json", "image/tiff": "tif", "image/jpeg": "jpg", "image/png": "png"}
ALLOWED = {"api.pdok.nl", "service.pdok.nl", "api.3dbag.nl"}

site = pathlib.Path(tempfile.mkdtemp())
for f in ["index.html", "demo.js", "demo-kit.js", "demo.css"]:
    shutil.copy(DEMO / f, site / f)
shutil.copy(ROOT / "dist" / "sun-shadow-card.js", site)
for f in ["icon-light.png", "icon-dark.png"]:
    shutil.copy(ROOT / "docs" / "images" / f, site / f)
(site / "mdi.js").write_text("window.demoIcons = {};\n")

handler = lambda *a, **k: http.server.SimpleHTTPRequestHandler(*a, directory=str(site), **k)
httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
port = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()

if DATA.exists():
    shutil.rmtree(DATA)
DATA.mkdir(parents=True)
manifest = {}


def on_route(route):
    url = route.request.url
    host = urlsplit(url).hostname
    if host in ("127.0.0.1", "localhost"):
        return route.continue_()
    if host not in ALLOWED:
        print("blocked (not a known data source):", url)
        return route.abort()
    if url in manifest:
        hit = manifest[url]
        return route.fulfill(status=200, body=(DATA / hit["file"]).read_bytes(), headers={"Content-Type": hit["type"], "Access-Control-Allow-Origin": "*"})
    resp = route.fetch()
    body = resp.body()
    ctype = resp.headers.get("content-type", "application/octet-stream").split(";")[0].strip()
    if resp.ok:
        name = hashlib.sha1(url.encode()).hexdigest()[:16] + "." + EXT.get(ctype, "bin")
        (DATA / name).write_bytes(body)
        manifest[url] = {"file": name, "type": ctype}
        print(f"saved {len(body) / 1024:7.0f} kB  {url[:150]}")
    else:
        print("not saved:", resp.status, url)
    route.fulfill(response=resp, body=body)


with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height, scale in [(1400, 1000, 1), (1400, 1000, 2), (390, 844, 3)]:
        ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=scale)
        ctx.add_init_script("window.__demoRecord = true;")
        page = ctx.new_page()
        page.route("**/*", on_route)
        page.goto(f"http://127.0.0.1:{port}/index.html")
        page.wait_for_timeout(25000)
        # the aerial photo depends on the zoom level of the map: load both
        for zoom in ["buurt", "tuin"]:
            page.evaluate(f"""() => {{ for (const c of document.querySelectorAll('sun-shadow-card'))
                for (const b of c.shadowRoot.querySelectorAll('button[data-l="zoom:{zoom}"]')) b.click(); }}""")
            page.wait_for_timeout(6000)
        ctx.close()
    browser.close()
httpd.shutdown()

(DATA / "manifest.json").write_text(json.dumps(dict(sorted(manifest.items())), indent=1) + "\n")
total = sum(f.stat().st_size for f in DATA.iterdir())
print(f"{len(manifest)} answers, {total / 1e6:.1f} MB in {DATA}")
