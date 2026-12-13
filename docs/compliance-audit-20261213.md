# Compliance audit sun-shadow-card — 13 December 2026

Licences, terms of use, data usage, code/IP, privacy, Marketplace and the Home Assistant guidelines.
Checked against version 0.2.0 (latest release) and the working copy 0.2.1 (not released). All sources were
consulted on **13-12-2026**. This is not legal advice, but a check against the primary sources.

Legend: **OK** = compliant · **OK after fix** = was not compliant, fixed in 0.2.1 (working copy) · **UNCERTAIN** = not
confirmed in writing · **NOT OK** = not allowed like this.

## 0. Summary

| # | Topic | Verdict |
|---|---|---|
| 1 | Data licences and attribution | OK after fix (3DBAG link, licence link and "modified" notice were missing) |
| 2 | Terms of use of the services | OK after fix (PDOK requires a referer; HA sends none) · UNCERTAIN: no written fair-use confirmation from PDOK and 3DBAG |
| 3 | Data usage and load | **NOT OK in 0.2.0**, OK after fix: retry storm (240 requests per 30 state updates during an outage) and ~150 requests while typing an address in the editor |
| 4 | Code licence and IP | OK (PNPOLY notice now also in the distributed file) |
| 5 | Privacy (GDPR) | OK after fix (README now describes exactly what is sent to PDOK/3DBAG) · no personal data of the owner in repo, history, releases or screenshots |
| 6 | Marketplace | OK — validation action green, installation/resource/update tested via the real Marketplace (sandbox) · adding your own repo requires a GitHub connection · default catalogue: first a new release after a green run |
| 7 | HA guidelines for custom cards | OK after fix (accessibility); 2 minor points of attention |

## 1. Data licences

All endpoints in `src/sun-shadow-card.js` (grep for `https://`): `api.pdok.nl` (BAG OGC v2, BRK Kadastrale kaart
OGC v1, BGT OGC v1, Locatieserver v3_1), `service.pdok.nl` (AHN WCS, aerial photo WMS `Actueel_orthoHR`) and
`api.3dbag.nl`. Otherwise only the user's own Home Assistant (WebSocket: history, weather forecast). No OSM/Overpass,
no weather API, no external geocoder other than PDOK, no telemetry.

| Source | Licence (primary source) | Requirement | Card 0.2.0 | 0.2.1 |
|---|---|---|---|---|
| 3DBAG | CC BY 4.0 — docs.3dbag.nl/en/copyright: "We require that you use the credit '© 3DBAG by tudelft3d and 3DGI'"; digital: "link to the copyright page"; maps: credit "in the bottom-right corner"; conditions: credit, link to licence, "indicate if changes were made". API description (api.3dbag.nl/api, `info.license`): CC-BY-4.0. | credit + link to copyright page + licence + changes | credit bottom right, but link to 3dbag.nl; no licence/changes | link to https://docs.3dbag.nl/en/copyright/; "Data" links to THIRD_PARTY_NOTICES (licences + changes) — **OK** |
| BAG (buildings) | Public Domain Mark 1.0 — `license` link in https://api.pdok.nl/kadaster/bag/ogc/v2?f=json | none | "© Kadaster" | OK |
| BRK Kadastrale kaart | CC BY 4.0 — `license` link in https://api.pdok.nl/kadaster/brk-kadastrale-kaart/ogc/v1?f=json | attribution + licence + changes | "© Kadaster" | + licence link via "Data" — **OK** |
| BGT | CC0 1.0 — `license` link in https://api.pdok.nl/lv/bgt/ogc/v1?f=json | none | "PDOK" | OK |
| AHN4 WCS | CC0 — GetCapabilities `AccessConstraints`: "Geen beperkingen; http://creativecommons.org/publicdomain/zero/1.0/deed.nl" (no restrictions) | none | "AHN" | OK |
| Aerial photo 8 cm (`Actueel_orthoHR`) | CC BY 4.0 — NGR metadata uuid bc9b2d88-9d6b-46c9-ad0e-23f0b7da657c (MetadataURL from the WMS capabilities): "Naamsvermelding verplicht, Beeldmateriaal.nl" (attribution required; anchor to CC BY 4.0) and "Er zijn geen condities voor toegang en gebruik" (there are no conditions for access and use). So the high resolution is open as well. | attribution + licence + changes | "© Beeldmateriaal Nederland" when the photo is visible | + licence link via "Data" — **OK** |
| Locatieserver | pdok.nl/pdok-locatieserver: "een open en gratis geocodeerservice" (an open and free geocoding service). No separate licence found; the card only uses the coordinates. | – | README said "CC0" (not substantiated) | changed to "open service (coordinates only)" — **OK** |

