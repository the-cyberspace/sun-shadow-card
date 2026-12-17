# Card style

One style for the dashboard cards of the-cyberspace: `cache-stats-card`, `ensemble-plume-card`,
`river-level-card` and `sun-shadow-card`. This file is identical in each of those repositories.
Version 1 (December 2026).

The aim: a card from this family looks like a normal Home Assistant card in every theme, light and dark,
and the cards look like each other. The only personal touch is one muted accent colour per card, taken
from the icon family of the repositories.

## 1. Principles

1. **Home Assistant first.** A card is an `ha-card` with Home Assistant theme variables. It has no
   theming system of its own, no `styles:` option and no template CSS.
2. **Theme variables only**, always with a fallback (`var(--ha-space-4, 16px)`). The one exception is
   the accent default (section 3). With theme variables, every theme and both light and dark work.
3. **One accent per card, muted.** The accent is used for the header icon, the main data series, the
   selected control and progress bars. Body text is never in the accent colour.
4. **The same anatomy everywhere:** header row, content, then legend and footer. The same spacing and
   the same states for loading, error and empty.
5. **No logos or images of others**, no emoji, no bright colours. Status colours come from Home Assistant
   (`--error-color`, `--warning-color`, `--success-color`) and are only used for status.

## 2. Anatomy and spacing

```text
ha-card (padding 16, column gap 12)
├── .tc-head     icon 36 · title + subtitle · optional aside (value, time, buttons)
├── content      chart / map / tiles / table; or one .tc-msg state
├── .tc-legend   below the chart
└── .tc-foot     meta line and data credits (small, secondary)
```

- Card padding is `--ha-space-4` (16 px). The gap between blocks is `--ha-space-3` (12 px), and the
  gap inside a block is `--ha-space-2` (8 px). Spacing comes from Home Assistant's 4 px scale
  (`--ha-space-1` to `--ha-space-20`).
- Radius:
  - the card itself uses `--ha-card-border-radius` (through `ha-card`);
  - surfaces inside the card (map, chart background, tiles) use `--ha-border-radius-lg` (12 px);
  - small bars and swatches use 2 to 4 px;
  - buttons, chips and the header icon use `--ha-border-radius-pill`.
- Grid: `getGridOptions()` returns `{ columns: 12, min_columns: 6, rows: "auto" }`. A card that needs
  the full width, like the 3D view of `sun-shadow-card`, uses `columns: "full"`. Height follows the
  content.

## 3. Colour

| Use | Variable |
| --- | --- |
| Text, values | `--primary-text-color` |
| Labels, axes, meta, credits | `--secondary-text-color` |
| Grid lines, borders, tracks | `--divider-color` |
| Subtle surfaces (tiles, chart background) | `--secondary-background-color` or `color-mix(in srgb, var(--primary-text-color) 4%, transparent)` |
| Accent | `--tc-accent` (below) |
| Status | `--error-color`, `--warning-color`, `--success-color`, `--info-color` |

The accent is set once per card:

```css
:host { --tc-accent: var(--<card>-accent-color, light-dark(<light>, <dark>)); }
```

- `--<card>-accent-color` lets a theme or card_mod user override the accent.
- The default comes from the icon family. `light-dark()` follows Home Assistant's own light or dark
  mode, because the frontend sets `color-scheme`. The card does not read `darkMode` itself.

| Card | Override variable | Light | Dark |
| --- | --- | --- | --- |
| cache-stats-card | `--cache-stats-accent-color` | `#4A5E94` | `#A3B2DE` |
| ensemble-plume-card | `--ensemble-plume-accent-color` | `#7A5C80` | `#C2A7C7` |
| river-level-card | `--river-level-accent-color` | `#3C6A8A` | `#93B8D2` |
| sun-shadow-card | `--sun-shadow-accent-color` | `#946B1E` | `#D6B26A` |

Every accent has at least 3:1 contrast on `#FFFFFF` (light) and on `#1C1C1C` (dark). That is the
WCAG level for graphics. Derived tones are made with `color-mix()`, never with new hex values:

