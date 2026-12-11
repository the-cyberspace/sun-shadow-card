# Sun & Shadow card (work in progress, private)

A Home Assistant Lovelace card that shows where the sun is, which facades of your home get direct sun, and where the shadows of surrounding buildings fall during the day.

> Status: early development. Not usable yet.

## Scope (first release)

- Card only (no integration). Uses Home Assistant's own `sun.sun` entity and the home location from the core config.
- Netherlands only: building footprints and heights come from the open 3D BAG dataset.
- Fallback outside the Netherlands (later): OpenStreetMap `building:levels`.

## Planned features

- Map of the home and neighbouring buildings with the current shadow polygons.
- Timeline slider for the current day (sunrise to sunset) and season presets.
- Per-facade sun exposure (hours of direct sun per side).
- Optional cover/awning entities shown on the map.

## Data sources and licences

- 3D BAG (api.3dbag.nl), CC BY 4.0.
- PDOK Locatieserver, BRT achtergrondkaart and aerial imagery (open data).
- OpenStreetMap / Overpass (ODbL), fallback only.

## Installation

Not available yet. It will be installable as a custom repository in HACS once a first release exists.

## Licence

To be decided before the repository is made public.
