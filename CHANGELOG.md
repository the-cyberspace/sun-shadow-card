# Changelog

## 0.3.3 — unreleased

- 3DBAG changed its web service endpoints in release v20261215. The card now loads the buildings from
  `api.3dbag.nl/latest/features/...`; the old path only redirects to a frozen archive of release v20250903 for a
  migration period, after which the 3D buildings would no longer load. The ground height is read from the new
  attribute name `b3_z_maaiveld` (with `b3_h_maaiveld` as fallback).

## 0.3.2 — 2026-12-22

- Compatible with Home Assistant 2027.1: the card editor, the card picker and configuration errors read the UI
  language from `<html lang>` (set by Home Assistant) instead of looking up the `hass` object in the page, which
  Home Assistant 2027.1 asks custom cards not to do. Nothing changes in how the card looks or works.
- Faster on large parcels: the "% of the garden in the sun" table now uses a regular grid of at most about 600
  points instead of every 0.5 m cell. For a normal garden nothing changes; on a large square (like the public demo
  location) the page no longer freezes for seconds while the card computes.
- The chosen spot in "Now & later" is shown in a darker red, so the text has enough contrast (at least 4.5:1).
- Live demo: the cards keep their place while the card loads, so the page no longer jumps (layout shift).

## 0.3.1 — 2026-12-18

- Documentation only (the card itself only gets the new version number): the README follows the same layout as the
  other projects of the-cyberspace (two rows of badges, one example dashboard, a short "See it in action" gallery).
  This release makes the new README visible in the Marketplace.

## 0.3.0 — 2026-12-17

- New look, shared with the other cards of the-cyberspace (see `STYLE.md`): a header row with an icon (option
  `icon`), title and subtitle; the same spacing (16 px padding, 12 px between blocks); and the same loading, error
  and empty states (an icon and a short text below the header, a spinner while loading).
- One muted accent colour from the icon family (`#946B1E` light, `#D6B26A` dark), following the light or dark mode
  of Home Assistant. Override it with `--sun-shadow-accent-color`. Everything else uses Home Assistant theme variables
  (spacing, radius, font sizes).
- Charts and legends in the shared style: 2 px lines, bands in the accent, the legend below the chart, buttons as
  outlined pills with the accent for the selected one.
- New test `tests/style.test.mjs` checks the shared style (CSS block, accent, header, states, card API).
- Errors loading map data show in the error colour with a short reason; loading shows a spinner.

## 0.2.8 — 2026-12-14

- Fix: in a dark theme the "shadow" swatch in the map legend was almost invisible (dark navy, no border, on a dark
  card). In dark mode the swatch now has a lighter navy fill and a thin light outline; the "bare trees" swatch gets
  the same outline with a lighter fill. The light theme is unchanged (checked pixel for pixel).

## 0.2.7 — 2026-12-14

