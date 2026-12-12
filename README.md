# Sun & Shadow card (Netherlands)

A Home Assistant dashboard card that shows **sun and shadow around any building in the Netherlands**:

- **3D shadow view.** You can rotate it. It shows the buildings from 3DBAG (LoD 2.2 roofs), the trees from AHN4,
  the sun path and projected shadows.
- **Shadow / sun-hours map.** A 2D map on top of the aerial photo. Tap any spot to see when it gets sun.
- **Day chart.** When the terrace, the garden and the front and rear facades get direct sun. It also shows the
  obstacle horizon and the clear-sky irradiance on the facades.
- **Sun calendar.** Sun hours on the 21st of every month, per 15 minutes.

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
view: map              # 3d | map | day | year
```

Add one card per view. All cards on a page share the chosen date and time, the tapped spot and the play button.

| Option | Default | Description |
|---|---|---|
| `view` | `map` | `3d`, `map`, `day` or `year`. |
| `address` | – | Dutch address, looked up with the PDOK Locatieserver, for example `"Markt 1, Gouda"`. |
| `latitude`, `longitude` | Home Assistant home location | Location of the building (WGS84). Used when `address` is not set. |
| `radius` | `60` | Area around the building that is loaded and shaded, in metres (max. 120). |
| `layers` | all `true` | `trees` (AHN4 tree crowns, also used for shade), `roads` (BGT roads, paving and green areas), `aerial` (aerial photo under the map). |
| `front_azimuth` | automatic | Compass direction the front facade faces, in degrees. The default is the side facing the nearest road. |
| `terrace` | automatic | Terrace point `[x, y]` in metres east/north of the address point. The default is 2.5 m behind the rear facade. |
| `title` | per view | Card title. Use `""` to hide it. |
| `language` | Home Assistant language | `en` or `nl`. |
| `cache_days` | `30` | How long the computed map model is kept in the browser (IndexedDB). `0` turns caching off. |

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

Without `address` or `latitude`/`longitude`, the card uses the home location from Home Assistant. The browser then
sends coordinates around your home to PDOK and 3DBAG (public Dutch government and university services). No other
data is sent, and nothing goes to the author of this card. Screenshots of the card show your house and garden, so be
careful when you share them.

## Data usage

The first view of a location downloads about 1.1 MB. After that, the computed model (about 170 kB) is reused from
the browser cache for 30 days. A reload costs about 40 kB (aerial photo only), and a page left open uses no data.
See [docs/data-usage.md](docs/data-usage.md) for the measurements.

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
| Address search | PDOK Locatieserver | CC0 |

The card shows these credits on every view. Keep them visible in screenshots. All services send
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
