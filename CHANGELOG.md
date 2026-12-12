# Changelog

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
