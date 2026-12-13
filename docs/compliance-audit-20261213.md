# Compliance-audit sun-shadow-card — 13 december 2026

Licenties, gebruiksvoorwaarden, dataverbruik, code/IP, privacy, HACS/Marketplace en de Home Assistant-richtlijnen.
Gecontroleerd tegen versie 0.2.0 (laatste release) en de werkkopie 0.2.1 (niet uitgebracht). Alle bronnen zijn
geraadpleegd op **13-12-2026**. Dit is geen juridisch advies, maar een controle tegen de primaire bronnen.

Legenda: **OK** = voldoet · **OK na fix** = voldeed niet, opgelost in 0.2.1 (werkkopie) · **ONZEKER** = niet
schriftelijk bevestigd · **NIET OK** = mag zo niet.

## 0. Samenvatting

| # | Onderwerp | Oordeel |
|---|---|---|
| 1 | Datalicenties en naamsvermelding | OK na fix (3DBAG-link, licentielink en "bewerkt"-vermelding ontbraken) |
| 2 | Gebruiksvoorwaarden diensten | OK na fix (PDOK eist een referer; HA stuurt er geen) · ONZEKER: geen schriftelijke fair-use-bevestiging van PDOK en 3DBAG |
| 3 | Dataverbruik en belasting | **NIET OK in 0.2.0**, OK na fix: retry-storm (240 requests per 30 statusupdates bij een storing) en ~150 requests bij het typen van een adres in de editor |
| 4 | Code-licentie en IP | OK (PNPOLY-notice nu ook in het verspreide bestand) |
| 5 | Privacy (AVG) | OK na fix (README beschrijft nu precies wat naar PDOK/3DBAG gaat) · geen persoonsgegevens van de eigenaar in repo, historie, releases of screenshots |
| 6 | HACS / Marketplace | OK voor zover te testen met een privé-repo · HACS-action, catalogus en Marketplace-installatie pas na openbaar maken |
| 7 | HA-richtlijnen custom cards | OK na fix (toegankelijkheid); 2 kleine aandachtspunten |

## 1. Datalicenties

Alle endpoints in `src/sun-shadow-card.js` (grep op `https://`): `api.pdok.nl` (BAG OGC v2, BRK Kadastrale kaart
OGC v1, BGT OGC v1, Locatieserver v3_1), `service.pdok.nl` (AHN WCS, Luchtfoto WMS `Actueel_orthoHR`) en
`api.3dbag.nl`. Verder alleen de eigen Home Assistant (WebSocket: history, weather forecast). Geen OSM/Overpass,
geen weer-API, geen externe geocoder buiten PDOK, geen telemetrie.

| Bron | Licentie (primaire bron) | Eis | Kaart 0.2.0 | 0.2.1 |
|---|---|---|---|---|
| 3DBAG | CC BY 4.0 — docs.3dbag.nl/en/copyright: "We require that you use the credit '© 3DBAG by tudelft3d and 3DGI'"; digitaal "link to the copyright page"; kaarten: credit "in the bottom-right corner"; voorwaarden: credit, link naar licentie, "indicate if changes were made". API-beschrijving (api.3dbag.nl/api, `info.license`): CC-BY-4.0. | credit + link naar copyright-pagina + licentie + bewerkingen | credit rechtsonder, maar link naar 3dbag.nl; geen licentie/bewerkingen | link naar https://docs.3dbag.nl/en/copyright/; "Data" linkt naar THIRD_PARTY_NOTICES (licenties + bewerkingen) — **OK** |
| BAG (pand) | Public Domain Mark 1.0 — `license`-link in https://api.pdok.nl/kadaster/bag/ogc/v2?f=json | geen | "© Kadaster" | OK |
| BRK Kadastrale kaart | CC BY 4.0 — `license`-link in https://api.pdok.nl/kadaster/brk-kadastrale-kaart/ogc/v1?f=json | naamsvermelding + licentie + bewerkingen | "© Kadaster" | + licentielink via "Data" — **OK** |
| BGT | CC0 1.0 — `license`-link in https://api.pdok.nl/lv/bgt/ogc/v1?f=json | geen | "PDOK" | OK |
| AHN4 WCS | CC0 — GetCapabilities `AccessConstraints`: "Geen beperkingen; http://creativecommons.org/publicdomain/zero/1.0/deed.nl" | geen | "AHN" | OK |
| Luchtfoto 8 cm (`Actueel_orthoHR`) | CC BY 4.0 — NGR-metadata uuid bc9b2d88-9d6b-46c9-ad0e-23f0b7da657c (MetadataURL uit de WMS-capabilities): "Naamsvermelding verplicht, Beeldmateriaal.nl" (anchor naar CC BY 4.0) en "Er zijn geen condities voor toegang en gebruik". Ook de hoge resolutie is dus open. | naamsvermelding + licentie + bewerkingen | "© Beeldmateriaal Nederland" bij zichtbare foto | + licentielink via "Data" — **OK** |
| Locatieserver | pdok.nl/pdok-locatieserver: "een open en gratis geocodeerservice". Geen aparte licentie gevonden; de kaart gebruikt alleen de coördinaten. | – | README zei "CC0" (niet onderbouwd) | aangepast naar "open service (coordinates only)" — **OK** |