CC BY 4.0 §3(a)(2) allows providing the required information via "a URI or hyperlink to a resource that includes the
required information". That is why the word "Data" in the credits links to `THIRD_PARTY_NOTICES.md` with licences,
changes and the disclaimer. Note: that link only works once the repo is public.

PDOK copyright page (https://www.pdok.nl/copyright): "Deze omschrijving [NGR-metadata] is daarom leidend" (this
description [NGR metadata] is therefore authoritative) — so the licence per dataset follows the metadata, as checked
above.

## 2. Terms of use of the services

- **PDOK** — Producten- en Dienstencatalogus voor afnemers (products and services catalogue for users), Oct. 2023
  (https://www.pdok.nl/documents/d/pdok/pdok_pdc_afnemers-oktober-2023-v1-1):
  - §3.1: "Bij PDOK neemt u data, producten en diensten volledig kosteloos af." (At PDOK you obtain data, products and
    services completely free of charge.) No registration or API key.
  - §5.2.1: "PDOK stelt als eis aan elke afnemer die een website koppelt aan de PDOK webservices dat deze afnemer in
    zijn technische bevraging een referer meegeeft." (PDOK requires every user who connects a website to the PDOK web
    services to include a referer in their technical requests.) §5.1: without a referer "kan deze instantie bij PDOK
    geen rechten ontlenen aan het serviceniveau" (this party cannot derive any rights from the service level).
    **Finding:** Home Assistant sends `Referrer-Policy: no-referrer` (homeassistant/components/http/headers.py,
    checked in HA 2026.12.2), so 0.2.0 sent **no** referer. **Fix 0.2.1:** `referrerPolicy:
    "strict-origin-when-cross-origin"` per request: only the origin (e.g. `http://homeassistant.local:8123/`),
    never the path. Measured in a clean HA 2026.12.2: all PDOK/3DBAG requests now carry the origin as Referer.
  - §5.2.2: bulk downloads via Atom feeds. Not applicable (small bbox per user).
  - Rate limits: no general limit published (only a limit of 60/min on the status endpoint of the download
    services, Geoforum 2021). According to the PDC, PDOK handles "miljoenen requests per dag" (millions of requests per
    day).
  - Caching: no prohibition found; BAG/BGT themselves send `Cache-Control: public, max-age=3600`.
  - CORS: all endpoints used send `Access-Control-Allow-Origin: *` (curl check 13-12-2026).
- **3DBAG API** — https://api.3dbag.nl/api: licence CC-BY-4.0, contact info@3dbag.nl. **No terms of use, fair-use
  rules or rate limits published** (not on docs.3dbag.nl/en/copyright either). `limit` max 100. CORS `*`.
- **Verdict:** legally permitted (open data, free of charge, no key). **UNCERTAIN:** there is no written confirmation
  that "many end users querying directly from an open-source app" is acceptable, nor whether the origin suffices as a
  referer. These questions were sent by email to PDOK and 3DBAG on 13 December 2026; the answer will be added to this
  report.

## 3. Data usage and load

Measured with `measure3.py` (Playwright, Gouda demo, r = 60 m, page with `no-referrer` like HA):