- Fix: the "Garden" zoom of the map could open on a field next to the house instead of the own plot (#1). The card
  kept the last BRK parcel that contained the location and ignored holes in parcels, so a large municipal parcel
  with the own plot as a hole could win. It now takes the smallest parcel that contains the location and skips a
  parcel when the location lies in one of its holes. This also fixes the outbuildings (only buildings on the own
  plot), the garden share and the sun calendar for the garden.
- Holes also count for BAG footprints (inner courtyards are no longer treated as building) and for BGT areas, which
  are now drawn with their holes open.
- Models built by older versions are not used again: the IndexedDB cache key is now `v2:`. After the update the
  card builds the map once from fresh data; there is no need to press "Refresh map data".
- 3DBAG: each page is tried three times (after 2 and 5 seconds). When 3DBAG stays unreachable the card no longer
  fails as a whole: it draws flat-roofed blocks from the BAG footprint and the AHN4 height, shows a short note in the
  3D view (English, Dutch, German, French), and does not cache that model, so the next page load tries 3DBAG again.
- Tests for the data builder (`tests/`, `node --test`), run in CI.
- Thanks to the reporter of #1 for the careful analysis and the tested patch, which this fix is based on.
- Live demo on GitHub Pages (`demo/`, `scripts/build_demo.py`, workflow `Live demo`): the real card with recorded
  sample data for a public location in Gouda, light and dark mode and a simple editor. The demo makes no requests to
  PDOK or 3DBAG.
- README: status and statistics badges, the main screenshot and a link to the live demo at the top.
- README: a short Support section.

## 0.2.6 — 2026-12-13

- New icon in a light and a dark variant (`docs/images/icon-light.png`, `icon-dark.png`), part of one calm icon
  family for all projects of the-cyberspace. SVG sources in `assets/`, rendered with `scripts/render_icons.py`.
- README: the icon at the top (light or dark, following the colour scheme of the reader) and a My Home Assistant
  badge to open the repository in the Marketplace.
- No changes to the card itself.

## 0.2.5 — 2026-12-13

- Documentation only, no changes to the card: the README images now come in a light and a dark version and follow the
  colour scheme of the reader (`<picture>` with `prefers-color-scheme`), at a fixed width with equal card heights.
- `scripts/screenshots.py` (with `scripts/screenshots_page.js` and `docs/screenshots/`) makes the images again in a
  throwaway Home Assistant test instance, always at the public example location in Gouda.
- The old `docs/demo.png` is removed.

## 0.2.4 — 2026-12-13

- Documentation only, no changes to the card: the README is now fully English apart from the short Dutch section, and
  the compliance audit in `docs/` is translated to English.

## 0.2.3 — 2026-12-13

- Languages: French and German added next to English and Dutch, for the card, the visual editor (labels, view names,
  sections) and configuration errors. The editor now follows the Home Assistant language and has a `language` choice.
- English and Dutch texts reviewed: consistent "irradiance"/"instraling" and "clear sky"/"onbewolkt", clearer sunrise
  and sunset lines, "3D-schaduwweergave" for the 3D view.
- `scripts/check_i18n.py` (run by `scripts/build.py` and CI) fails on missing or extra keys and on changed `{0}`
  placeholders.
- README: "What you can do with it" with a YAML example and screenshots, a "Languages" section with how to contribute
  a translation, and a short Dutch section.

## 0.2.2 — 2026-12-13

- README: adding the card as a custom repository needs a GitHub account connected to the Marketplace.
- Release after the first successful Marketplace validation of the public repository (no code changes).

## 0.2.1 — 2026-12-13

- Network etiquette: after a failed download the card no longer retries on every Home Assistant state update; it
  waits 1, 2, 4 … up to 60 minutes ("Refresh map data" retries at once). In the card editor it waits until you stop
  typing an address (a 20-character address went from about 150 requests to 11).
- 3DBAG is fetched 100 buildings per request (was 10): about 2 requests instead of 13, and no cut-off above 200
  buildings.
- The aerial photo is kept in IndexedDB for `cache_days`: a reload or new tab downloads nothing.
- Requests to PDOK and 3DBAG send the origin of the Home Assistant page as referrer, as PDOK asks of every client.
- Credits: the 3DBAG credit links to the 3DBAG copyright page; "Data" links to THIRD_PARTY_NOTICES.md (licences and
  changes to the data). The PNPOLY notice is also in the card file.
- Visual editor: a new card starts with radius 60 m, and the label says "empty = 60 m".
- `hacs.json`: minimum Home Assistant version raised to 2026.12.0, the oldest version the card is tested on.
- README: how to use the card for sun screen and shutter automations, with a tested example sensor and automations.
- Accessibility: visible keyboard focus, labels for the date and time controls, `aria-pressed` on toggle buttons and
  names for the 3D view and the map.

## 0.2.0 — 2026-12-12

- New view `now` ("Now & later"): a time bar per place for today or tomorrow with sun, shade and sun through bare
  trees, dimmed by the measured and forecast cloud cover, and an irradiance chart (measured, clear sky, forecast and
  solar panels). Places come from the new `places` option (terrace, garden, facades, points or areas in metres from
  the card location); sensors from `irradiance_entity`, `solar_power_entity`, `cloud_cover_entity` and
  `weather_entity`. Visual editor section "Now & later (sensors)".
- Physically impossible irradiance spikes (above 1.3 × clear sky + 80 W/m²) are ignored in the chart.

## 0.1.1 — 2026-12-12

- Visual editor: the advanced options (front facade direction, cache days) are stored at the top level of the card configuration.

## 0.1.0 — 2026-12-12

First release.

- Four views: 3D shadow view, 2D shadow / sun-hours map on the aerial photo, day chart and year sun calendar.
- Any address in the Netherlands, or the Home Assistant home location.
- English and Dutch UI (follows the Home Assistant language; `language` option overrides it).
- Visual editor (`getConfigForm`), sections grid support.
- IndexedDB cache of the computed model (`cache_days`, default 30) and a "Refresh map data" link.
- Data credits on every view (3DBAG, Kadaster, AHN, Beeldmateriaal Nederland, PDOK).