CC BY 4.0 §3(a)(2) staat toe de vereiste informatie te geven via "a URI or hyperlink to a resource that includes the
required information". Daarom linkt het woord "Data" in de credits naar `THIRD_PARTY_NOTICES.md` met licenties,
bewerkingen en de disclaimer. Let op: die link werkt pas als de repo openbaar is.

PDOK-copyrightpagina (https://www.pdok.nl/copyright): "Deze omschrijving [NGR-metadata] is daarom leidend" — de
licentie per dataset volgt dus de metadata, zoals hierboven gecontroleerd.

## 2. Gebruiksvoorwaarden van de diensten

- **PDOK** — Producten- en Dienstencatalogus voor afnemers, okt. 2023
  (https://www.pdok.nl/documents/d/pdok/pdok_pdc_afnemers-oktober-2023-v1-1):
  - §3.1: "Bij PDOK neemt u data, producten en diensten volledig kosteloos af." Geen registratie of API-sleutel.
  - §5.2.1: "PDOK stelt als eis aan elke afnemer die een website koppelt aan de PDOK webservices dat deze afnemer in
    zijn technische bevraging een referer meegeeft." §5.1: zonder referer "kan deze instantie bij PDOK geen rechten
    ontlenen aan het serviceniveau".
    **Bevinding:** Home Assistant stuurt `Referrer-Policy: no-referrer` (homeassistant/components/http/headers.py,
    gecontroleerd in HA 2026.12.2), dus 0.2.0 stuurde **geen** referer. **Fix 0.2.1:** `referrerPolicy:
    "strict-origin-when-cross-origin"` per request: alleen de origin (bijv. `http://homeassistant.local:8123/`),
    nooit het pad. Gemeten in een lege HA 2026.12.2: alle PDOK/3DBAG-requests dragen nu de origin als Referer.
  - §5.2.2: bulkafname via Atom-feeds. Niet van toepassing (kleine bbox per gebruiker).
  - Rate limits: geen algemene limiet gepubliceerd (alleen een limiet van 60/min op het status-endpoint van de
    downloadservices, Geoforum 2021). PDOK verwerkt volgens de PDC "miljoenen requests per dag".
  - Cachen: geen verbod gevonden; BAG/BGT sturen zelf `Cache-Control: public, max-age=3600`.
  - CORS: alle gebruikte endpoints sturen `Access-Control-Allow-Origin: *` (curl-controle 13-12-2026).
- **3DBAG API** — https://api.3dbag.nl/api: licentie CC-BY-4.0, contact info@3dbag.nl. **Geen gebruiksvoorwaarden,
  fair-use-regels of rate limits gepubliceerd** (ook niet op docs.3dbag.nl/en/copyright). `limit` max 100. CORS `*`.
- **Oordeel:** juridisch toegestaan (open data, kosteloos, geen sleutel). **ONZEKER:** er is geen schriftelijke
  bevestiging dat "veel eindgebruikers die vanuit een open-source app direct bevragen" in orde is en of de origin als
  referer volstaat. Deze vragen zijn op 13 december 2026 per mail aan PDOK en 3DBAG gesteld; het antwoord komt in dit rapport.

## 3. Dataverbruik en belasting

Meting met `measure3.py` (Playwright, Gouda-demo, r = 60 m, pagina met `no-referrer` zoals HA):

| Situatie | 0.2.0 | 0.2.1 (werkkopie) |
|---|---|---|
| Eerste keer | 21 req / 1144 kB | **10 req / 1129 kB** |
| 1 uur open | 0 | 0 |
| Zoom + luchtfoto aan/uit + venster 3× | 1 / 66 kB | 1 / 66 kB |
| Herladen | 1 / 40 kB | **0 / 0 kB** |
| Nieuw tabblad | 1 / 40 kB | **0 / 0 kB** |
| 3DBAG geeft 503, daarna 30 HA-statusupdates (`storm.py`) | **240 requests** | **0** |
| Adres typen in de echte kaarteditor (20 tekens, lege HA) | **153 req** (20 geocoder, 30 AHN = 15 volledige opbouwen ≈ 15 MB) | **11 req** |

**Twee ernstige fouten in 0.2.0 (NIET OK, nu opgelost):**
1. *Retry-storm:* na een mislukte opbouw startte elke `hass`-update (elke statuswijziging in huis, vaak meerdere per
   seconde) een nieuwe volledige opbouw van ~8–20 requests. Bij een storing bij 3DBAG of PDOK zou elke open kaart de
   diensten dus continu bestoken. Fix: backoff per locatie (1, 2, 4 … max 60 min); "Kaartdata vernieuwen" probeert
   direct.
2. *Editor:* HA maakt bij elke toetsaanslag een nieuwe previewkaart; elke tussenstand van een adres werd opgezocht en
   volledig opgebouwd. Fix: eerste laadactie één tik uitgesteld (HA zet `preview` pas na de eerste `hass`) en in de
   editor 1,5 s wachten na de laatste wijziging; verouderde resultaten worden weggegooid.

Overige verbeteringen 0.2.1: 3DBAG `limit=100` (13 → 2 requests, en geen stille afkapping meer boven 200 panden),
luchtfoto in IndexedDB (`cache_days`, max 24 foto's), referer (zie §2).

**Doorrekening** (aanname: per installatie gemiddeld 3 browsers/apparaten, model 30 dagen in cache, af en toe
vernieuwen; worst case = iedereen tegelijk eerste keer):

| Installaties | Normaal per dag | Piek (iedereen eerste keer) |
|---|---|---|
| 100 | ≈ 10–30 requests, ≈ 12–35 MB | 1.000 req, 113 MB |
| 1.000 | ≈ 100–300 requests, ≈ 120–350 MB | 10.000 req, 1,1 GB |

Ter vergelijking: PDOK spreekt van miljoenen requests per dag. Dit is verwaarloosbaar, mits de backoff erin zit.
Uitzondering: wandtablets in privé-/kioskmodus zonder blijvende IndexedDB bouwen bij elke herstart opnieuw op (staat
in docs/data-usage.md).

**Verdere besparingen (voorstel, niet gedaan):** AHN-WCS met `SCALEFACTOR=0.5` (1 m in plaats van 0,5 m, ≈ −75 % van
519 kB, maar minder detail in boomkruinen: eerst visueel vergelijken); BGT alleen geometrie opvragen als de API
`properties=` ondersteunt; standaardradius 60 m handhaven (120 m = 4× data).

## 4. Code-licentie en IP

- Eigen code: MIT, `LICENSE` is de standaard MIT-tekst; GitHub herkent hem als `mit` (gh repo view). **OK**.
- Algoritmen: NOAA-zonnestand (Amerikaanse overheid, publiek domein), Sæmundsson-refractie, Meinel & Meinel,
  Kasten & Young, RD-benadering Schreutelkamp & Strang van Hees (gepubliceerde coëfficiënten), Sutherland–Hodgman:
  formules/methoden, niet auteursrechtelijk beschermd; staan met naam in THIRD_PARTY_NOTICES. **OK**.
- PNPOLY (W. R. Franklin, permissieve licentie, voorwaarde: notice behouden). De volledige notice stond al in
  THIRD_PARTY_NOTICES; omdat HACS/Marketplace **alleen het JS-bestand** installeert, staat nu ook een korte
  copyrightregel met verwijzing in `src/sun-shadow-card.js`. **OK na fix**.
- Geen meegeleverde libraries; geen fonts; iconen via `<ha-icon icon="mdi:…">` worden door HA zelf geleverd (niet in
  de repo). De TIFF-decoder en de rest van de code zijn eigen werk; er zijn geen aanwijzingen voor gekopieerde code.
- Screenshot `docs/demo.png`: openbare locatie (stadhuis Gouda), credits zichtbaar in beeld, PNG zonder
  metadata-chunks (alleen IHDR/IDAT/IEND). Vernieuwd met 0.2.1. **OK**.
- Namen/merken: PDOK, Kadaster, 3DBAG, Home Assistant alleen beschrijvend (bronvermelding, topics). README en
  THIRD_PARTY_NOTICES bevatten nu een expliciete "no endorsement"-zin (ook vereist door CC BY 4.0 §3(a)(1)). Geen
  logo's gebruikt. **OK**.

## 5. Privacy (AVG)

- De browser stuurt naar PDOK/3DBAG: bbox rond de (thuis)locatie, eventueel het ingevulde adres, IP-adres en
  browsertype (onvermijdelijk) en sinds 0.2.1 de origin van de HA-pagina. Dit staat nu precies in de README-sectie
  Privacy. Geen telemetrie, niets naar de maker. Opslag alleen lokaal (IndexedDB). **OK na fix** (README zei eerst
  "No other data is sent").
- De maker verwerkt zelf geen persoonsgegevens; PDOK (Kadaster) en 3DBAG zijn zelf verantwoordelijk voor hun logs.
- Persoonsgegevens van de eigenaar: gezocht op thuiscoördinaten (3 decimalen), naam, achternaam, domein,
  woonplaats, 192.168/10.x, e-mail, nabu.casa/duckdns in: werkkopie, **alle commits van alle branches** (`git grep`
  per commit), commitauteurs (alleen `the-cyberspace` noreply), commitberichten en de **release-assets van v0.1.0,
  v0.1.1 en v0.2.0** (gedownload en doorzocht): **0 treffers**. **OK**.

## 6. HACS en Marketplace

Bronnen: https://hacs.xyz/docs/publish/start/, /plugin/, /include/ en
https://contributors.home-assistant.io/marketplace/ (+ guides/dashboard, guides/catalog, reference/hacs-json,
reference/validation).

| Eis | Status |
|---|---|
| Openbare GitHub-repo ("Only public repositories on GitHub will work with HACS") | JA — openbaar sinds 13 december 2026 |
| `hacs.json` met `name` | OK — gevalideerd tegen `HACS_MANIFEST_JSON_SCHEMA` uit hacs/integration (main) |
| JS-bestand heet als de repo (`sun-shadow-card.js`) in `dist/` en als release-asset | OK (v0.1.0–v0.2.0) |
| Beschrijving, topics, issues aan, niet gearchiveerd | OK (gh repo view) |
| README met afbeeldingen (`images`-check) | OK (`![…](docs/demo.png)`) |
| Licentie door GitHub herkend, OSI | OK (MIT) |
| Volledige GitHub-release (niet alleen tag) | OK |
| HACS-action zonder fouten | ONZEKER — draait pas op een openbare repo (workflow staat klaar) |
| Marketplace: installeert naar `www/community/sun-shadow-card/` + module-resource | Nagebootst in lege HA 2026.12.2: bestand op die plek + module-resource → werkt. De echte download via de Marketplace kan pas na openbaar maken |
| `homeassistant` in hacs.json | OK — verhoogd van 2025.1.0 naar 2026.12.0 (getest op 2026.12.2), op verzoek van de eigenaar |
| `country: ["NL"]` | OK (catalogus vraagt dit voor landgebonden repo's) |
| Opname in standaardcatalogus (PR hacs/default) | Aparte stap na openbaar maken; template moet volledig en waar zijn |

## 7. HA-richtlijnen voor custom cards

Bronnen: https://contributors.home-assistant.io/frontend/custom-ui/, …/custom-ui/card/, …/custom-ui/card-editor/,
…/custom-ui/resources/, …/marketplace/guides/dashboard/.

| Eis | Bron | Voldoet |
|---|---|---|
| `setConfig` gooit een `Error` bij ongeldige config | custom-ui/card | Ja (view, places) |
| `hass`: "Only update what changed" | custom-ui/card | Ja (hertekent max. 1×/min); en nu geen netwerkverkeer meer per update na een fout |
| `getCardSize()` | custom-ui/card | Ja |
| `getGridOptions()` (sections) | custom-ui/card | Ja (`columns: "full"`, `min_columns: 6`) |
| `disconnectedCallback` ruimt op | custom-ui/card | Ja (timer, ResizeObserver, forecast-abonnement) |
| `ha-card` gebruiken; themavariabelen | custom-ui/card | Ja; getest licht en donker |
| Toegankelijkheid: native elementen, toegankelijke naam per bediening, zichtbare `:focus-visible`, contrast licht/donker | custom-ui/card ("Make it accessible") | **Na fix ja**: focusrand, labels voor datum/tijd, `aria-pressed`, namen voor 3D/kaart (canvas/svg `role="img"`) |
| `window.customCards` met `type`, `name`, `description`, `documentationURL` | custom-ui/card-editor | Ja |
| `preview: true` alleen als de stub overal werkt | custom-ui/card-editor | Ja (`preview: false`: kaart werkt alleen in NL) |
| `getStubConfig` zonder `type` | custom-ui/card-editor | Ja (`{ view: "map" }`) |
| `getConfigForm` met `schema`, `computeLabel` | custom-ui/card-editor | Ja; getest in de echte "Kaart toevoegen → Op kaart → zoeken → bewerken"-dialoog (lege HA) |
| Resource als `module` | custom-ui/resources | Ja |
| Bundelt eigen dependencies; Marketplace bouwt niets | marketplace/guides/dashboard | Ja (geen dependencies, kant-en-klaar bestand) |
| Taal | – (geen richtlijn) | `hass.locale`: en/nl; andere talen (getest: de) vallen terug op Engels |

Aandachtspunt opgelost: een nieuwe kaart begint met `radius: 60` (stub) en het label luidt "Radius (empty = 60 m)".
Bij bestaande kaarten zonder `radius` laat HA's formulier de schuif leeg (een `default` in het schema wordt niet
getoond, getest in 2026.12.2); het label vertelt dan de standaardwaarde.

README-voorbeelden voor zonwering/rolluiken (template binary sensor + 4 automatiseringen): `check_config` zonder
fouten in een lege HA 2026.12.2, en alle acties live uitgevoerd op test-covers (screen neer/op, rolluik naar 20 %,
rolluik op): werkt, geen fouten in het log.

## 8. HA-tests (lege installatie)

Afgeschermde test-HA 2026.12.2 (sandbox, zonder LAN en zonder internet voor HA zelf; de browser haalde de kaartdata
op). Nieuwe installatie via onboarding, geen thuislocatie (0,0):

- Kaartkiezer vindt "Sun & Shadow card (NL)" met beschrijving; editor opent met formulier en help-link; preview
  meldt netjes "This card only works in the Netherlands", zonder netwerkverkeer.
- Na het instellen van een NL-locatie: 5 kaarten (map, 3d, day, year, now) in een sections-view, getest in en/licht/
  desktop, nl/donker/desktop, de/licht/mobiel (412 px), nl/donker/mobiel: 0 foutkaarten, 0 console-fouten, credits
  op elke kaart.
- Adres via de editor ingevuld: config `{type: custom:sun-shadow-card, view: map, address: "Markt 1, Gouda"}`.

**Pas na openbaar maken te verifiëren:** HACS-action, installatie via de echte Marketplace (download, `hacstag`-URL,
updates), de link "Data" naar THIRD_PARTY_NOTICES (nu 404 voor buitenstaanders), opname in de standaardcatalogus.

## 9. Wijzigingen in de werkkopie (0.2.1, niet uitgebracht)

`src/sun-shadow-card.js` + `dist/`, `scripts/build.py` (controleert nu de 3DBAG-copyrightlink), `README.md`,
`THIRD_PARTY_NOTICES.md`, `CHANGELOG.md`, `docs/data-usage.md`, `docs/demo.png`, dit rapport. De werkkopie van vóór de
audit is als back-up bewaard (buiten de repo).