| Situation | 0.2.0 | 0.2.1 (working copy) |
|---|---|---|
| First time | 21 req / 1144 kB | **10 req / 1129 kB** |
| Open for 1 hour | 0 | 0 |
| Zoom + aerial photo on/off + window 3× | 1 / 66 kB | 1 / 66 kB |
| Reload | 1 / 40 kB | **0 / 0 kB** |
| New tab | 1 / 40 kB | **0 / 0 kB** |
| 3DBAG returns 503, then 30 HA state updates (`storm.py`) | **240 requests** | **0** |
| Typing an address in the real card editor (20 characters, clean HA) | **153 req** (20 geocoder, 30 AHN = 15 full rebuilds ≈ 15 MB) | **11 req** |

**Two serious bugs in 0.2.0 (NOT OK, now fixed):**
1. *Retry storm:* after a failed build, every `hass` update (every state change in the house, often several per
   second) started a new full build of ~8–20 requests. During an outage at 3DBAG or PDOK, every open card would
   therefore hammer the services continuously. Fix: backoff per location (1, 2, 4 … max 60 min); "Refresh map data"
   retries immediately.
2. *Editor:* HA creates a new preview card on every keystroke; every intermediate state of an address was looked up
   and fully built. Fix: first load delayed by one tick (HA only sets `preview` after the first `hass`) and in the
   editor a 1.5 s wait after the last change; outdated results are discarded.

Other improvements in 0.2.1: 3DBAG `limit=100` (13 → 2 requests, and no more silent truncation above 200 buildings),
aerial photo in IndexedDB (`cache_days`, max 24 photos), referer (see §2).

**Projection** (assumption: on average 3 browsers/devices per installation, model cached for 30 days, occasional
refresh; worst case = everyone loading for the first time at once):

| Installations | Normal per day | Peak (everyone first time) |
|---|---|---|
| 100 | ≈ 10–30 requests, ≈ 12–35 MB | 1,000 req, 113 MB |
| 1,000 | ≈ 100–300 requests, ≈ 120–350 MB | 10,000 req, 1.1 GB |

For comparison: PDOK speaks of millions of requests per day. This is negligible, provided the backoff is in place.
Exception: wall tablets in private/kiosk mode without persistent IndexedDB rebuild on every restart (documented in
docs/data-usage.md).

**Further savings (proposal, not done):** AHN WCS with `SCALEFACTOR=0.5` (1 m instead of 0.5 m, ≈ −75 % of
519 kB, but less detail in tree crowns: compare visually first); request only geometry from BGT if the API supports
`properties=`; keep the default radius of 60 m (120 m = 4× data).

## 4. Code licence and IP

- Own code: MIT, `LICENSE` is the standard MIT text; GitHub recognises it as `mit` (gh repo view). **OK**.
- Algorithms: NOAA solar position (US government, public domain), Sæmundsson refraction, Meinel & Meinel,
  Kasten & Young, RD approximation by Schreutelkamp & Strang van Hees (published coefficients), Sutherland–Hodgman:
  formulas/methods, not protected by copyright; named in THIRD_PARTY_NOTICES. **OK**.
- PNPOLY (W. R. Franklin, permissive licence, condition: keep the notice). The full notice was already in
  THIRD_PARTY_NOTICES; because the Marketplace installs **only the JS file**, a short copyright line with a reference
  is now also in `src/sun-shadow-card.js`. **OK after fix**.
- No bundled libraries; no fonts; icons via `<ha-icon icon="mdi:…">` are supplied by HA itself (not in the repo). The
  TIFF decoder and the rest of the code are original work; there are no indications of copied code.
- Screenshot `docs/demo.png`: public location (Gouda town hall), credits visible in the image, PNG without metadata
  chunks (only IHDR/IDAT/IEND). Refreshed with 0.2.1. **OK**.