| Tone | Mix |
| --- | --- |
| Icon background | accent 20 % |
| Selected control | accent 20 % background, accent 60 % border |
| Chart band 50 % | accent 35 % |
| Chart band 90 % | accent 18 % |

Data with its own meaning keeps its own colours, for example the phase colours a user sets in
`river-level-card` or the shadow and sun colours of the map in `sun-shadow-card`. Those colours are
documented in the card's README and can still be changed with an option or a variable.

## 4. Typography

Use Home Assistant's type scale, and never fixed pixel sizes in options.

| Element | Size | Weight |
| --- | --- | --- |
| Title | `--ha-font-size-l` (16) | `--ha-font-weight-medium` |
| Subtitle, meta, legend, labels | `--ha-font-size-s` (12) | normal |
| Body, messages | `--ha-font-size-m` (14) | normal |
| Main value (one per card at most) | `--ha-font-size-3xl` (28) | medium, `tabular-nums` |
| Tile value | `--ha-font-size-l` (16) | medium, `tabular-nums` |
| Axis labels in SVG | 11 px | normal (the SVG scales with the card) |
| Credits | `--ha-font-size-xs` (10) | normal |

## 5. Header row

```html
<div class="tc-head">
  <ha-icon class="tc-icon" icon="mdi:..."></ha-icon>
  <div class="tc-titles"><div class="tc-title">Title</div><div class="tc-sub">Subtitle</div></div>
  <div class="tc-aside">optional</div>
</div>
```

- The icon is 36 px with a 24 px glyph on a pill of accent 20 %, the same as the tile card's icon.
  Every card has a fixed default icon that the `icon` option can replace.
- The title is the configured title, else the entity name, else the card name. An empty title
  (`""`) hides the whole header row.
- The subtitle holds context in secondary text: the location, the time of the data or the total.
- The aside is for a small value or the view buttons. It wraps below the title on narrow cards.

## 6. States

Every card shows its states in the same way: below the header (the header stays, so you can see which
card it is) as one `.tc-msg` line with an icon and a short text.

| State | Icon | Icon colour | Example |
| --- | --- | --- | --- |
| Not configured | `mdi:cog-outline` | secondary | "Choose the water level sensor." |
| Loading | `<ha-spinner size="small">` | (spinner) | "Loading map data…" |
| Entity not found | `mdi:alert-circle-outline` | `--warning-color` | "Entity not found: sensor.x" |
| Error | `mdi:alert-circle-outline` | `--error-color` | "Map data not loaded (HTTP 503)." |
| Empty | `mdi:information-outline` | secondary | "No data yet." |

- Texts are translated (en, nl, de, fr) and say what to do where possible.
- `setConfig()` throws a translated `Error` for an invalid config, so Home Assistant shows its own
  error card.

## 7. Charts and legends

- Charts are inline SVG with theme colours.
  - Grid lines: 1 px `--divider-color`. A dashed line marks a special value, such as 0 °C or "now".
  - Axis labels: 11 px `--secondary-text-color`, set in the card's font (`font-family: inherit`).
- Series:
  - The main series is a 2 px accent line with round joins and no points.
  - A forecast is the same line, dashed (6 4).
  - Ranges are accent bands at 35 % (50 % of members) and 18 % (90 %).
  - Bars are accent with a 2 px top radius. Zero or missing values are `--divider-color`.
  - Use other colours only for data with its own meaning (section 3).
- Hover or touch shows a vertical 1 px `--secondary-text-color` cursor, a 4 px dot in the series colour
  and one tooltip line. The tooltip has a card background, a 1 px `--divider-color` border, an 8 px
  radius and 12 px text.
- The legend sits below the chart: `.tc-legend` in 12 px secondary text with a 16 px gap.
  - Line series get a 16 × 2 px swatch (dashed for a forecast).
  - Areas and bars get a 16 × 8 px swatch with a 2 px radius.
- Charts get `role="img"` and an `aria-label` that names what they show.

## 8. Controls

