# Data usage

Measured on 12 December 2026 with headless Chromium 1255 (Playwright 1.65.2). The test opened `demo/index.html`
with all four views at a public location: the town hall on the Markt in Gouda, radius 60 m, all layers on. The
viewport was 1280 × 1600 px. The numbers are transferred bytes (headers + body) to external hosts. Loading the card
script itself (about 86 kB) is not counted.

| Situation | Requests | Transferred | What |
|---|---:|---:|---|
| First view of a location | 21 | 1144 kB | AHN4 WCS 519 kB (2), BGT 432 kB (3), 3DBAG 128 kB (13 pages), aerial photo 40 kB, BAG 19 kB, BRK 6 kB |
| Page left open for 1 hour | 0 | 0 kB | the sun is recomputed locally once a minute |
| Zoom (garden ↔ area), aerial photo off/on, window resized 3× | 1 | 66 kB | one aerial photo for the other zoom level |
| Page reloaded | 1 | 40 kB | aerial photo only; the model comes from IndexedDB |
| New tab, same browser | 1 | 40 kB | same as a reload |

Compared with the first prototype (11 December 2026), a reload went down from 674 kB to 40 kB. Resizing the window
no longer downloads a new aerial photo.

## How the card keeps traffic low

- **One build per location.** The card downloads the raw data once and computes a compact model (height raster,
  footprints, 3D roofs, facades). For the demo location (radius 60 m) it is 169 kB. Several cards on one page share it.
- **IndexedDB cache.** The model is stored in the browser for `cache_days` (default 30). It holds at most eight
  locations; the oldest is removed first. With `cache_days: 0` nothing is stored.
- **"Refresh map data"** below each card rebuilds the model on demand, for example after new 3DBAG or AHN data.
- **Aerial photo** in three fixed sizes (512, 1024 or 2048 px). The photo is shared between cards and kept in memory
  for the session.
- **No polling.** When the page stays open, the card makes no network requests.

Traffic grows with the radius. The AHN and BGT downloads scale with the area: a radius of 120 m is about four times
the 60 m numbers. 3DBAG and BGT also depend on how built-up the area is.

## Reproduce

Serve the repository root (`python3 -m http.server 8765`), open `/demo/` and look at the Network tab in the browser
developer tools. Or run a Playwright script that sums `request.sizes()` per host.