- Names/trademarks: PDOK, Kadaster, 3DBAG, Home Assistant only used descriptively (attribution, topics). README and
  THIRD_PARTY_NOTICES now contain an explicit "no endorsement" sentence (also required by CC BY 4.0 §3(a)(1)). No
  logos used. **OK**.

## 5. Privacy (GDPR)

- The browser sends to PDOK/3DBAG: bbox around the (home) location, possibly the entered address, IP address and
  browser type (unavoidable) and, since 0.2.1, the origin of the HA page. This is now described exactly in the README
  section Privacy. No telemetry, nothing sent to the author. Storage only local (IndexedDB). **OK after fix** (the
  README first said "No other data is sent").
- The author does not process any personal data; PDOK (Kadaster) and 3DBAG are themselves responsible for their logs.
- Personal data of the owner: searched for home coordinates (3 decimals), first name, surname, domain, town,
  192.168/10.x, email, nabu.casa/duckdns in: working copy, **all commits of all branches** (`git grep` per commit),
  commit authors (only `the-cyberspace` noreply), commit messages and the **release assets of v0.1.0, v0.1.1 and
  v0.2.0** (downloaded and searched): **0 hits**. **OK**.

## 6. Marketplace

Sources: https://hacs.xyz/docs/publish/start/, /plugin/, /include/ and
https://contributors.home-assistant.io/marketplace/ (+ guides/dashboard, guides/catalog, reference/hacs-json,
reference/validation), https://github.com/hacs/default (`.github/PULL_REQUEST_TEMPLATE.md`, `plugin`,
`scripts/is_sorted.py`, `scripts/check/*.py`, `.github/workflows/checks.yml`). Consulted 13-12-2026, after making the
repo public.

### 6.1 Requirements

| Requirement | Status |
|---|---|
| Public GitHub repo ("Only public repositories on GitHub will work with HACS" — the Marketplace uses the same catalogue and rules) | OK — public since 13 December 2026 |
| `hacs.json` with `name` | OK — validated against `HACS_MANIFEST_JSON_SCHEMA` from hacs/integration (main) |
| JS file named like the repo (`sun-shadow-card.js`) in `dist/` and as release asset | OK (v0.1.0–v0.2.1); asset v0.2.1 downloaded anonymously, SHA-256 equal to `dist/` |
| Description, topics, issues enabled, not archived | OK (GitHub API, anonymous) |
| README with images (`images` check) | OK — `docs/demo.png` loads anonymously (200, PNG 1280×1600) and is shown on the Marketplace detail page |
| Licence recognised by GitHub, OSI | OK (MIT, `spdx_id: MIT`) |
| Full GitHub release (not just a tag) | OK (v0.2.1, no draft/prerelease) |
| Validation action (hacs/action) without errors and without `ignore` | OK — run 49104866560 (workflow_dispatch on 1a218a0): job `hacs` succeeded, no `ignore` in `validate.yml` |
| `homeassistant` in hacs.json | OK — 2026.12.0 (tested on 2026.12.2), at the owner's request |
| `country: ["NL"]` in the **released** hacs.json | OK (tag v0.2.1 contains `"country": ["NL"]`) |

### 6.2 Installation via the real Marketplace (sandbox, clean HA 2026.12.2)

Isolated test HA (no LAN; internet only during the test), new installation via onboarding. In HA 2026.12 the
Marketplace is a core integration (`marketplace`, websocket commands `marketplace/*`).