- View buttons, chips and quick buttons share one shape:
  - pill, 32 px high, 12 px text;
  - 1 px `--divider-color` border and no fill;
  - selected: accent 20 % fill and accent 60 % border.
- Every control has `:focus-visible { outline: 2px solid var(--tc-accent); outline-offset: 2px; }`.
- Clickable values open the more-info dialog (`hass-more-info`), as in Home Assistant itself.

## 9. Footer and credits

- `.tc-foot` holds the meta line (for example the update time) and the data credits in
  `--ha-font-size-xs` secondary text.
- Credit links are underlined in the text colour. Credits that a licence requires stay visible in
  every view and every screenshot.

## 10. Card API (Home Assistant developer guidelines)

- `getStubConfig(hass)` returns a working config. It finds a suitable entity where it can and keeps a
  fallback.
- `getConfigForm()` describes the visual editor as an ha-form schema with selectors:
  - `computeLabel` and `computeHelper` give translated labels and help;
  - the order is entity first, then title and icon, then the display switches, then advanced
    options in an expandable;
  - the `language` option is last.
- `getGridOptions()` follows section 2. `getCardSize()` is an estimate for the masonry view (1 = 50 px).
- `window.customCards` gets a `documentationURL`, and `preview: true` when the stub config works in any home
  (`sun-shadow-card` has `preview: false`: it needs a location in the Netherlands and loads map data).
- i18n:
  - English, Dutch, German and French;
  - the language comes from the `language` option, else Home Assistant, else the browser;
  - numbers and dates use `Intl` with the Home Assistant locale.
- The console banner shows the card name and version, using the light accent.
- No network requests unless the card's purpose needs them (only `sun-shadow-card` fetches open map
  data). No external fonts, scripts or images.

## 11. Shared CSS

Each card contains this block verbatim. The test `tests/style.test.mjs` checks that the block in the
card source is identical to the one in this file.

