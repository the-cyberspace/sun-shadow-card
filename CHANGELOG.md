# Changelog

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
