#!/usr/bin/env python3
"""Copy src/sun-shadow-card.js to dist/ and run the release checks.

Usage: python3 scripts/build.py [--tag vX.Y.Z] [--check]
  --tag    fail when the tag does not match SSC_VERSION in the source
  --check  only verify that dist/ is up to date (used in CI)
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, DIST = ROOT / "src" / "sun-shadow-card.js", ROOT / "dist" / "sun-shadow-card.js"
code = SRC.read_text(encoding="utf-8")
fail = []

m = re.search(r'const SSC_VERSION = "(\d+\.\d+\.\d+)";', code)
version = m.group(1) if m else None
if not version:
    fail.append("SSC_VERSION not found")
if "--tag" in sys.argv:
    tag = sys.argv[sys.argv.index("--tag") + 1]
    if tag.lstrip("v") != version:
        fail.append(f"tag {tag} does not match SSC_VERSION {version}")

# required data credits must stay in the card
for credit in ["© 3DBAG by tudelft3d and 3DGI", "https://docs.3dbag.nl/en/copyright/", "© Kadaster", "© Beeldmateriaal Nederland"]:
    if credit not in code:
        fail.append(f"attribution missing: {credit}")

# no private network addresses or local paths in the published file
if re.search(r"\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?\b", code):
    fail.append("private IP address found")
for bad in ["/media/", "/config/", "/local/"]:
    if bad in code:
        fail.append(f"local path found: {bad}")

# translations: all languages complete with the same keys and placeholders as English
import subprocess
if subprocess.run([sys.executable, str(ROOT / "scripts" / "check_i18n.py")]).returncode:
    fail.append("translation check failed (scripts/check_i18n.py)")

if fail:
    sys.exit("build failed:\n  " + "\n  ".join(fail))
if "--check" in sys.argv:
    if not DIST.exists() or DIST.read_text(encoding="utf-8") != code:
        sys.exit("dist/sun-shadow-card.js is out of date: run python3 scripts/build.py")
    print(f"dist is up to date ({version})")
else:
    DIST.parent.mkdir(exist_ok=True)
    DIST.write_text(code, encoding="utf-8")
    print(f"dist/sun-shadow-card.js {version} ({len(code.encode()) // 1024} kB)")