```css
/* tc-style 1: shared card style, see STYLE.md (keep identical in every card) */
ha-card { box-sizing: border-box; height: 100%; overflow: hidden; padding: var(--ha-space-4, 16px); display: flex; flex-direction: column; gap: var(--ha-space-3, 12px); }
.tc-head { display: flex; align-items: center; gap: var(--ha-space-3, 12px); min-width: 0; flex-wrap: wrap; }
.tc-icon { flex: none; width: 36px; height: 36px; border-radius: var(--ha-border-radius-pill, 9999px); display: inline-flex; align-items: center; justify-content: center; color: var(--tc-accent); background: color-mix(in srgb, var(--tc-accent) 20%, transparent); --mdc-icon-size: 24px; }
.tc-titles { flex: 1 1 160px; min-width: 0; display: flex; flex-direction: column; }
.tc-title { font-size: var(--ha-font-size-l, 16px); font-weight: var(--ha-font-weight-medium, 500); line-height: var(--ha-line-height-condensed, 1.2); color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tc-sub { font-size: var(--ha-font-size-s, 12px); line-height: var(--ha-line-height-condensed, 1.2); color: var(--secondary-text-color); margin-top: 2px; overflow-wrap: anywhere; }
.tc-aside { display: flex; align-items: center; gap: var(--ha-space-2, 8px); flex-wrap: wrap; margin-left: auto; }
.tc-msg { display: flex; align-items: center; gap: var(--ha-space-2, 8px); padding: var(--ha-space-2, 8px) 0; font-size: var(--ha-font-size-m, 14px); line-height: var(--ha-line-height-normal, 1.6); color: var(--secondary-text-color); }
.tc-msg > ha-icon { flex: none; --mdc-icon-size: 24px; color: var(--secondary-text-color); }
.tc-msg.warning > ha-icon { color: var(--warning-color, #ffa600); }
.tc-msg.error > ha-icon { color: var(--error-color, #db4437); }
.tc-msg > ha-spinner { flex: none; --ha-spinner-indicator-color: var(--tc-accent); }
.tc-btns { display: flex; flex-wrap: wrap; gap: 6px; }
.tc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 32px; min-width: 32px; box-sizing: border-box; padding: 0 12px; border-radius: var(--ha-border-radius-pill, 9999px); border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); font: inherit; font-size: var(--ha-font-size-s, 12px); cursor: pointer; }
.tc-btn[aria-pressed="true"], .tc-btn[aria-selected="true"] { background: color-mix(in srgb, var(--tc-accent) 20%, transparent); border-color: color-mix(in srgb, var(--tc-accent) 60%, transparent); }
.tc-btn > ha-icon { --mdc-icon-size: 18px; pointer-events: none; }
:is(button, a, input, [tabindex]):focus-visible { outline: 2px solid var(--tc-accent); outline-offset: 2px; }
.tc-chart { position: relative; }
.tc-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
.tc-chart svg text { font-family: inherit; font-size: 11px; fill: var(--secondary-text-color); }
.tc-grid { stroke: var(--divider-color); stroke-width: 1; }
.tc-mark { stroke: var(--secondary-text-color); stroke-width: 1; stroke-dasharray: 4 3; }
.tc-line { fill: none; stroke: var(--tc-accent); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.tc-line.forecast { stroke-dasharray: 6 4; }
.tc-cursor { stroke: var(--secondary-text-color); stroke-width: 1; }
.tc-tip { font-size: var(--ha-font-size-s, 12px); padding: 4px 8px; border-radius: var(--ha-border-radius-md, 8px); background: var(--card-background-color, #fff); color: var(--primary-text-color); border: 1px solid var(--divider-color); white-space: nowrap; pointer-events: none; }
.tc-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
.tc-legend i { display: inline-block; width: 16px; height: 8px; border-radius: 2px; margin-right: 6px; vertical-align: middle; background: var(--tc-accent); }
.tc-legend i.line { height: 0; border-radius: 0; background: none; border-top: 2px solid var(--tc-accent); }
.tc-legend i.dash { border-top-style: dashed; }
.tc-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px var(--ha-space-2, 8px); font-size: var(--ha-font-size-xs, 10px); line-height: 1.4; color: var(--secondary-text-color); }
.tc-foot a, .tc-foot button { color: inherit; font: inherit; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 50%, transparent); background: none; border: 0; padding: 0; cursor: pointer; }
/* tc-style 1 end */
```

## 12. README and screenshots

- Header:
  - the icon from the icon family (`<picture>` light and dark, 96 px);
  - the card name as the title;
  - one sentence on what it does;
  - badges (Marketplace status, release, minimum Home Assistant version, validate, licence).
- One screenshot near the top and the editor further down, each in light and dark (`<picture>`,
  `prefers-color-scheme`).
  - 1200 CSS pixels including a 32 px margin, device scale factor 2.
  - Made in a throwaway Home Assistant test instance with the default theme.
  - Demo data or public demo locations only, never personal data.
- Then: install (Marketplace button and manual), a minimal YAML example, the options table, theming
  (the accent variable), data and credits, licence.
- No logos of others, no GIFs, no donation banners.

## 13. What popular cards do, and what we take

Looked at on 17 December 2026 (source on the default branch, read only). Frontend values are from
`home-assistant/frontend` on branch `dev`.

