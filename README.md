# Sun & Shadow card (Netherlands)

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

![Demo at a public location (Gouda town hall)](docs/demo.png)

## Installation

### Home Assistant Marketplace (HACS)

1. Open the Marketplace (HACS), search for **Sun & Shadow card (NL)** and install it. Until the card is listed,
   add `https://github.com/the-cyberspace/sun-shadow-card` as a custom repository of type **Dashboard**.
2. Reload the browser.

### Manual

1. Download `sun-shadow-card.js` from the [latest release](https://github.com/the-cyberspace/sun-shadow-card/releases).
2. Copy it to `<config>/www/sun-shadow-card.js`.
3. Add a dashboard resource (Settings → Dashboards → ⋮ → Resources):

```yaml
url: /local/sun-shadow-card.js
type: module
```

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
| `title` | per view | Card title. Use `""` to hide it. |
| `language` | Home Assistant language | `en` or `nl`. |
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

## Privacy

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

## Data usage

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
- The 3D view draws the 3DBAG LoD 2.2 roofs and walls with projected shadows.
- RD New coordinates are rotated to true north (meridian convergence). This keeps shadows aligned with the aerial
  photo.

## Data sources and credits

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

## Demo and development

`demo/index.html` runs the card outside Home Assistant. It uses a small fake `hass` object at a public location (the
town hall on the Markt in Gouda). Serve the repository root over http (`python3 -m http.server`) and open `/demo/`.
Optional query parameters: `?date=2026-06-21&time=14:00&lat=52.0907&lon=5.1214&views=3d,map&lang=nl`.

The source is `src/sun-shadow-card.js`. Run `python3 scripts/build.py` to copy it to `dist/` and check the version,
the credits and that no private addresses are in the file. Releases are built by GitHub Actions from a `vX.Y.Z` tag.

## Licence

MIT, see [LICENSE](LICENSE). The data keeps its own licence, see above.
