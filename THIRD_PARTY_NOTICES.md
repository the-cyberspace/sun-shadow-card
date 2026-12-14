# Third-party notices

The MIT licence in [LICENSE](LICENSE) covers the code in this repository. The card bundles **no third-party
libraries**. It downloads open data at runtime, directly from the services below. That data keeps its own licence.
It is not part of this repository, except for the small recorded extract for the live demo (see
[Live demo](#live-demo)).

## Data

| Data | Provider | Licence | Credit shown by the card |
|---|---|---|---|
| 3D buildings, LoD 2.2 ([3DBAG](https://3dbag.nl)) | 3D geoinformation research group (TU Delft) and 3DGI | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | "© 3DBAG by tudelft3d and 3DGI", linked to the [3DBAG copyright page](https://docs.3dbag.nl/en/copyright/) |
| Parcels (BRK Kadastrale kaart) | Kadaster via PDOK | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | "© Kadaster" |
| Building footprints (BAG) | Kadaster via PDOK | [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) | "© Kadaster" (shared with BRK) |
| Aerial photo (Luchtfoto Actueel, 8 cm) | Beeldmateriaal Nederland via PDOK | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ("Naamsvermelding verplicht, Beeldmateriaal.nl") | "© Beeldmateriaal Nederland" (while the photo is shown) |
| Heights (AHN4 DSM/DTM 0.5 m) | Rijkswaterstaat / AHN via PDOK | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | "AHN" |
| Roads, paving, green areas (BGT) | via PDOK | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | "PDOK" |
| Address search (PDOK Locatieserver, only when `address` is set) | PDOK | open, free service; only the coordinates of the address are used | "PDOK" |

On the 3D view and the map, the credits sit in the bottom-right corner of the drawing. The day chart, the sun
calendar and "now & later" show them below the card. The word "Data" in the credits links to this file. Keep these
credits visible when you publish screenshots.

**Changes to the data.** The card does not redistribute the data unchanged. In your browser it crops the data to the
chosen radius, converts coordinates, simplifies 3DBAG roofs and walls, derives a 1 m height raster and tree mask from
AHN4 (DSM minus DTM), and combines everything into shadow and sun-hour maps. The computed model and the aerial photo
are kept in the browser (IndexedDB) for `cache_days`. The data is provided "as is" by its licensors, without
warranties; see the licences linked above.

**No endorsement.** This card is an independent project. It is not made, endorsed or supported by PDOK, Kadaster,
Beeldmateriaal Nederland, Rijkswaterstaat / AHN, TU Delft, 3DGI or the Home Assistant project. Their names are used
only to credit the data.

## Live demo

The live demo on GitHub Pages (built from `demo/` by `scripts/build_demo.py`) runs the card with recorded sample data,
so that visitors of the demo never send requests to PDOK or 3DBAG:

- `demo/data/` holds the answers of the services in the table above (3DBAG, BAG, BGT, BRK parcels, AHN4 DSM/DTM and
  four aerial photos) for one public example location, the town hall on the Markt in Gouda, recorded once with
  `scripts/record_demo_data.py`. They are unchanged and keep the licences and credits listed above; the card shows
  the credits in the demo as it does in Home Assistant.
- The sensor values in "Now & later" in the demo are generated sample values, not measurements.
- The demo site includes the paths of the few [Material Design Icons](https://pictogrammers.com/library/mdi/) it uses
  (by Pictogrammers, Pictogrammers Free License; the icons are under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)), taken from the `@mdi/js`
  package when the site is built. They are not part of this repository or of the card.

## Algorithms

These are published formulas, reimplemented from their descriptions:

- Sun position: NOAA low-precision solar position approximation (about ±0.3°). Refraction uses Sæmundsson's formula.
- Clear-sky direct irradiance: Meinel & Meinel (1976) air-mass model, with the Kasten & Young (1989) air mass.
- WGS84 → RD New (EPSG:28992): the polynomial approximation of Schreutelkamp & Strang van Hees (about ±1 m).
- Polygon clipping: Sutherland–Hodgman.
- Point in polygon: the crossing test published by W. Randolph Franklin (PNPOLY). The original notice follows:

  > Copyright (c) 1970-2003, Wm. Randolph Franklin
  >
  > Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
  > documentation files (the "Software"), to deal in the Software without restriction, including without limitation
  > the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
  > to permit persons to whom the Software is furnished to do so, subject to the following conditions:
  > 1. Redistributions of source code must retain the above copyright notice, this list of conditions and the
  >    following disclaimers.
  > 2. Redistributions in binary form must reproduce the above copyright notice in the documentation and/or other
  >    materials provided with the distribution.
  > 3. The name of W. Randolph Franklin may not be used to endorse or promote products derived from this Software
  >    without specific prior written permission.
  >
  > THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED
  > TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
  > THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
  > CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
  > DEALINGS IN THE SOFTWARE.
