#!/usr/bin/env python3
"""Build the live demo site (GitHub Pages) from the sources in this repository.

Usage: python3 scripts/build_demo.py --mdi <path to @mdi/js/mdi.js> [--out _site]

The site is demo/ plus the card from dist/, the icons from docs/images/ and a small icon set (mdi.js) with only the
Material Design Icons the card and the demo use. The map data in demo/data/ was recorded once for the public example
location with scripts/record_demo_data.py; the demo never calls PDOK, 3DBAG or any other service.
Serve the result locally with: python3 -m http.server -d _site
"""
import argparse, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CARD = ROOT / "dist" / "sun-shadow-card.js"
DEMO = ROOT / "demo"

ap = argparse.ArgumentParser()
ap.add_argument("--mdi", required=True, help="mdi.js from the @mdi/js npm package")
ap.add_argument("--out", default=str(ROOT / "_site"))
a = ap.parse_args()
out = pathlib.Path(a.out)
fail = []

code = CARD.read_text(encoding="utf-8")
version = re.search(r'const SSC_VERSION = "(\d+\.\d+\.\d+)";', code).group(1)

if out.exists():
    shutil.rmtree(out)
out.mkdir(parents=True)
for f in ["demo.js", "demo-kit.js", "demo.css"]:
    shutil.copy(DEMO / f, out / f)
shutil.copytree(DEMO / "data", out / "data")
shutil.copy(CARD, out / CARD.name)
for f in ["icon-light.png", "icon-dark.png"]:
    shutil.copy(ROOT / "docs" / "images" / f, out / f)
html = (DEMO / "index.html").read_text(encoding="utf-8")
html = html.replace('<span class="dk-ver" id="version"></span>', f'<span class="dk-ver" id="version">{version}</span>')
(out / "index.html").write_text(html, encoding="utf-8")
(out / ".nojekyll").write_text("")

# icons: only the ones used by the card and the demo
src = code + "".join((DEMO / f).read_text(encoding="utf-8") for f in ["demo.js", "demo-kit.js", "index.html"])
names = sorted(set(re.findall(r"mdi:([a-z0-9-]+)", src)))
mdi_src = pathlib.Path(a.mdi).read_text(encoding="utf-8")
paths = dict(re.findall(r'export var (mdi\w+) = "([^"]+)";', mdi_src))
icons = {}
for n in names:
    key = "mdi" + "".join(p.capitalize() for p in n.split("-"))
    if key in paths:
        icons[n] = paths[key]
    else:
        print(f"note: icon mdi:{n} not in @mdi/js")
mdi_version = re.search(r"Material Design Icons v([\d.]+)", mdi_src)
(out / "mdi.js").write_text(
    f"// Material Design Icons {mdi_version.group(1) if mdi_version else ''} by Pictogrammers (Pictogrammers Free License, icons under the Apache License 2.0; only the icons this demo uses)\n"
    f"window.demoIcons = {json.dumps(icons, separators=(',', ':'))};\n", encoding="utf-8")

# checks: every recorded file is there, and no private addresses or local paths in the published text files
manifest = json.loads((DEMO / "data" / "manifest.json").read_text(encoding="utf-8"))
for url, hit in manifest.items():
    if not (DEMO / "data" / hit["file"]).is_file():
        fail.append(f"missing recorded file for {url}")
private = re.compile(r"\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?\b")
for p in out.rglob("*"):
    if p.suffix in {".html", ".js", ".css"}:
        t = p.read_text(encoding="utf-8")
        if private.search(t):
            fail.append(f"private IP address in {p.relative_to(out)}")
        for bad in ["/config/", "/root/", "/home/"]:
            if bad in t:
                fail.append(f"local path {bad} in {p.relative_to(out)}")

if fail:
    print("\n".join(fail))
    sys.exit(1)
size = sum(p.stat().st_size for p in out.rglob("*") if p.is_file())
print(f"demo {version}: {len(icons)} icons, {len(manifest)} recorded responses, {size / 1e6:.1f} MB in {out}")