| Card or source | What it does | We take | We deliberately skip |
| --- | --- | --- | --- |
| [HA `ha-card`](https://github.com/home-assistant/frontend/blob/dev/src/components/ha-card.ts) | `--ha-card-*` variables, radius `--ha-border-radius-lg` (12), `.card-content` padding 16, `.card-header` 24 px normal | `ha-card` unchanged, 16 px padding | the 24 px `.card-header` (too big next to the tile and heading cards in sections) |
| [HA tile card](https://github.com/home-assistant/frontend/blob/dev/src/components/tile/ha-tile-icon.ts) | 36 px icon, 24 px glyph, pill radius, icon colour at 20 % | the header icon exactly like this | — |
| [HA heading card](https://github.com/home-assistant/frontend/blob/dev/src/panels/lovelace/cards/hui-heading-card.ts) | title `--ha-font-size-l`, subtitle in secondary text | title size, subtitle in secondary text | — |
| [HA theme globals](https://github.com/home-assistant/frontend/blob/dev/src/resources/theme/core.globals.ts) and [typography](https://github.com/home-assistant/frontend/blob/dev/src/resources/theme/typography.globals.ts) | `--ha-space-*` in 4 px steps, `--ha-border-radius-*`, `--ha-font-size-*`, `--ha-font-weight-*` | all spacing, radius and type from these, with fallbacks | — |
| [HA sections grid](https://github.com/home-assistant/frontend/blob/dev/src/panels/lovelace/sections/hui-grid-section.ts) | 12 columns, 56 px rows, 8 px gap | `getGridOptions` 12 / min 6 / auto | fixed row counts (our heights depend on content) |
| [HA statistics graph](https://github.com/home-assistant/frontend/blob/dev/src/components/chart/statistics-chart.ts) | thin lines, no points, bands at about 25 %, legend below, `ha-alert` on errors, skeleton while loading | thin line, no points, legend below, bands | ECharts (too heavy for small cards), `--graph-color-N` per series (we have one series per chart) |
| [HA error card / `ha-alert`](https://github.com/home-assistant/frontend/blob/dev/src/panels/lovelace/cards/hui-error-card.ts) | coloured icon and short text on a light tint | icon colours `--warning-color` / `--error-color` | the full-card tint (our header stays visible) |
| [Developer docs: custom card](https://github.com/home-assistant/contributors.home-assistant.io/blob/main/src/content/docs/frontend/custom-ui/card.md) | `getStubConfig`, `getConfigForm`, `getGridOptions`, `getCardSize`, `customCards` with `preview` and `documentationURL`, contrast in light and dark | all of it | — |
| [Mushroom](https://github.com/piitaya/lovelace-mushroom) | own `--mush-*` layer, round 36 px shape icon on a 20 % tint, own dark-mode attribute and palette, custom editor element, overview image and Marketplace button | the icon shape, README with one overview image and a Marketplace button | own variable layer, own palette, dark-mode switching in JS |
| [Bubble Card](https://github.com/Clooos/Bubble-Card) | three levels of own variables, `styles:` option with JS templates, pill shapes from the row height, GIF hero | — | everything listed: too far from Home Assistant standard |
| [mini-graph-card](https://github.com/kalkih/mini-graph-card) | `--mcg-*`, 5 px lines with fill, flat-UI hex colours, `hui-warning`, `ha-spinner`, YAML only | the spinner for loading | thick lines, hard-coded hex series colours, no visual editor |
| [apexcharts-card](https://github.com/RomRider/apexcharts-card) | "modern" layout: header like the heading card, stroke 2, dashed grid, text from `--primary-text-color`, `ha-alert` / `hui-warning` | 2 px lines, header like the heading card, Marketplace badge and button | own spinner, hex colour list, large charting library |
| [button-card](https://github.com/custom-cards/button-card) | `--button-card-*` falling back to `--ha-*`, `ha-spinner`, `extra_styles`, JS templates, no editor | override variables that fall back to HA variables | `extra_styles`, templates |
| [Mini Media Player](https://github.com/kalkih/mini-media-player) | `--mmp-*` with `--ha-card-border-radius` fallback, legacy `--paper-*` variables | radius fallback to the HA variable | legacy `--paper-*` variables |
| [Clock Weather Card](https://github.com/pkissling/clock-weather-card) | `--cwc-*` with HA fallbacks, reuses `hui-error-card`, `getStubConfig` and `getGridOptions`, many YAML examples | short YAML examples per use | a hero GIF |
| [Plotly graph card](https://github.com/dbuezas/lovelace-plotly-graph-card) | reads HA theme variables into Plotly, category10 colours, red error overlay, own loading animation | reading computed theme colours only where a canvas needs real values (3D view of `sun-shadow-card`) | bright error overlays, a fixed palette, donation banners |

Not verified: the loading and empty states of Mushroom, Bubble Card and Mini Media Player, and the
complete dark-mode handling of Bubble Card and Clock Weather Card.