| Step | Result |
|---|---|
| Add own repository (`marketplace/repositories/add`, category `plugin`) | **Requires a connected GitHub account** (`github_not_connected`). The connection is a GitHub device login that a human must confirm; this was not done in the sandbox. So in the sandbox the same internal step (`async_register_repository`) was called via a temporary test component, without the GitHub gate. Registration anonymous: **0 validation errors**; the Marketplace shows the repo as type **Dashboard** |
| Detail page | Name, description, "Requires Home Assistant 2026.12.0", README with demo image, releases v0.1.0–v0.2.1; no console errors |
| Installation v0.2.0 (`marketplace/repository/install`, anonymous) | OK — `www/community/sun-shadow-card/sun-shadow-card.js` (+ `.gz`) |
| Resource registered automatically | OK — module `/local/community/sun-shadow-card/sun-shadow-card.js?v=<repo-id>-v0.2.0` |
| Update notification | OK — `update.sun_shadow_card_nl` became `on` (v0.2.0 → v0.2.1, link to the release) |
| Update to v0.2.1 via `update.install` | OK — file is 0.2.1, resource URL automatically changed to `…-v0.2.1` (cache busting), update entity `off` |
| "Add card" (Playwright, chromium) | OK — card picker finds "Sun & Shadow card (NL)"; visual editor; address entered and saved |
| Rendering of all 5 views (en/light/desktop, nl/dark/mobile) | OK — 0 error cards, 0 console errors/warnings, credits on every card |

Consequence for users: as long as the card is **not** in the default catalogue, a user must first connect a GitHub
account to the Marketplace to add the repo as a custom repository. Once it is in the catalogue, that is no longer
needed (installation and updates work anonymously, see above).

### 6.3 Links from outside (anonymous, without a GitHub session)

| Link | Result |
|---|---|
| "Data" in the card → `https://github.com/the-cyberspace/sun-shadow-card/blob/main/THIRD_PARTY_NOTICES.md` (as in the release asset v0.2.1) | 200 (raw version too) |
| README image `docs/demo.png` (raw and blob) | 200, `image/png` |
| 3DBAG copyright link `https://docs.3dbag.nl/en/copyright/` | 200 |
| Release asset v0.2.1 | 200, 118 507 bytes, identical to `dist/` |

### 6.4 Inclusion in the Marketplace catalogue (repository hacs/default)

| Requirement (hacs.xyz/docs/publish/include + PR template) | Status |
|---|---|
| Submitter is the owner or a major contributor; PR editable (not from an organisation) | OK — owner is a user account and submits in person |
| Repo can be added as a custom repository | OK (6.2) |
| Validation action passes without errors or `ignore` | OK (6.1) |
| Hassfest | n/a (integrations only) |
| **New release after a successful validation run** | OK — validation run 49105892112 (8/8) at 11:49Z, then release v0.2.2 at 11:51:03Z |
| Line in alphabetical order in `plugin` (`str.casefold`) | Between `The-Croz/dreame-vacuum-panel-card` and `thehybridform/mashrabiya` |
| `country` in the released hacs.json | OK |
| Checks in hacs/default (owner, releases, images, licence, repository, archived, hacs-validation, jq, sorted) | Expected to be OK; brands/manifest/core domain only apply to integrations |

PR text (draft, **not submitted**):

```markdown
## Checklist

- [x] I've read the [publishing documentation](https://hacs.xyz/docs/publish/start).
- [x] I've added the [HACS action](https://hacs.xyz/docs/publish/action) to my repository.
- [ ] (For integrations only) I've added the [hassfest action](https://developers.home-assistant.io/blog/2020/04/16/hassfest/) to my repository.
- [x] The actions are passing without any disabled checks in my repository.
- [x] I've added a link to the action run on my repository below in the links section.
- [x] I've created a new release of the repository after the validation actions were run successfully.

## Links

Link to current release: https://github.com/the-cyberspace/sun-shadow-card/releases/tag/v0.2.2
Link to successful HACS action (without the `ignore` key): https://github.com/the-cyberspace/sun-shadow-card/actions/runs/49105892112
Link to successful hassfest action (if integration): n/a (plugin)
```

Title: `Adds new plugin [the-cyberspace/sun-shadow-card]`; change: one line
`"the-cyberspace/sun-shadow-card",` in `plugin`, at the position above. Only fill in the links (`v0.2.2`, `<run-id>`)
once that release and the matching green run exist; with v0.2.1 the sixth checkbox is not true.

