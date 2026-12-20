# Sun & Shadow card (Netherlands)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-dark.png">
  <img src="docs/images/icon-light.png" alt="Sun &amp; Shadow card icon: a sun, a house front and its shadow" width="96">
</picture>

[![Marketplace: available](https://img.shields.io/badge/Marketplace-available-41BDF5)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=sun-shadow-card&category=plugin)
[![Latest release](https://img.shields.io/github/v/release/the-cyberspace/sun-shadow-card?label=release)](https://github.com/the-cyberspace/sun-shadow-card/releases/latest)
[![Minimum Home Assistant version (from hacs.json)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fthe-cyberspace%2Fsun-shadow-card%2Fmain%2Fhacs.json&query=%24.homeassistant&label=Home%20Assistant&prefix=%E2%89%A5%20&color=41BDF5&logo=homeassistant&logoColor=white)](https://github.com/the-cyberspace/sun-shadow-card/blob/main/hacs.json)
[![Validate workflow status](https://img.shields.io/github/actions/workflow/status/the-cyberspace/sun-shadow-card/validate.yml?branch=main&label=validate)](https://github.com/the-cyberspace/sun-shadow-card/actions/workflows/validate.yml)
[![Licence](https://img.shields.io/github/license/the-cyberspace/sun-shadow-card?label=licence)](https://github.com/the-cyberspace/sun-shadow-card/blob/main/LICENSE)
[![Live demo on GitHub Pages](https://img.shields.io/badge/live%20demo-GitHub%20Pages-2ea44f?logo=github)](https://the-cyberspace.github.io/sun-shadow-card/)

[![GitHub stars](https://img.shields.io/github/stars/the-cyberspace/sun-shadow-card?style=flat&label=stars)](https://github.com/the-cyberspace/sun-shadow-card/stargazers)
[![Downloads of all releases](https://img.shields.io/github/downloads/the-cyberspace/sun-shadow-card/total?label=downloads)](https://github.com/the-cyberspace/sun-shadow-card/releases)
[![Last commit](https://img.shields.io/github/last-commit/the-cyberspace/sun-shadow-card?label=last%20commit)](https://github.com/the-cyberspace/sun-shadow-card/commits/main)
[![Open issues](https://img.shields.io/github/issues/the-cyberspace/sun-shadow-card?label=open%20issues)](https://github.com/the-cyberspace/sun-shadow-card/issues)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/3d-view-and-shadow-map-dark.png">
  <img alt="3D shadow view and shadow map of the town hall on the Markt in Gouda (public example location) on 21 June at 16:00" src="docs/images/3d-view-and-shadow-map-light.png">
</picture>

*Example dashboard: the 3D shadow view and the shadow map of the town hall on the Markt in Gouda (public example
location) on 21 June at 16:00.*

**See it in action.** Screenshot from a clean Home Assistant 2026.12 test instance, with public demo locations
only: the visual card editor with a live preview.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/card-editor-dark.png">
  <img alt="The visual card editor in Home Assistant: location, radius, view and the other options of the Sun & Shadow card, with a live preview" src="docs/images/card-editor-light.png" width="560">
</picture>

> **Try it live in your browser (no install required):** the [live demo](https://the-cyberspace.github.io/sun-shadow-card/)
> runs the real card with recorded sample data for a public location in Gouda, in light and dark mode, with a simple
> card editor.

A Home Assistant dashboard card that shows **sun and shadow around any building in the Netherlands**:

- **3D shadow view.** You can rotate it. It shows the buildings from 3DBAG (LoD 2.2 roofs), the trees from AHN4,
  the sun path and projected shadows.
- **Shadow / sun-hours map.** A 2D map on top of the aerial photo. Tap any spot to see when it gets sun.
- **Day chart.** When the terrace, the garden and the front and rear facades get direct sun. It also shows the
  obstacle horizon and the clear-sky irradiance on the facades.
- **Sun calendar.** Sun hours on the 21st of every month, per 15 minutes.
- **Now & later.** One time bar per place for today or tomorrow ("sun now, until 14:20 · again at 15:05"), dimmed
  by the measured and forecast cloud cover, plus a chart of the measured irradiance against the computed clear-sky
  value, the forecast and your solar panels. Places and sensors come from the card configuration.

Everything is computed in your browser from open Dutch government and university data. There is no backend, no API
key and no account. The card only works for locations in the Netherlands.

## Installation

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=sun-shadow-card&category=plugin)

### Home Assistant Marketplace

1. Open **Settings → Marketplace**, search for **Sun & Shadow card (NL)** and install it.
   Until it is listed in the Marketplace catalog, add it from its link: select **Add from link** (top
   right), paste `https://github.com/the-cyberspace/sun-shadow-card` and select **Add**. The type is detected automatically. Adding from a
   link asks you to connect a GitHub account to the Marketplace first (you enter a one-time code on GitHub).
   The first time you open the Marketplace, it asks you to confirm that you understand the risks of community content.
   The Marketplace adds the dashboard resource for you.
2. Reload the browser.

### Manual

1. Download `sun-shadow-card.js` from the [latest release](https://github.com/the-cyberspace/sun-shadow-card/releases).
2. Copy it to `<config>/www/sun-shadow-card.js`.
3. Add a dashboard resource (Settings → Dashboards → ⋮ → Resources):

```yaml
url: /local/sun-shadow-card.js
type: module
```

## What you can do with it

- **Plan your garden and terrace:** see at a glance when the terrace, the garden and each facade get direct sun, on
  any day of the year.
- **Automate sun screens and shutters:** read from the card from which direction and at which height the sun reaches
  a window, and use those numbers in an automation (see [Automations](#automations-sun-screens-and-shutters)).
- **Decide when to sit outside:** "Now & later" shows whether a spot has sun now and until when, today and tomorrow.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/day-chart-and-sun-calendar-dark.png">
  <img alt="Day chart and sun calendar for the same location: when the terrace, the garden and the facades get sun through the day and per month" src="docs/images/day-chart-and-sun-calendar-light.png">
</picture>

The 3D view at the top of this page and the day chart above, as YAML (two cards; all cards on a page share the chosen
date and time):

```yaml
type: vertical-stack
cards:
  - type: custom:sun-shadow-card
    latitude: 52.01155
    longitude: 4.71076
    view: 3d
  - type: custom:sun-shadow-card
    latitude: 52.01155
    longitude: 4.71076
    view: day
```

Leave out `latitude` and `longitude` to use your Home Assistant home location, or use `address: "Street 1, Town"`.

## Configuration

The card has a visual editor. In YAML:

```yaml
type: custom:sun-shadow-card
view: map              # 3d | map | day | year | now
```

Add one card per view. All cards on a page share the chosen date and time, the tapped spot and the play button.

| Option | Default | Description |
|---|---|---|
| `view` | `map` | `3d`, `map`, `day`, `year` or `now`. |
| `address` | – | Dutch address, looked up with the PDOK Locatieserver, for example `"Markt 1, Gouda"`. |
| `latitude`, `longitude` | Home Assistant home location | Location of the building (WGS84). Used when `address` is not set. |
| `radius` | `60` | Area around the building that is loaded and shaded, in metres (max. 120). |
| `layers` | all `true` | `trees` (AHN4 tree crowns, also used for shade), `roads` (BGT roads, paving and green areas), `aerial` (aerial photo under the map). |
| `front_azimuth` | automatic | Compass direction the front facade faces, in degrees. The default is the side facing the nearest road. |
| `terrace` | automatic | Terrace point `[x, y]` in metres east/north of the address point. The default is 2.5 m behind the rear facade. |
| `title` | per view | Card title. Use `""` to hide the header row. |
| `icon` | `mdi:weather-sunny` | Icon in the header. |
| `language` | Home Assistant language | `en`, `nl`, `fr` or `de`. |
| `cache_days` | `30` | How long the computed map model is kept in the browser (IndexedDB). `0` turns caching off. |
| `places` | terrace, garden, rear and front facade | Only for `view: now`. List of places, see below. |
| `irradiance_entity` | – | Only for `view: now`. Sensor with the measured global irradiance in W/m² (for example from a weather station or the KNMI integration). |
| `solar_power_entity` | – | Only for `view: now`. Sensor with the current solar panel power in W. It is drawn scaled to the measured irradiance. |
| `cloud_cover_entity` | – | Only for `view: now`. Sensor with the cloud cover in %, used for the past part of today. |
| `weather_entity` | first `weather.*` entity | Only for `view: now`. Weather entity with an hourly forecast that includes `cloud_coverage`. Set to `null` to turn the forecast off. |

### Places for "Now & later"

Without `places` the card shows the automatic terrace, the garden (share of the parcel in the sun) and the rear and
front facade (window points 0.6 m in front of the wall at 1.5 m height). Each entry in `places` can have:

| Key | Default | Description |
|---|---|---|
| `type` | `point` when `x`/`y` are set, else `terrace` | `terrace`, `garden`, `rear`, `front` or `point`. |
| `name` | per type | Name shown in front of the time bar. |
| `x`, `y` | – | For `point` (and to move the `terrace`): metres east and north of the card location. |
| `size` | `0` (`2` for the terrace) | Side of a square area in metres around `x`/`y`; the bar shows the share of the area in the sun. |
| `height` | `1.2` (facades `1.5`) | Height above the ground in metres (eye or sitting height, or the middle of a window). |
| `azimuth` | facade direction | Makes a point a window facing this compass direction: no sun when the sun is behind it. |
| `window_top` | `2.2` | Top of the window in metres, used for "sun patch up to … m into the room" after tapping a bar. |

In winter (October to April) a place that only gets sun through bare trees counts as half sun. Measured irradiance
values above 1.3 × the clear-sky value + 80 W/m² are physically impossible and are ignored (some weather services
report spikes of several hundred W/m² right after sunrise).

```yaml
type: custom:sun-shadow-card
view: now
irradiance_entity: sensor.weather_station_solar_radiation
solar_power_entity: sensor.solar_power
weather_entity: weather.home
places:
  - type: terrace
    name: Terrace
  - name: Back of the garden
    x: 4
    y: -18
    size: 3
  - type: rear
    name: Living room
  - name: Bedroom window
    x: -2
    y: 5
    height: 4.5
    azimuth: 20
```

Example with every option:

```yaml
type: custom:sun-shadow-card
view: 3d
address: "Markt 1, Gouda"
radius: 80
layers:
  trees: true
  roads: true
  aerial: false
front_azimuth: 300
terrace: [3, -8]
title: Town hall
language: en
cache_days: 30
```

## Look and theming

The card follows the shared [card style](STYLE.md) of the cards of the-cyberspace: a standard Home Assistant card
with only theme variables, so it works in every theme, light and dark. It has a header row with an icon, the same
spacing and the same loading, error and empty states as the other cards, and one muted accent colour
(`#946B1E` in light mode, `#D6B26A` in dark mode). Change the accent in your theme:

```yaml
my-theme:
  sun-shadow-accent-color: "#2E7D32"
```

The colours of the drawing itself (sun, shadow, buildings, trees) have a meaning and are not changed by the accent.

## Automations: sun screens and shutters

The card creates no entities: it shows you **when** and **from which direction** the sun reaches your facades,
windows and terrace. You use those numbers in normal Home Assistant automations with the built-in `sun.sun` entity
(attributes `azimuth` and `elevation`).

**Read the numbers from the card.**

1. Open the **day chart** (`view: day`) or **Now & later** (`view: now`) on a sunny summer day and look at the bar of
   the facade or window, for example "Rear facade 12:40–17:55".
2. Set those times with the time slider of the map or the 3D view (all cards share the chosen date and time). Their
   header then shows the sun position at that moment, for example "sun 182° · 38° high" and "sun 287° · 11° high".
3. Use the lowest and highest **azimuth** as the window, and the **elevation** at which the bar ends (trees and
   neighbouring buildings) as the minimum height. Check a winter day too: in winter the sun is lower and further
   south.

**A sensor for "sun on the rear facade".** Put this in `configuration.yaml` (or a package) and replace 180, 290 and 12
with your own numbers:

```yaml
template:
  - binary_sensor:
      - name: "Sun on rear facade"
        unique_id: sun_on_rear_facade
        state: >
          {% set az = state_attr('sun.sun', 'azimuth') | float(0) %}
          {% set el = state_attr('sun.sun', 'elevation') | float(0) %}
          {{ 180 <= az <= 290 and el >= 12 }}
```

**Automations** (in `automations.yaml`, or paste each one into a new automation in YAML mode). The entity IDs are
examples: replace `cover.rear_sun_screen`, `cover.bedroom_shutters`, `sensor.solar_irradiance` and
`sensor.outdoor_temperature` with your own, or remove the conditions you do not need.

```yaml
- alias: "Sun screen down when the sun reaches the rear facade"
  id: sun_screen_down_rear_facade
  triggers:
    - trigger: state
      entity_id: binary_sensor.sun_on_rear_facade
      to: "on"
      for: "00:10:00"
  conditions:
    # optional: only when the sun is strong enough (a weather station or the KNMI integration)
    - condition: numeric_state
      entity_id: sensor.solar_irradiance
      above: 300
  actions:
    - action: cover.close_cover
      target:
        entity_id: cover.rear_sun_screen

- alias: "Sun screen up when the sun has left the rear facade"
  id: sun_screen_up_rear_facade
  triggers:
    - trigger: state
      entity_id: binary_sensor.sun_on_rear_facade
      to: "off"
      for: "00:15:00"
  actions:
    - action: cover.open_cover
      target:
        entity_id: cover.rear_sun_screen

- alias: "Bedroom shutters down on hot afternoons"
  id: bedroom_shutters_heat
  triggers:
    - trigger: numeric_state
      entity_id: sun.sun
      attribute: azimuth
      above: 200
  conditions:
    - condition: numeric_state
      entity_id: sun.sun
      attribute: elevation
      above: 15
    - condition: numeric_state
      entity_id: sensor.outdoor_temperature
      above: 24
  actions:
    - action: cover.set_cover_position
      target:
        entity_id: cover.bedroom_shutters
      data:
        position: 20

- alias: "Bedroom shutters up after sunset"
  id: bedroom_shutters_sunset
  triggers:
    - trigger: sun
      event: sunset
      offset: "00:30:00"
  actions:
    - action: cover.open_cover
      target:
        entity_id: cover.bedroom_shutters
```

Notes:

- The `for:` times stop the screen from going up and down when a cloud passes. Wind protection for screens and
  awnings belongs in a separate automation with a higher priority (for example: up when the wind speed is above
  your limit).
- For an **awning** (horizontal sun canopy), "open" usually means rolled out. Check how your awning reports it
  before you copy the `open_cover` / `close_cover` lines.
- Other ideas: close the curtains on the sunny side before a warm afternoon, switch off the garden lights later in
  summer, send a notification when the terrace gets sun, or preheat less in the morning when the sun will shine on
  the living-room windows. The Now & later view shows the same times for today and tomorrow.

## Privacy and data use

Your browser fetches the map data directly from PDOK (run by the Dutch Kadaster) and 3DBAG (TU Delft / 3DGI). These
requests contain:

- a bounding box in RD coordinates around the card location. Without `address` or `latitude`/`longitude` that is
  the home location from Home Assistant, so the services can see roughly where your home is;
- the address you entered, when you use `address` (sent to the PDOK Locatieserver);
- like any web request, your IP address and browser type;
- the origin of your Home Assistant page (for example `http://homeassistant.local:8123`), never the path. PDOK asks
  every client to send a referrer so it can tell applications apart. Home Assistant normally sends none, so the card
  sends only the origin.

Nothing else is sent: no entity states, no account data and no telemetry. Nothing goes to the author of this card.
The computed model and the aerial photo are stored only in your own browser (IndexedDB, `cache_days`). Screenshots
of the card show your house and garden, so be careful when you share them.

### Data usage

The first view of a location downloads about 1.1 MB in 10 requests. After that, the computed model (about 170 kB)
and the aerial photo are reused from the browser for 30 days, so a reload or a new tab costs nothing. A page left open
uses no data. After a failed download the card waits (1, 2, 4 … up to 60 minutes) before it tries again, and in the
card editor it waits until you stop typing. See [docs/data-usage.md](docs/data-usage.md) for the measurements.

## How it works

- AHN4 DSM minus DTM gives a height raster with 1 m cells. Cells outside BAG buildings that are higher than 2.5 m
  count as trees. From October to April, trees count as bare and let about 50% of the light through.
- For the terrace and both facades, a horizon profile (every 2°) is ray-cast through that raster. A spot has sun
  when the sun is above that horizon. A facade also needs the sun in front of it.
- The sun position uses the NOAA approximation. The clear-sky irradiance on the facades uses the Meinel model.
- The 3D view draws the 3DBAG LoD 2.2 roofs and walls with projected shadows. When 3DBAG stays unreachable (each
  page is tried three times), the buildings are drawn as flat-roofed blocks from the BAG footprint and the AHN4
  height, and the card says so. That model is not cached, so the next page load tries 3DBAG again.
- The own parcel is the smallest BRK parcel that contains the location. Holes in parcels count: a large municipal
  parcel that has the own plot as a hole is skipped.
- RD New coordinates are rotated to true north (meridian convergence). This keeps shadows aligned with the aerial
  photo.

## Data sources and attribution

| What | Source | Licence |
|---|---|---|
| 3D buildings (LoD 2.2) | © 3DBAG by tudelft3d and 3DGI | CC BY 4.0 |
| Building footprints | BAG, © Kadaster, via PDOK | Public Domain Mark |
| Parcel outline | BRK Kadastrale kaart, © Kadaster, via PDOK | CC BY 4.0 |
| Roads, paving, green areas | BGT via PDOK | CC0 |
| Heights and trees | AHN4 0.5 m via PDOK WCS | CC0 |
| Aerial photo | © Beeldmateriaal Nederland via PDOK | CC BY 4.0 |
| Address search | PDOK Locatieserver | open service (coordinates only) |

The card shows these credits on every view; "Data" links to [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), which
lists the licences and how the card changes the data. Keep the credits visible in screenshots.

This card is an independent project. It is not made, endorsed or supported by PDOK, Kadaster, Beeldmateriaal
Nederland, Rijkswaterstaat / AHN, TU Delft, 3DGI or the Home Assistant project. All services send
`Access-Control-Allow-Origin: *`, so the browser can call them directly. See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details. The card bundles no third-party libraries.

## Languages

The card, its visual editor and its error messages are available in English, Dutch (Nederlands), French (Français)
and German (Deutsch). The card follows the language of your Home Assistant profile; set `language` to choose one
yourself. Other languages fall back to English. Dates and month names come from your browser in the same language.

### Contributing a translation

All texts are in the `SSC_I18N` object at the top of `src/sun-shadow-card.js`. To add or improve a language:

1. Copy the `en` block, give it the two-letter language code and translate the texts. Keep the keys and the `{0}`,
   `{1}` … placeholders unchanged.
2. Add the language to `LANGUAGES` in `scripts/check_i18n.py` and to the `language` options in `getConfigForm`.
3. Run `python3 scripts/build.py`. It runs `scripts/check_i18n.py`, which fails on missing or extra keys and on
   changed placeholders.
4. Open a pull request. Please follow the wording Home Assistant uses in your language.

### Nederlands

Een dashboardkaart voor Home Assistant die zon en schaduw rond elk gebouw in Nederland laat zien: een draaibare
3D-schaduwweergave, een schaduw-/zonurenkaart op de luchtfoto, een daggrafiek, een zonnekalender en "Nu & straks"
met een tijdbalk per plek. Alles wordt in je browser berekend uit open data van PDOK (Kadaster), AHN en 3DBAG; er is
geen server, API-sleutel of account nodig. Installeren gaat via de Home Assistant Marketplace (zie
[Installation](#installation)). De kaart en de editor volgen de taal van je Home Assistant-profiel (Engels,
Nederlands, Frans of Duits); met `language: nl` kies je zelf een taal. Verbeteringen aan de Nederlandse teksten zijn
welkom als pull request, zie [Contributing a translation](#contributing-a-translation).

**Wat kun je ermee?** Zien wanneer je terras, tuin en gevels zon krijgen (elke dag van het jaar), de getallen
gebruiken voor automatiseringen van zonnescherm en rolluiken, en zien of een plek nu zon heeft en tot wanneer.

## Development

The [live demo](https://the-cyberspace.github.io/sun-shadow-card/) runs the card outside Home Assistant, with a
small fake `hass` object at a public location (the town hall on the Markt in Gouda). It is built from `demo/` and
`dist/sun-shadow-card.js` by `scripts/build_demo.py` and published on GitHub Pages by the `Live demo` workflow
whenever the card or the demo changes on `main`. The map data in `demo/data/` was recorded once with
`scripts/record_demo_data.py`; the demo answers the card's requests from these files and blocks all others, so it
never calls PDOK or 3DBAG. The "Now & later" sensors are generated sample values.

To run it locally: `python3 scripts/build_demo.py --mdi <path to mdi.js from the @mdi/js npm package>`, then
`python3 -m http.server -d _site`. Optional query parameters: `?date=2026-06-21&time=14:00&views=3d,map&lang=nl&theme=dark`.

The source is `src/sun-shadow-card.js`. Run `python3 scripts/build.py` to copy it to `dist/` and check the version,
the credits, the translations and that no private addresses are in the file. `node --test tests/*.test.mjs` runs
the tests of the data builder with a small synthetic neighbourhood and no network. Releases are built by GitHub Actions from a `vX.Y.Z` tag.

## Support this project

⭐ If this project is useful to you, please give it a star on GitHub. It helps other Home Assistant users find it,
and it keeps me motivated to keep improving it. Bug reports, ideas and pull requests are just as
welcome: open an issue or a discussion.

## Contributing

Bug reports, ideas, translations and pull requests are welcome. Please read the short
[contributing guide](https://github.com/the-cyberspace/.github/blob/main/CONTRIBUTING.md) first.

New ideas and extensions are always welcome. Open a
[feature request](https://github.com/the-cyberspace/sun-shadow-card/issues/new?template=feature_request.yml) and describe what you would like to see.

This project builds on other open source projects and open data. You can find them in
[Why open source](https://the-cyberspace.github.io/open-koppelingen/en/open-source/).

## Licence

MIT, see [LICENSE](LICENSE). The data keeps its own licence, see above.
