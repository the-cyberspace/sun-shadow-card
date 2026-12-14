# Data usage

Measured on 13 December 2026 (version 0.2.1) with headless Chromium 1255 (Playwright 1.65.2). The test opened
`demo/index.html` with four views (3D, map, day, year) at a public location: the town hall on the Markt in Gouda,
radius 60 m, all layers on. The page used `Referrer-Policy: no-referrer`, like Home Assistant. The viewport was
1280 × 1600 px. The numbers are transferred bytes (headers + body) to external hosts. Loading the card script itself
(about 115 kB) is not counted.

| Situation | Requests | Transferred | What |
|---|---:|---:|---|
| First view of a location | 10 | 1129 kB | AHN4 WCS 519 kB (2), BGT 432 kB (3), 3DBAG 113 kB (2 pages), aerial photo 40 kB, BAG 19 kB, BRK 6 kB |
| Page left open for 1 hour | 0 | 0 kB | the sun is recomputed locally once a minute |
| Zoom (garden ↔ area), aerial photo off/on, window resized 3× | 1 | 66 kB | one aerial photo for the other zoom level |
| Page reloaded | 0 | 0 kB | model and aerial photo come from IndexedDB |
| New tab, same browser | 0 | 0 kB | same as a reload |
| 3DBAG down (HTTP 503), then 30 Home Assistant state updates | 0 | 0 kB | was 240 requests in 0.2.0; now the card waits 1 minute, then 2, 4 … 60 |
| Typing a 20-character address in the card editor | 11 | ≈ 1.1 MB | was about 150 requests (20 geocoder calls and 15 full builds) |

History: a reload cost 674 kB in the first prototype (11 December 2026), 40 kB in 0.1.0 and nothing in 0.2.1.

## How the card keeps traffic low

- **One build per location.** The card downloads the raw data once and computes a compact model (height raster,
  footprints, 3D roofs, facades). For the demo location (radius 60 m) it is 169 kB. Several cards on one page share it.
- **IndexedDB cache.** The model and the aerial photos are stored in the browser for `cache_days` (default 30). It
  holds at most eight locations and 24 aerial photos; the oldest is removed first. With `cache_days: 0` nothing is
  stored. Each browser (phone, tablet, desktop) has its own cache, and private windows keep nothing. The cache key
  has a version (`v2:` since 0.2.7): when a release changes how the model is built, older models are not used.
- **"Refresh map data"** below each card rebuilds the model on demand, for example after new 3DBAG or AHN data.
- **Aerial photo** in three fixed sizes (512, 1024 or 2048 px).
- **3DBAG retries.** A 3DBAG page that fails is tried again after 2 and 5 seconds. If it still fails, the card
  draws flat-roofed blocks from BAG and AHN4 instead of failing, and does not store that model in IndexedDB.
- **Backoff.** After a failed build the card does not retry on every state update. It waits 1, 2, 4 … up to 60
  minutes, or until you press "Refresh map data".
- **Editor.** While you type in the card editor, the card waits until 1.5 s after the last change.
- **Large pages.** PDOK collections are read 1000 features per request, 3DBAG 100 per request (the API maximum).
- **No polling.** When the page stays open, the card makes no network requests.

Traffic grows with the radius. The AHN and BGT downloads scale with the area: a radius of 120 m is about four times
the 60 m numbers. 3DBAG and BGT also depend on how built-up the area is.

## Reproduce

Serve the repository root (`python3 -m http.server 8765`), open `/demo/` and look at the Network tab in the browser
developer tools. Or run a Playwright script that sums `request.sizes()` per host.