## 7. HA guidelines for custom cards

Sources: https://contributors.home-assistant.io/frontend/custom-ui/, …/custom-ui/card/, …/custom-ui/card-editor/,
…/custom-ui/resources/, …/marketplace/guides/dashboard/.

| Requirement | Source | Compliant |
|---|---|---|
| `setConfig` throws an `Error` on invalid config | custom-ui/card | Yes (view, places) |
| `hass`: "Only update what changed" | custom-ui/card | Yes (redraws at most once per minute); and now no network traffic per update after an error |
| `getCardSize()` | custom-ui/card | Yes |
| `getGridOptions()` (sections) | custom-ui/card | Yes (`columns: "full"`, `min_columns: 6`) |
| `disconnectedCallback` cleans up | custom-ui/card | Yes (timer, ResizeObserver, forecast subscription) |
| Use `ha-card`; theme variables | custom-ui/card | Yes; tested light and dark |
| Accessibility: native elements, accessible name per control, visible `:focus-visible`, contrast light/dark | custom-ui/card ("Make it accessible") | **Yes after fix**: focus ring, labels for date/time, `aria-pressed`, names for 3D/map (canvas/svg `role="img"`) |
| `window.customCards` with `type`, `name`, `description`, `documentationURL` | custom-ui/card-editor | Yes |
| `preview: true` only if the stub works everywhere | custom-ui/card-editor | Yes (`preview: false`: card only works in NL) |
| `getStubConfig` without `type` | custom-ui/card-editor | Yes (`{ view: "map" }`) |
| `getConfigForm` with `schema`, `computeLabel` | custom-ui/card-editor | Yes; tested in the real "Add card → By card → search → edit" dialog (clean HA) |
| Resource as `module` | custom-ui/resources | Yes |
| Bundles its own dependencies; the Marketplace builds nothing | marketplace/guides/dashboard | Yes (no dependencies, ready-made file) |
| Language | – (no guideline) | `hass.locale`: en/nl; other languages (tested: de) fall back to English |

Point of attention resolved: a new card starts with `radius: 60` (stub) and the label reads "Radius (empty = 60 m)".
For existing cards without `radius`, HA's form leaves the slider empty (a `default` in the schema is not shown,
tested in 2026.12.2); the label then states the default value.

README examples for sun screens/shutters (template binary sensor + 4 automations): `check_config` without errors in
a clean HA 2026.12.2, and all actions run live on test covers (screen down/up, shutter to 20 %, shutter up): works,
no errors in the log.

## 8. HA tests (clean installation)

Isolated test HA 2026.12.2 (sandbox, without LAN and without internet for HA itself; the browser fetched the map
data). New installation via onboarding, no home location (0,0):

- Card picker finds "Sun & Shadow card (NL)" with description; editor opens with form and help link; preview
  neatly reports "This card only works in the Netherlands", without network traffic.
- After setting an NL location: 5 cards (map, 3d, day, year, now) in a sections view, tested in en/light/desktop,
  nl/dark/desktop, de/light/mobile (412 px), nl/dark/mobile: 0 error cards, 0 console errors, credits on every card.
- Address entered via the editor: config `{type: custom:sun-shadow-card, view: map, address: "Markt 1, Gouda"}`.

**Verified after making the repo public (13-12-2026):** validation action, installation and update via the real
Marketplace, the "Data" link to THIRD_PARTY_NOTICES and the README image: see section 6.

## 9. Changes in the working copy (0.2.1, not released)

`src/sun-shadow-card.js` + `dist/`, `scripts/build.py` (now checks the 3DBAG copyright link), `README.md`,
`THIRD_PARTY_NOTICES.md`, `CHANGELOG.md`, `docs/data-usage.md`, `docs/demo.png`, this report. The pre-audit working
copy was kept as a backup (outside the repo).
