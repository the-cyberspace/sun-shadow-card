// sun-shadow-card — sun & shadow card for Home Assistant (Netherlands only)
// 3D shadow view (3DBAG LoD 2.2 + trees from AHN4), 2D shadow / sun-hours map on the PDOK aerial photo,
// day chart, year "sun calendar" and "now & later" time bars for any address in the Netherlands. All data is fetched in the browser
// from open, keyless, CORS-enabled sources: PDOK (BAG, BGT, BRK, AHN4, Locatieserver, aerial photo) and 3DBAG.
// Data attribution: © 3DBAG by tudelft3d and 3DGI (CC BY 4.0); © Kadaster (BRK, CC BY 4.0; BAG, public domain);
// aerial photo © Beeldmateriaal Nederland (CC BY 4.0); AHN4 and BGT (CC0). See THIRD_PARTY_NOTICES.md.
// https://github.com/the-cyberspace/sun-shadow-card — MIT License
(() => {
const SSC_VERSION = "0.3.3";
const SSC_TAG = "sun-shadow-card";
// ---------- Data builder (browser): PDOK + 3D BAG + AHN4 → the data model used by the renderer ----------
// All sources are open, keyless and CORS-enabled (Access-Control-Allow-Origin: *). Netherlands only.
// Local frame: metres from the chosen point, x = east, y = north (true north; RD grid convergence corrected).

// ---------- translations (English default; Dutch, French and German follow the Home Assistant language) ----------
// Every language must have exactly the keys of `en` with the same {0}, {1} … placeholders (checked by scripts/check_i18n.py).
const SSC_I18N = {
  en: {
    find_address: "Looking up the address (PDOK Locatieserver)…", fetch: "Fetching buildings and terrain (BAG, BGT, BRK, AHN4, 3DBAG)…",
    compute: "Computing height raster and trees…", cached: "Loading cached map data…",
    no_address: "Address not found", need_location: "latitude/longitude or address required", nl_only: "This card only works in the Netherlands",
    no_sun: "no sun", t_3d: "3D shadow view", t_map: "Shadow map", t_day: "Sun through the day", t_year: "Sun calendar",
    not_loaded: "Map data not loaded", loading: "Loading map data…", back_now: "Back to now", now: "Now", now_l: "now", play: "Play the day",
    building: "building", facade_sun: "facade in the sun", facade_shade: "facade in the shade", tree: "tree (AHN4)", terrace: "terrace",
    compass: "N,E,S,W", sun_at: "sun {0}° · {1}° high", sun_below: "sun below the horizon",
    shadow: "Shadow", sun_hours: "Sun hours", garden: "Garden", area: "Area", aerial: "Aerial photo",
    front: "front facade", rear: "rear facade", chosen: "chosen spot", today: "today", sun_hours_per_spot: "sun hours per spot",
    leg_sun_hours: "Sun hours on the chosen day:", leg_shadow: "shadow", leg_bare: "bare trees (Oct–Apr, ~50% light)",
    leg_facade_sun: "facade/terrace in the sun", leg_in_shade: "in the shade", leg_parcel: "parcel", leg_crown: "tree crown",
    chosen_c: "Chosen spot", roof: "roof", now_sun: "sun now", now_shade: "shade now", sun: "sun", tap_clear: "tap the dot again to clear it",
    Terrace: "Terrace", Garden50: "Garden ≥ 50%", Garden: "Garden", Front: "Front facade", Rear: "Rear facade",
    obst_short: "grey = obstacles (terrace)", obst_long: "sun elevation · grey = obstacles seen from the terrace",
    irradiance: "Irradiance", clear_sky: "W/m², clear sky", l_shade: "shade", daylight: "daylight",
    facades_kwh: "facades {0} and {1} kWh/m² on a clear day", tap_time: "tap the chart to pick a time",
    leg_year_sun: "sun", leg_year_garden: " (darker = larger part of the garden)", leg_year_shade: "sun up, but shade here",
    right: "right:", right_garden: "sun hours × garden share", right_hours: "sun hours", on_21: "on the 21st",
    year_text: "Most sun in {0} ({1}), least in {2} ({3}). Tap a month to view that day on all cards.", per_quarter: "per 15 minutes",
    attribution: "Data", licences: "Licences and changes to the data", a_date: "Date", a_time: "Time of day", refresh: "Refresh map data",
    bag3d_fallback: "3DBAG could not be reached, so buildings are shown as blocks with a flat roof (BAG footprint, AHN4 height). Use “{0}” to try again.",
    t_now: "Now & later", ns_today: "Today", ns_tomorrow_b: "Tomorrow", ns_tomorrow: "tomorrow",
    ns_none_today: "no sun today", ns_none_tomorrow: "no sun tomorrow", ns_no_more: "no more sun today",
    ns_now_until: "sun now, until {0}", ns_again: "again at {0}", ns_sun_at: "sun {0}–{1}", ns_in: "(in {0})",
    ns_with_clouds: "with forecast cloud cover", ns_patch: "sun patch up to {0} m into the room", ns_no_places: "No places to show",
    ns_measured: "measured", ns_clear: "clear sky (computed)", ns_pv: "solar panels (scaled)",
    ns_chart_today: "Irradiance today: measured and computed", ns_chart_tomorrow: "Irradiance tomorrow: computed and forecast",
    ns_sum_today: "{0} of {1} kWh/m² so far ({2}%)", ns_sum_clear: "clear sky {0} kWh/m²", ns_sum_fc: ", forecast {0} kWh/m²",
    ns_head_tomorrow: "{0} · sunrise {1}, sunset {2}", ns_head_up: "sun up, {0}° high · sets at {1}", ns_cloudy: "{0}% cloud cover",
    ns_head_before: "the sun is still down · rises at {0}", ns_head_set: "the sun has set",
    e_view: "View", e_v_3d: "3D shadow view", e_v_map: "Shadow / sun-hours map", e_v_day: "Day chart", e_v_year: "Sun calendar", e_v_now: "Now & later",
    e_address: "Dutch address (optional, default = Home Assistant home location)", e_latitude: "Latitude", e_longitude: "Longitude",
    e_radius: "Radius (empty = 60 m)", e_title: "Title (empty = default)", e_icon: "Icon", e_layers: "Layers", e_trees: "Trees (AHN4)",
    e_roads: "Roads and green areas (BGT)", e_aerial: "Aerial photo", e_advanced: "Advanced",
    e_front_azimuth: "Front facade direction (empty = automatic)", e_cache_days: "Cache map data (days, 0 = off)",
    e_language: "Language (empty = Home Assistant language)", e_now_sensors: "Now & later (sensors)",
    e_irradiance_entity: "Measured irradiance (W/m², optional)", e_solar_power_entity: "Solar panel power (W, optional)",
    e_cloud_cover_entity: "Cloud cover (%, optional)", e_weather_entity: "Weather forecast (default = first weather entity)",
    err_config: "Invalid configuration", err_view: "view: 3d, map, day, year or now", err_places: "places: list of places",
  },
  nl: {
    find_address: "Adres zoeken (PDOK Locatieserver)…", fetch: "Gebouwen en terrein ophalen (BAG, BGT, BRK, AHN4, 3DBAG)…",
    compute: "Hoogteraster en bomen berekenen…", cached: "Kaartdata uit de cache laden…",
    no_address: "Adres niet gevonden", need_location: "latitude/longitude of address nodig", nl_only: "Deze kaart werkt alleen in Nederland",
    no_sun: "geen zon", t_3d: "3D-schaduwweergave", t_map: "Schaduwkaart", t_day: "Zon door de dag", t_year: "Zonnekalender",
    not_loaded: "Kaartdata niet geladen", loading: "Kaartdata laden…", back_now: "Terug naar nu", now: "Nu", now_l: "nu", play: "Dag afspelen",
    building: "gebouw", facade_sun: "gevel in de zon", facade_shade: "gevel in de schaduw", tree: "boom (AHN4)", terrace: "terras",
    compass: "N,O,Z,W", sun_at: "zon {0}° · {1}° hoog", sun_below: "zon onder de horizon",
    shadow: "Schaduw", sun_hours: "Zonuren", garden: "Tuin", area: "Buurt", aerial: "Luchtfoto",
    front: "voorgevel", rear: "achtergevel", chosen: "gekozen plek", today: "vandaag", sun_hours_per_spot: "zonuren per plek",
    leg_sun_hours: "Zonuren op de gekozen dag:", leg_shadow: "schaduw", leg_bare: "kale bomen (okt–apr, ~50% licht)",
    leg_facade_sun: "gevel/terras in de zon", leg_in_shade: "in de schaduw", leg_parcel: "perceel", leg_crown: "boomkroon",
    chosen_c: "Gekozen plek", roof: "dak", now_sun: "nu zon", now_shade: "nu schaduw", sun: "zon", tap_clear: "tik nog eens op de stip om hem te wissen",
    Terrace: "Terras", Garden50: "Tuin ≥ 50%", Garden: "Tuin", Front: "Voorgevel", Rear: "Achtergevel",
    obst_short: "grijs = obstakels (terras)", obst_long: "zonhoogte · grijs = obstakels gezien vanaf het terras",
    irradiance: "Instraling", clear_sky: "W/m², onbewolkt", l_shade: "schaduw", daylight: "daglicht",
    facades_kwh: "gevels {0} en {1} kWh/m² op een onbewolkte dag", tap_time: "tik in de grafiek om een tijd te kiezen",
    leg_year_sun: "zon", leg_year_garden: " (donkerder = groter deel van de tuin)", leg_year_shade: "zon op, maar hier schaduw",
    right: "rechts:", right_garden: "zonuren × tuindeel", right_hours: "zonuren", on_21: "op de 21e",
    year_text: "Meeste zon in {0} ({1}), minste in {2} ({3}). Tik op een maand om die dag op alle kaarten te bekijken.", per_quarter: "per kwartier",
    attribution: "Data", licences: "Licenties en bewerkingen van de data", a_date: "Datum", a_time: "Tijdstip", refresh: "Kaartdata vernieuwen",
    bag3d_fallback: "3DBAG was niet bereikbaar, daarom staan de gebouwen er als blokken met een plat dak (BAG-omtrek, hoogte uit AHN4). Probeer het opnieuw met ‘{0}’.",
    t_now: "Nu & straks", ns_today: "Vandaag", ns_tomorrow_b: "Morgen", ns_tomorrow: "morgen",
    ns_none_today: "vandaag geen zon", ns_none_tomorrow: "morgen geen zon", ns_no_more: "vandaag geen zon meer",
    ns_now_until: "nu zon, tot {0}", ns_again: "weer om {0}", ns_sun_at: "zon {0}–{1}", ns_in: "(over {0})",
    ns_with_clouds: "met verwachte bewolking", ns_patch: "zonvlek tot {0} m de kamer in", ns_no_places: "Geen plekken om te tonen",
    ns_measured: "gemeten", ns_clear: "onbewolkt (berekend)", ns_pv: "zonnepanelen (geschaald)",
    ns_chart_today: "Instraling vandaag: gemeten en berekend", ns_chart_tomorrow: "Instraling morgen: berekend en verwacht",
    ns_sum_today: "{0} van {1} kWh/m² tot nu toe ({2}%)", ns_sum_clear: "onbewolkt {0} kWh/m²", ns_sum_fc: ", verwacht {0} kWh/m²",
    ns_head_tomorrow: "{0} · zonsopkomst {1}, zonsondergang {2}", ns_head_up: "zon op, {0}° hoog · gaat onder om {1}", ns_cloudy: "{0}% bewolkt",
    ns_head_before: "de zon is nog onder · komt op om {0}", ns_head_set: "de zon is onder",
    e_view: "Weergave", e_v_3d: "3D-schaduwweergave", e_v_map: "Schaduw-/zonurenkaart", e_v_day: "Daggrafiek", e_v_year: "Zonnekalender", e_v_now: "Nu & straks",
    e_address: "Nederlands adres (optioneel, standaard = thuislocatie van Home Assistant)", e_latitude: "Breedtegraad", e_longitude: "Lengtegraad",
    e_radius: "Straal (leeg = 60 m)", e_title: "Titel (leeg = standaard)", e_icon: "Icoon", e_layers: "Lagen", e_trees: "Bomen (AHN4)",
    e_roads: "Wegen en groen (BGT)", e_aerial: "Luchtfoto", e_advanced: "Geavanceerd",
    e_front_azimuth: "Richting van de voorgevel (leeg = automatisch)", e_cache_days: "Kaartdata bewaren (dagen, 0 = uit)",
    e_language: "Taal (leeg = taal van Home Assistant)", e_now_sensors: "Nu & straks (sensoren)",
    e_irradiance_entity: "Gemeten instraling (W/m², optioneel)", e_solar_power_entity: "Vermogen zonnepanelen (W, optioneel)",
    e_cloud_cover_entity: "Bewolking (%, optioneel)", e_weather_entity: "Weersverwachting (standaard = eerste weerentiteit)",
    err_config: "Ongeldige configuratie", err_view: "view: 3d, map, day, year of now", err_places: "places: lijst met plekken",
  },
  fr: {
    find_address: "Recherche de l'adresse (PDOK Locatieserver)…", fetch: "Récupération des bâtiments et du terrain (BAG, BGT, BRK, AHN4, 3DBAG)…",
    compute: "Calcul du modèle de hauteur et des arbres…", cached: "Chargement des données cartographiques en cache…",
    no_address: "Adresse introuvable", need_location: "latitude/longitude ou address requis", nl_only: "Cette carte ne fonctionne qu'aux Pays-Bas",
    no_sun: "pas de soleil", t_3d: "Vue 3D des ombres", t_map: "Carte des ombres", t_day: "Le soleil au fil de la journée", t_year: "Calendrier solaire",
    not_loaded: "Données cartographiques non chargées", loading: "Chargement des données cartographiques…", back_now: "Revenir à maintenant", now: "Maintenant", now_l: "maintenant", play: "Lire la journée",
    building: "bâtiment", facade_sun: "façade au soleil", facade_shade: "façade à l'ombre", tree: "arbre (AHN4)", terrace: "terrasse",
    compass: "N,E,S,O", sun_at: "soleil {0}° · {1}° de hauteur", sun_below: "soleil sous l'horizon",
    shadow: "Ombre", sun_hours: "Heures d'ensoleillement", garden: "Jardin", area: "Quartier", aerial: "Photo aérienne",
    front: "façade avant", rear: "façade arrière", chosen: "point choisi", today: "aujourd'hui", sun_hours_per_spot: "heures d'ensoleillement par point",
    leg_sun_hours: "Heures d'ensoleillement le jour choisi :", leg_shadow: "ombre", leg_bare: "arbres sans feuilles (oct.–avr., ~50 % de lumière)",
    leg_facade_sun: "façade/terrasse au soleil", leg_in_shade: "à l'ombre", leg_parcel: "parcelle", leg_crown: "couronne des arbres",
    chosen_c: "Point choisi", roof: "toit", now_sun: "soleil maintenant", now_shade: "ombre maintenant", sun: "soleil", tap_clear: "touchez à nouveau le point pour l'effacer",
    Terrace: "Terrasse", Garden50: "Jardin ≥ 50 %", Garden: "Jardin", Front: "Façade avant", Rear: "Façade arrière",
    obst_short: "gris = obstacles (terrasse)", obst_long: "hauteur du soleil · gris = obstacles vus depuis la terrasse",
    irradiance: "Irradiance", clear_sky: "W/m², ciel dégagé", l_shade: "ombre", daylight: "lumière du jour",
    facades_kwh: "façades {0} et {1} kWh/m² par ciel dégagé", tap_time: "touchez le graphique pour choisir une heure",
    leg_year_sun: "soleil", leg_year_garden: " (plus foncé = plus grande partie du jardin)", leg_year_shade: "soleil levé, mais ombre ici",
    right: "à droite :", right_garden: "heures d'ensoleillement × part du jardin", right_hours: "heures d'ensoleillement", on_21: "le 21",
    year_text: "Le plus de soleil en {0} ({1}), le moins en {2} ({3}). Touchez un mois pour afficher ce jour sur toutes les cartes.", per_quarter: "par 15 minutes",
    attribution: "Données", licences: "Licences et modifications des données", a_date: "Date", a_time: "Heure", refresh: "Actualiser les données cartographiques",
    bag3d_fallback: "3DBAG n’a pas pu être joint : les bâtiments sont affichés comme des blocs à toit plat (emprise BAG, hauteur AHN4). Utilisez « {0} » pour réessayer.",
    t_now: "Maintenant et plus tard", ns_today: "Aujourd'hui", ns_tomorrow_b: "Demain", ns_tomorrow: "demain",
    ns_none_today: "pas de soleil aujourd'hui", ns_none_tomorrow: "pas de soleil demain", ns_no_more: "plus de soleil aujourd'hui",
    ns_now_until: "soleil maintenant, jusqu'à {0}", ns_again: "de nouveau à {0}", ns_sun_at: "soleil {0}–{1}", ns_in: "(dans {0})",
    ns_with_clouds: "avec la couverture nuageuse prévue", ns_patch: "tache de soleil jusqu'à {0} m dans la pièce", ns_no_places: "Aucun lieu à afficher",
    ns_measured: "mesurée", ns_clear: "ciel dégagé (calculé)", ns_pv: "panneaux solaires (mis à l'échelle)",
    ns_chart_today: "Irradiance aujourd'hui : mesurée et calculée", ns_chart_tomorrow: "Irradiance demain : calculée et prévue",
    ns_sum_today: "{0} sur {1} kWh/m² jusqu'à présent ({2} %)", ns_sum_clear: "ciel dégagé {0} kWh/m²", ns_sum_fc: ", prévision {0} kWh/m²",
    ns_head_tomorrow: "{0} · lever {1}, coucher {2}", ns_head_up: "soleil levé, {0}° de hauteur · se couche à {1}", ns_cloudy: "{0} % de couverture nuageuse",
    ns_head_before: "le soleil n'est pas encore levé · se lève à {0}", ns_head_set: "le soleil est couché",
    e_view: "Vue", e_v_3d: "Vue 3D des ombres", e_v_map: "Carte des ombres / heures d'ensoleillement", e_v_day: "Graphique journalier", e_v_year: "Calendrier solaire", e_v_now: "Maintenant et plus tard",
    e_address: "Adresse aux Pays-Bas (facultatif, par défaut = emplacement du domicile dans Home Assistant)", e_latitude: "Latitude", e_longitude: "Longitude",
    e_radius: "Rayon (vide = 60 m)", e_title: "Titre (vide = par défaut)", e_icon: "Icône", e_layers: "Couches", e_trees: "Arbres (AHN4)",
    e_roads: "Routes et espaces verts (BGT)", e_aerial: "Photo aérienne", e_advanced: "Avancé",
    e_front_azimuth: "Orientation de la façade avant (vide = automatique)", e_cache_days: "Mettre en cache les données cartographiques (jours, 0 = désactivé)",
    e_language: "Langue (vide = langue de Home Assistant)", e_now_sensors: "Maintenant et plus tard (capteurs)",
    e_irradiance_entity: "Irradiance mesurée (W/m², facultatif)", e_solar_power_entity: "Puissance des panneaux solaires (W, facultatif)",
    e_cloud_cover_entity: "Couverture nuageuse (%, facultatif)", e_weather_entity: "Prévisions météo (par défaut = première entité météo)",
    err_config: "Configuration non valide", err_view: "view : 3d, map, day, year ou now", err_places: "places : liste de lieux",
  },
  de: {
    find_address: "Adresse wird gesucht (PDOK Locatieserver)…", fetch: "Gebäude und Gelände werden geladen (BAG, BGT, BRK, AHN4, 3DBAG)…",
    compute: "Höhenraster und Bäume werden berechnet…", cached: "Kartendaten werden aus dem Cache geladen…",
    no_address: "Adresse nicht gefunden", need_location: "latitude/longitude oder address erforderlich", nl_only: "Diese Karte funktioniert nur in den Niederlanden",
    no_sun: "keine Sonne", t_3d: "3D-Schattenansicht", t_map: "Schattenkarte", t_day: "Sonne im Tagesverlauf", t_year: "Sonnenkalender",
    not_loaded: "Kartendaten nicht geladen", loading: "Kartendaten werden geladen…", back_now: "Zurück zu jetzt", now: "Jetzt", now_l: "jetzt", play: "Tag abspielen",
    building: "Gebäude", facade_sun: "Fassade in der Sonne", facade_shade: "Fassade im Schatten", tree: "Baum (AHN4)", terrace: "Terrasse",
    compass: "N,O,S,W", sun_at: "Sonne {0}° · {1}° hoch", sun_below: "Sonne unter dem Horizont",
    shadow: "Schatten", sun_hours: "Sonnenstunden", garden: "Garten", area: "Umgebung", aerial: "Luftbild",
    front: "Vorderfassade", rear: "Rückfassade", chosen: "gewählte Stelle", today: "heute", sun_hours_per_spot: "Sonnenstunden pro Stelle",
    leg_sun_hours: "Sonnenstunden am gewählten Tag:", leg_shadow: "Schatten", leg_bare: "kahle Bäume (Okt.–Apr., ~50 % Licht)",
    leg_facade_sun: "Fassade/Terrasse in der Sonne", leg_in_shade: "im Schatten", leg_parcel: "Grundstück", leg_crown: "Baumkrone",
    chosen_c: "Gewählte Stelle", roof: "Dach", now_sun: "jetzt Sonne", now_shade: "jetzt Schatten", sun: "Sonne", tap_clear: "tippe erneut auf den Punkt, um ihn zu entfernen",
    Terrace: "Terrasse", Garden50: "Garten ≥ 50 %", Garden: "Garten", Front: "Vorderfassade", Rear: "Rückfassade",
    obst_short: "grau = Hindernisse (Terrasse)", obst_long: "Sonnenhöhe · grau = Hindernisse von der Terrasse aus gesehen",
    irradiance: "Einstrahlung", clear_sky: "W/m², wolkenlos", l_shade: "Schatten", daylight: "Tageslicht",
    facades_kwh: "Fassaden {0} und {1} kWh/m² an einem wolkenlosen Tag", tap_time: "tippe in das Diagramm, um eine Uhrzeit zu wählen",
    leg_year_sun: "Sonne", leg_year_garden: " (dunkler = größerer Teil des Gartens)", leg_year_shade: "Sonne über dem Horizont, hier aber Schatten",
    right: "rechts:", right_garden: "Sonnenstunden × Gartenanteil", right_hours: "Sonnenstunden", on_21: "am 21.",
    year_text: "Die meiste Sonne im {0} ({1}), die wenigste im {2} ({3}). Tippe auf einen Monat, um diesen Tag auf allen Karten zu sehen.", per_quarter: "pro 15 Minuten",
    attribution: "Daten", licences: "Lizenzen und Änderungen an den Daten", a_date: "Datum", a_time: "Uhrzeit", refresh: "Kartendaten aktualisieren",
    bag3d_fallback: "3DBAG war nicht erreichbar, deshalb werden die Gebäude als Blöcke mit Flachdach gezeigt (BAG-Grundriss, Höhe aus AHN4). Mit „{0}“ versuchst du es erneut.",
    t_now: "Jetzt & später", ns_today: "Heute", ns_tomorrow_b: "Morgen", ns_tomorrow: "morgen",
    ns_none_today: "heute keine Sonne", ns_none_tomorrow: "morgen keine Sonne", ns_no_more: "heute keine Sonne mehr",
    ns_now_until: "jetzt Sonne, bis {0}", ns_again: "wieder ab {0}", ns_sun_at: "Sonne {0}–{1}", ns_in: "(in {0})",
    ns_with_clouds: "mit vorhergesagter Bewölkung", ns_patch: "Sonnenfleck bis {0} m in den Raum", ns_no_places: "Keine Orte zum Anzeigen",
    ns_measured: "gemessen", ns_clear: "wolkenlos (berechnet)", ns_pv: "Solarmodule (skaliert)",
    ns_chart_today: "Einstrahlung heute: gemessen und berechnet", ns_chart_tomorrow: "Einstrahlung morgen: berechnet und vorhergesagt",
    ns_sum_today: "bisher {0} von {1} kWh/m² ({2} %)", ns_sum_clear: "wolkenlos {0} kWh/m²", ns_sum_fc: ", Vorhersage {0} kWh/m²",
    ns_head_tomorrow: "{0} · Sonnenaufgang {1}, Sonnenuntergang {2}", ns_head_up: "Sonne über dem Horizont, {0}° hoch · geht um {1} unter", ns_cloudy: "{0} % Bewölkung",
    ns_head_before: "die Sonne ist noch nicht aufgegangen · geht um {0} auf", ns_head_set: "die Sonne ist untergegangen",
    e_view: "Ansicht", e_v_3d: "3D-Schattenansicht", e_v_map: "Schatten-/Sonnenstundenkarte", e_v_day: "Tagesdiagramm", e_v_year: "Sonnenkalender", e_v_now: "Jetzt & später",
    e_address: "Niederländische Adresse (optional, Standard = Zuhause-Standort von Home Assistant)", e_latitude: "Breitengrad", e_longitude: "Längengrad",
    e_radius: "Radius (leer = 60 m)", e_title: "Titel (leer = Standard)", e_icon: "Symbol", e_layers: "Ebenen", e_trees: "Bäume (AHN4)",
    e_roads: "Straßen und Grünflächen (BGT)", e_aerial: "Luftbild", e_advanced: "Erweitert",
    e_front_azimuth: "Ausrichtung der Vorderfassade (leer = automatisch)", e_cache_days: "Kartendaten zwischenspeichern (Tage, 0 = aus)",
    e_language: "Sprache (leer = Sprache von Home Assistant)", e_now_sensors: "Jetzt & später (Sensoren)",
    e_irradiance_entity: "Gemessene Einstrahlung (W/m², optional)", e_solar_power_entity: "Leistung der Solarmodule (W, optional)",
    e_cloud_cover_entity: "Bewölkung (%, optional)", e_weather_entity: "Wettervorhersage (Standard = erste Wetter-Entität)",
    err_config: "Ungültige Konfiguration", err_view: "view: 3d, map, day, year oder now", err_places: "places: Liste von Orten",
  },
};
let SSC_LANG = "en";
const sscT = (lang, k, a = []) => { let s = (SSC_I18N[lang] || SSC_I18N.en)[k] ?? SSC_I18N.en[k] ?? k; a.forEach((v, i) => { s = s.replace("{" + i + "}", v); }); return s; };
const tr = (k, ...a) => sscT(SSC_LANG, k, a);
// language of the Home Assistant UI, for the card editor and configuration errors (they run before the card gets `hass`)
// HA 2027.1: no hass lookup through the DOM; HA sets <html lang> to the user language
const sscUiLang = () => { const l = String(document.documentElement.lang || navigator.language || "en").slice(0, 2).toLowerCase(); return SSC_I18N[l] ? l : "en"; };
const sscNum = (x, dec = 1) => Number(x).toLocaleString(SSC_LANG, { minimumFractionDigits: dec, maximumFractionDigits: dec });
const sscDate = (ms, o) => new Date(ms).toLocaleDateString(SSC_LANG, o);
const ZS_CRS = "http://www.opengis.net/def/crs/EPSG/0/28992";
const ZS_PDOK = "https://api.pdok.nl";

// WGS84 → RD New (Schreutelkamp & Strang van Hees, ±1 m in NL)
function zsRd(lat, lon) {
  const dp = 0.36 * (lat - 52.1551744), dl = 0.36 * (lon - 5.38720621);
  const R = [[0, 1, 190094.945], [1, 1, -11832.228], [2, 1, -114.221], [0, 3, -32.391], [1, 0, -0.705], [3, 1, -2.34], [1, 3, -0.608], [0, 2, -0.008], [2, 3, 0.148]];
  const S = [[1, 0, 309056.544], [0, 2, 3638.893], [2, 0, 73.077], [1, 2, -157.984], [3, 0, 59.788], [0, 1, 0.433], [2, 2, -6.439], [1, 1, -0.032], [0, 4, 0.092], [1, 4, -0.054]];
  let x = 155000, y = 463000;
  for (const [p, q, c] of R) x += c * dp ** p * dl ** q;
  for (const [p, q, c] of S) y += c * dp ** p * dl ** q;
  return [x, y];
}
// PDOK asks every client to send a Referer (PDOK PDC afnemers, section 5.2). Home Assistant serves its pages with
// "Referrer-Policy: no-referrer", so the card sends only the origin of the Home Assistant page (never the path).
const SSC_FETCH = { referrerPolicy: "strict-origin-when-cross-origin" };
async function zsJson(u) { const r = await fetch(u, { ...SSC_FETCH, headers: { Accept: "application/geo+json, application/json" } }); if (!r.ok) throw new Error(r.status + " " + u.split("?")[0]); return r.json(); }
async function zsOgc(base, col, X0, Y0, r) {
  let u = `${base}/collections/${col}/items?bbox=${X0 - r},${Y0 - r},${X0 + r},${Y0 + r}&bbox-crs=${ZS_CRS}&crs=${ZS_CRS}&limit=1000&f=json`, out = [];
  for (let i = 0; u && i < 20; i++) { const d = await zsJson(u); out = out.concat(d.features || []); u = ((d.links || []).find((l) => l.rel === "next") || {}).href; }
  return out;
}
// AHN4 GeoTIFF (float32, deflate, predictor 3, strips) → {W, H, v: Float32Array, x0, y0, px}
async function zsTiff(u) {
  const resp = await fetch(u, SSC_FETCH); if (!resp.ok) throw new Error(resp.status + " AHN4 WCS");
  const b = new Uint8Array(await resp.arrayBuffer()), dv = new DataView(b.buffer), le = b[0] === 0x49;
  const u16 = (o) => dv.getUint16(o, le), u32 = (o) => dv.getUint32(o, le), f64 = (o) => dv.getFloat64(o, le);
  const ifd = u32(4), n = u16(ifd), T = {};
  for (let i = 0; i < n; i++) {
    const o = ifd + 2 + i * 12, tag = u16(o), ty = u16(o + 2), c = u32(o + 4), sz = { 1: 1, 2: 1, 3: 2, 4: 4, 12: 8 }[ty] || 1;
    const p = c * sz <= 4 ? o + 8 : u32(o + 8), vals = [];
    for (let k = 0; k < c; k++) vals.push(ty === 3 ? u16(p + k * 2) : ty === 4 ? u32(p + k * 4) : ty === 12 ? f64(p + k * 8) : b[p + k]);
    T[tag] = ty === 2 ? String.fromCharCode(...vals).replace(/\0+$/, "") : vals;
  }
  const W = T[256][0], H = T[257][0], v = new Float32Array(W * H), pred = (T[317] || [1])[0];
  let rij = 0;
  for (let s = 0; s < T[273].length; s++) {
    let raw = b.subarray(T[273][s], T[273][s] + T[279][s]);
    if (T[259][0] === 8) raw = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
    for (let r = 0; r * W * 4 < raw.length && rij < H; r++, rij++) {
      const rb = raw.slice(r * W * 4, (r + 1) * W * 4);
      if (pred === 3) {
        for (let i = 1; i < rb.length; i++) rb[i] = (rb[i] + rb[i - 1]) & 255;
        const out = new DataView(new ArrayBuffer(W * 4));
        for (let i = 0; i < W; i++) { out.setUint8(i * 4, rb[i]); out.setUint8(i * 4 + 1, rb[W + i]); out.setUint8(i * 4 + 2, rb[2 * W + i]); out.setUint8(i * 4 + 3, rb[3 * W + i]); }
        for (let i = 0; i < W; i++) v[rij * W + i] = out.getFloat32(i * 4, false);
      } else { const d2 = new DataView(rb.buffer); for (let i = 0; i < W; i++) v[rij * W + i] = d2.getFloat32(i * 4, le); }
    }
  }
  return { W, H, v, px: T[33550][0], x0: T[33922][3], y0: T[33922][4] };
}
const zsPlat = (p) => { const o = []; for (const q of p) o.push(Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10); return o; };
const zsOpp = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
const zsRingen = (g) => !g ? [] : g.type === "Polygon" ? [g.coordinates[0]] : g.type === "MultiPolygon" ? g.coordinates.map((p) => p[0]) : [];
// per polygon: [outer ring, ...holes]. Parcels and BGT areas often have holes: a large municipal parcel or a grass area
// around a group of plots has those plots as holes.
const zsPolygonen = (g) => !g ? [] : g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
// Point in polygon: crossing test after PNPOLY, Copyright (c) 1970-2003, Wm. Randolph Franklin, used under its
// permissive licence (full notice in THIRD_PARTY_NOTICES.md).
function zsBinnenP(x, y, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
// inside the outer ring p and not in one of its holes
const zsBinnenG = (x, y, p, gaten) => zsBinnenP(x, y, p) && !gaten.some((g) => zsBinnenP(x, y, g));
// Own parcel: the SMALLEST parcel that contains the location, holes included. Before 0.2.7 the card ignored holes and
// kept the last hit, so a large parcel with the own plot as a hole could win (issue #1).
function zsEigenPerceel(perc, lok) {
  let best = null, opp = Infinity;
  for (const f of perc) for (const poly of zsPolygonen(f.geometry)) {
    const p = lok(poly[0]);
    if (!zsBinnenG(0, 0, p, poly.slice(1).map(lok))) continue;
    const a = Math.abs(zsOpp(p)); if (a < opp) { opp = a; best = p; }
  }
  return best;
}
// 3DBAG sometimes answers a single page with a 502 for a few seconds: each page is tried 3 times (after 2 and 5 s).
async function zsJsonOpnieuw(u, wacht = [2000, 5000]) {
  for (let i = 0; ; i++) {
    try { return await zsJson(u); } catch (e) { if (i >= wacht.length) throw e; await new Promise((ok) => setTimeout(ok, wacht[i])); }
  }
}
// Fallback when 3DBAG stays unavailable: every BAG footprint as a block with a flat roof at its AHN4 height
// (same output as the 3DBAG part below: [kind, vertices ×10, faces [roof?, ...vertex indices]]).
function zsBlokken(panden, r2d) {
  const out = [];
  for (const b of panden) {
    if (Math.hypot(...b.c) > r2d - 5 || b.p.length < 3) continue;
    const k = b.p.length, vv = [], faces = [];
    for (const [x, y] of b.p) vv.push(Math.round(x * 10), Math.round(y * 10), 0);
    for (const [x, y] of b.p) vv.push(Math.round(x * 10), Math.round(y * 10), Math.round(b.h * 10));
    for (let i = 0; i < k; i++) { const j = (i + 1) % k; faces.push([0, i, j, k + j, k + i]); }   // walls, normal outwards (ring is counter-clockwise)
    faces.push([1, ...b.p.map((_, i) => k + i)]);
    out.push([b.soort, vv, faces]);
  }
  return out;
}
function zsKnip(p, R) {   // Sutherland-Hodgman on the square [-R, R]
  for (const [as, t] of [[0, 1], [0, -1], [1, 1], [1, -1]]) {
    if (!p.length) return p; const o = [], bin = (q) => q[as] * t <= R;
    for (let k = 0; k < p.length; k++) { const a = p[(k + p.length - 1) % p.length], b = p[k], f = (R * t - a[as]) / (b[as] - a[as]), s = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      if (bin(b)) { if (!bin(a)) o.push(s); o.push(b); } else if (bin(a)) o.push(s); }
    p = o;
  }
  return p;
}

// config: {latitude, longitude} | {address}; radius (m, default 60); layers {trees, roads, aerial}
async function zsBouw(cfg, hass, voortgang = () => {}) {
  let lat = cfg.latitude, lon = cfg.longitude, X0, Y0;
  if (cfg.address) {
    voortgang(tr("find_address"));
    const d = await zsJson(`${ZS_PDOK}/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(cfg.address)}&fq=type:adres&rows=1&fl=centroide_ll,centroide_rd`);
    const doc = d.response.docs[0]; if (!doc) throw new Error(tr("no_address"));
    [lon, lat] = doc.centroide_ll.slice(6, -1).split(" ").map(Number); [X0, Y0] = doc.centroide_rd.slice(6, -1).split(" ").map(Number);
  }
  if (lat == null && hass && hass.config) { lat = hass.config.latitude; lon = hass.config.longitude; }
  if (lat == null) throw new Error(tr("need_location"));
  if (X0 == null) [X0, Y0] = zsRd(lat, lon);
  if (X0 < 0 || X0 > 300000 || Y0 < 289000 || Y0 > 629000) throw new Error(tr("nl_only"));
  const r2d = Math.min(120, cfg.radius || 60), RG = Math.round(r2d + 20), n = 2 * RG;
  const a1 = zsRd(lat, lon), a2 = zsRd(lat + 0.01, lon), G = Math.atan2(a2[0] - a1[0], a2[1] - a1[1]), cg = Math.cos(G), sg = Math.sin(G);
  const T = (X, Y) => [(X - X0) * cg - (Y - Y0) * sg, (X - X0) * sg + (Y - Y0) * cg];
  const TI = (x, y) => [X0 + x * cg + y * sg, Y0 - x * sg + y * cg];
  const lok = (r) => { let p = r.map((q) => T(q[0], q[1])); if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p = p.slice(0, -1); if (zsOpp(p) < 0) p.reverse(); return p; };
  const lagen = { trees: true, roads: true, aerial: true, ...(cfg.layers || {}) };

  voortgang(tr("fetch"));
  const ahn = (c) => zsTiff(`https://service.pdok.nl/rws/ahn/wcs/v1_0?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=${c}&SUBSET=x(${(X0 - RG - 2).toFixed(1)},${(X0 + RG + 2).toFixed(1)})&SUBSET=y(${(Y0 - RG - 2).toFixed(1)},${(Y0 + RG + 2).toFixed(1)})&FORMAT=image/tiff`);
  const bgt = `${ZS_PDOK}/lv/bgt/ogc/v1`;
  const [pand, perc, weg, groen, verhard, dsm, dtm, bag3d] = await Promise.all([
    zsOgc(`${ZS_PDOK}/kadaster/bag/ogc/v2`, "pand", X0, Y0, r2d + 10),
    zsOgc(`${ZS_PDOK}/kadaster/brk-kadastrale-kaart/ogc/v1`, "perceel", X0, Y0, 40).catch(() => []),
    lagen.roads ? zsOgc(bgt, "wegdeel", X0, Y0, r2d + 10).catch(() => []) : [],
    lagen.roads ? zsOgc(bgt, "begroeidterreindeel", X0, Y0, r2d + 10).catch(() => []) : [],
    lagen.roads ? zsOgc(bgt, "onbegroeidterreindeel", X0, Y0, r2d + 10).catch(() => []) : [],
    ahn("dsm_05m"), ahn("dtm_05m"),
    (async () => { let u = `https://api.3dbag.nl/latest/features/collections/pand/items?bbox=${X0 - r2d},${Y0 - r2d},${X0 + r2d},${Y0 + r2d}&limit=100`, f = [];
      for (let i = 0; u && i < 20; i++) { const d = await zsJsonOpnieuw(u); for (const x of d.features) x._t = d.metadata.transform; f = f.concat(d.features); u = ((d.links || []).find((l) => l.rel === "next") || {}).href; } return f; })()
      .catch(() => null),   // still failing after the retries: flat blocks from BAG + AHN4 below, the rest of the card works
  ]);

  voortgang(tr("compute"));
  // fill DTM gaps (under buildings); nDSM = DSM - DTM at 1 m in the local (true-north) grid
  const W = dtm.W, Hh = dtm.H, ok = (v) => v > -1000 && v < 1e30;
  let M = Float32Array.from(dtm.v, (v) => (ok(v) ? v : NaN));
  for (let it = 0; it < 80; it++) {
    let leeg = 0; const N2 = M.slice();
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!isNaN(M[k])) continue; let s = 0, c = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const jj = j + dj, ii = i + di; if (jj >= 0 && jj < Hh && ii >= 0 && ii < W && !isNaN(M[jj * W + ii])) { s += M[jj * W + ii]; c++; } }
      if (c) N2[k] = s / c; else leeg++; }
    M = N2; if (!leeg) break;
  }
  const ahnBij = (X, Y) => { const i = Math.floor((X - dsm.x0) / dsm.px), j = Math.floor((dsm.y0 - Y) / dsm.px); if (i < 0 || i >= W || j < 0 || j >= Hh) return 0; const s = dsm.v[j * W + i], t = M[j * W + i]; return ok(s) && !isNaN(t) ? s - t : 0; };
  const HR = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -RG + 0.5 + i, y = RG - 0.5 - j; let best = 0;
    for (const dx of [-0.25, 0.25]) for (const dy of [-0.25, 0.25]) { const [X, Y] = TI(x + dx, y + dy); best = Math.max(best, ahnBij(X, Y)); }
    HR[j * n + i] = Math.max(0, Math.min(255, Math.round(best * 10)));
  }
  const hoogte = (x, y) => { const i = Math.floor(x + RG), j = Math.floor(RG - y); return i >= 0 && i < n && j >= 0 && j < n ? HR[j * n + i] / 10 : 0; };

  // buildings, own building, parcel
  const panden = [];
  for (const f of pand) for (const poly of zsPolygonen(f.geometry)) { const p = lok(poly[0]); const c = [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]; panden.push({ p, c, gaten: poly.slice(1).map(lok), id: f.properties.identificatie }); }
  let eigen = panden.find((b) => zsBinnenG(0, 0, b.p, b.gaten)) || panden.slice().sort((a, b) => Math.hypot(...a.c) - Math.hypot(...b.c))[0];
  const perceel = zsEigenPerceel(perc, lok);
  const inPand = new Uint8Array(n * n);
  for (const b of panden) {
    let h = []; const xs = b.p.map((q) => q[0]), ys = b.p.map((q) => q[1]);
    for (let xi = Math.max(-RG, Math.floor(Math.min(...xs)) - 1); xi < Math.min(RG, Math.ceil(Math.max(...xs)) + 1); xi++)
      for (let yi = Math.max(-RG + 1, Math.floor(Math.min(...ys)) - 1); yi < Math.min(RG, Math.ceil(Math.max(...ys)) + 1); yi++) {
        let in1 = false; for (const ddx of [-0.6, 0, 0.6]) for (const ddy of [-0.6, 0, 0.6]) if (!in1 && zsBinnenG(xi + 0.5 + ddx, yi + 0.5 + ddy, b.p, b.gaten)) in1 = true;
        if (in1) { inPand[Math.floor(RG - (yi + 0.5)) * n + Math.floor(xi + 0.5 + RG)] = 1; if (zsBinnenG(xi + 0.5, yi + 0.5, b.p, b.gaten)) h.push(hoogte(xi + 0.5, yi + 0.5)); }
      }
    h.sort((a, b2) => a - b2); b.h = h.length ? h[Math.floor(h.length * 0.9)] : 3;
    b.soort = b === eigen ? 1 : perceel && zsBinnenP(b.c[0], b.c[1], perceel) ? 2 : 0;
  }
  // trees: local maxima > 2.5 m outside buildings
  const boom = (i, j) => HR[j * n + i] >= 25 && !inPand[j * n + i];
  const toppen = [];
  for (let j = 2; j < n - 2; j++) for (let i = 2; i < n - 2; i++) { if (!boom(i, j)) continue; const h = HR[j * n + i]; let top = true;
    for (let jj = j - 2; jj <= j + 2 && top; jj++) for (let ii = i - 2; ii <= i + 2; ii++) if (HR[jj * n + ii] > h) { top = false; break; } if (top) toppen.push([h, i, j]); }
  toppen.sort((a, b) => b[0] - a[0]);
  const bomen = [], bezet = [];
  if (lagen.trees) for (const [h, i, j] of toppen) {
    if (bezet.some(([a, b]) => Math.abs(i - a) <= 2 && Math.abs(j - b) <= 2)) continue;
    let rs = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; let r = 0; while (r < 9) { const ii = Math.round(i + Math.cos(a) * (r + 1)), jj = Math.round(j + Math.sin(a) * (r + 1)); if (ii < 0 || ii >= n || jj < 0 || jj >= n || HR[jj * n + ii] < h * 0.55 || inPand[jj * n + ii]) break; r++; } rs += r + 0.5; }
    const rad = rs / 8; if (rad < 1.2 && h < 40) continue;
    bezet.push([i, j]); const x = -RG + 0.5 + i, y = RG - 0.5 - j; if (Math.hypot(x, y) <= r2d) bomen.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10, h / 10, Math.round(rad * 10) / 10]);
  }
  const masker = new Uint8Array(Math.ceil(n * n / 8));
  if (lagen.trees) for (let k = 0; k < n * n; k++) if (boom(k % n, Math.floor(k / n))) masker[k >> 3] |= 1 << (k & 7);
  if (!lagen.trees) for (let k = 0; k < n * n; k++) if (!inPand[k]) HR[k] = 0;   // without the tree layer: buildings only

  // facades of the own building: free edges, front = side towards the nearest carriageway
  const randen = []; const p = eigen.p;
  for (let k = 0; k < p.length; k++) { const a = p[k], c = p[(k + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) continue;
    const nx = (c[1] - a[1]) / L, ny = -(c[0] - a[0]) / L, mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
    if (panden.some((b) => b !== eigen && b.soort !== 2 && zsBinnenP(mx + nx * 0.8, my + ny * 0.8, b.p))) continue;
    randen.push({ a, c, L, m: [mx, my], az: (Math.atan2(nx, ny) * 180 / Math.PI + 360) % 360 }); }
  const hv = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  const hoofd = randen.length ? randen.reduce((best, r) => { const s = randen.filter((q) => hv(q.az, r.az) <= 20).reduce((a, q) => a + q.L, 0); return s > best[0] ? [s, r.az] : best; }, [0, 0])[1] : 0;
  const wegen = []; for (const f of weg) for (const r of zsRingen(f.geometry)) wegen.push({ p: lok(r), f: f.properties.functie || "" });
  const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length;
  let wegAz = null, wd = 1e9; for (const w of wegen) if (!/voetpad|fietspad/.test(w.f)) for (const q of w.p) { const dd = Math.hypot(q[0] - cx, q[1] - cy); if (dd < wd) { wd = dd; wegAz = (Math.atan2(q[0] - cx, q[1] - cy) * 180 / Math.PI + 360) % 360; } }
  const VOOR = cfg.front_azimuth != null ? cfg.front_azimuth : (wegAz == null || hv(hoofd, wegAz) <= hv((hoofd + 180) % 360, wegAz) ? hoofd : (hoofd + 180) % 360);
  const gevel = (g) => { const rr = randen.filter((r) => hv(r.az, g) <= 30); const L = rr.reduce((a, r) => a + r.L, 0) || 1;
    return { az: g, m: rr.length ? [rr.reduce((a, r) => a + r.m[0] * r.L, 0) / L, rr.reduce((a, r) => a + r.m[1] * r.L, 0) / L] : [cx, cy], randen: rr.map((r) => [r.a[0], r.a[1], r.c[0], r.c[1]]) }; };
  const voor = gevel(VOOR), achter = gevel((VOOR + 180) % 360);
  const terras = cfg.terrace || [achter.m[0] + Math.sin(achter.az * Math.PI / 180) * 2.5, achter.m[1] + Math.cos(achter.az * Math.PI / 180) * 2.5];

  // 3D BAG LoD2.2
  const g3d = bag3d ? [] : zsBlokken(panden, r2d);
  for (const f of bag3d || []) {
    const sc = f._t.scale, tr = f._t.translate; const V = f.vertices.map((v) => { const [x, y] = T(v[0] * sc[0] + tr[0], v[1] * sc[1] + tr[1]); return [x, y, v[2] * sc[2] + tr[2]]; });
    let mv = null, isEigen = false;
    for (const o of Object.values(f.CityObjects)) { const at = o.attributes || {}; const z = at.b3_z_maaiveld ?? at.b3_h_maaiveld; if (z != null) mv = z; if (at.identificatie && eigen.id && String(at.identificatie).endsWith(String(eigen.id))) isEigen = true; }
    for (const o of Object.values(f.CityObjects)) for (const g of o.geometry || []) {
      if (String(g.lod) !== "2.2" || g.type !== "Solid") continue;
      const types = ((g.semantics || {}).surfaces || []).map((s) => s.type), vals = ((g.semantics || {}).values || [[]])[0] || [];
      const faces = []; g.boundaries[0].forEach((surf, i) => { const t = vals[i] != null ? types[vals[i]] : "?"; if (t !== "GroundSurface") faces.push([t === "RoofSurface" ? 1 : 0, surf[0]]); });
      const used = [...new Set(faces.flatMap((x) => x[1]))].sort((a, b) => a - b); if (!used.length) continue;
      const c = [used.reduce((a, i) => a + V[i][0], 0) / used.length, used.reduce((a, i) => a + V[i][1], 0) / used.length]; if (Math.hypot(...c) > r2d - 5) continue;
      const m0 = mv != null ? mv : Math.min(...used.map((i) => V[i][2])), map = new Map(used.map((o2, k) => [o2, k])), vv = [];
      for (const i of used) vv.push(Math.round(V[i][0] * 10), Math.round(V[i][1] * 10), Math.round((V[i][2] - m0) * 10));
      g3d.push([isEigen ? 1 : perceel && zsBinnenP(c[0], c[1], perceel) ? 2 : 0, vv, faces.map(([t, r]) => [t, ...r.map((i) => map.get(i))])]);
    }
  }
  // BGT areas: [outer ring, ...holes] as flat lists, drawn with the even-odd rule so the holes stay open
  const ring = (r) => { const q = zsKnip(lok(r), r2d); return q.length >= 3 && Math.abs(zsOpp(q)) > 0.5 ? zsPlat(q) : null; };
  const vlak = (lst) => { const o = []; for (const f of lst) for (const poly of zsPolygonen(f.geometry)) { const b = ring(poly[0]); if (b) o.push([b, ...poly.slice(1).map(ring).filter(Boolean)]); } return o; };
  let b64 = ""; for (let i = 0; i < HR.length; i += 8192) b64 += String.fromCharCode(...HR.subarray(i, i + 8192));
  let bm = ""; for (let i = 0; i < masker.length; i += 8192) bm += String.fromCharCode(...masker.subarray(i, i + 8192));
  const d = { v: 2, ssc: SSC_VERSION, t: Date.now(), lat, lon, rg: RG, r2d, conv: G * 180 / Math.PI, rd: [X0, Y0], raster: btoa(b64), boommasker: btoa(bm),
    panden: panden.filter((b) => Math.max(Math.abs(b.c[0]), Math.abs(b.c[1])) <= r2d).map((b) => [b.h, b.soort, ...zsPlat(b.p)]),
    perceel: perceel ? zsPlat(perceel) : [], groen: vlak(groen), verhard: vlak(verhard), wegen: vlak(weg), bomen, g3d, voor, achter, terras,
    luchtfoto: lagen.aerial !== false };
  if (!bag3d) d.bag3d_fout = true;
  return d;
}

const RZ_R = Math.PI / 180;
const RZ_CSS = `
  :host { display: block; --tc-accent: var(--sun-shadow-accent-color, light-dark(#946B1E, #D6B26A)); }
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
  ha-card { container-type: inline-size; }
  .sub { font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
  .vlak { position: relative; width: 100%; overflow: hidden; border-radius: var(--ha-border-radius-lg, 12px); background: color-mix(in srgb, var(--primary-text-color) 3%, transparent); user-select: none; -webkit-user-select: none; }
  .vlak.d3 { aspect-ratio: 16 / 10; max-height: 62vh; touch-action: none; cursor: grab; }
  .vlak.kaart { aspect-ratio: 1 / 1; max-height: 78vh; cursor: crosshair; }
  .vlak svg, .vlak canvas, .vlak .svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .rij { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: var(--ha-space-3, 12px); }
  button.k, input.k { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-width: 32px; height: 32px; padding: 0 12px; border-radius: var(--ha-border-radius-pill, 9999px); border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); font: inherit; font-size: var(--ha-font-size-s, 12px); cursor: pointer; box-sizing: border-box; }
  button.k.aan { background: color-mix(in srgb, var(--tc-accent) 20%, transparent); border-color: color-mix(in srgb, var(--tc-accent) 60%, transparent); }
  button.k ha-icon { --mdc-icon-size: 18px; pointer-events: none; }
  input.k[type=date] { color-scheme: light dark; padding: 0 8px; }
  input[type=range] { flex: 1; min-width: 140px; accent-color: var(--tc-accent); }
  .uitleg { margin-top: var(--ha-space-3, 12px); font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); line-height: 1.5; }
  .legenda { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: var(--ha-space-2, 8px); font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
  .legenda i { display: inline-block; width: 16px; height: 8px; border-radius: 2px; margin-right: 6px; vertical-align: middle; }
  /* data colours */
  /* dark theme: the navy shadow swatch (rgba(8,18,40,.6)) would vanish on a dark card: lighter navy + light outline */
  .legenda.donker i.schaduw { background: #2c3a5e !important; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.5); }
  .legenda.donker i.schaduw.kaal { background: rgba(44, 58, 94, 0.45) !important; }
  /* end data colours */
  .punt { margin-top: var(--ha-space-2, 8px); font-size: var(--ha-font-size-m, 14px); color: var(--primary-text-color); }
  .punt .sub { margin-left: 6px; }
  .tabel { width: 100%; overflow-x: auto; }
  svg text { font-family: inherit; }
  /* data colours */
  .bron { position: absolute; right: 0; bottom: 0; max-width: 100%; box-sizing: border-box; padding: 2px 6px; border-top-left-radius: 6px; background: rgba(255,255,255,0.72); color: #333; font-size: 10px; line-height: 1.35; text-align: right; }
  /* end data colours */
  .bron a { color: inherit; text-decoration: underline; text-decoration-color: rgba(127,127,127,0.6); }
  .voet button { text-decoration: underline; }
  .ns-kop { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: var(--ha-space-2, 8px); }
  .ns-knoppen { display: flex; gap: 6px; margin-left: auto; }
  .ns-rij { display: grid; grid-template-columns: 170px minmax(0, 1fr); column-gap: var(--ha-space-4, 16px); align-items: end; margin-bottom: var(--ha-space-2, 8px); }
  .ns-naam { display: flex; flex-direction: column; gap: 2px; font-size: var(--ha-font-size-m, 14px); color: var(--primary-text-color); padding-bottom: 1px; }
  .ns-naam b { font-weight: 500; }
  .ns-tekst { margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ns-balk { position: relative; height: 22px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); cursor: pointer; }
  .ns-balk svg, .ns-grafiek svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .ns-nu, .ns-kies { position: absolute; top: 2px; bottom: 2px; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--primary-text-color); pointer-events: none; }
  .ns-kies { background: var(--red-color, #e46f5f); }
  .ns-as { margin-bottom: 0; }
  .ns-uren { position: relative; height: 16px; font-size: var(--ha-font-size-xs, 11px); color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
  .ns-uren span { position: absolute; transform: translateX(-50%); }
  .ns-uren span:first-child { transform: none; } .ns-uren span:last-child { transform: translateX(-100%); }
  .ns-gekozen { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: var(--ha-space-2, 8px); font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
  .ns-gekozen b { color: color-mix(in srgb, var(--red-color, #e46f5f) 60%, var(--primary-text-color)); font-weight: 500; }   /* tekst ≥ 4.5:1 */
  .ns-gtitel { display: flex; justify-content: space-between; align-items: baseline; gap: 4px 12px; flex-wrap: wrap; margin: var(--ha-space-4, 16px) 0 var(--ha-space-2, 8px); font-size: var(--ha-font-size-m, 14px); color: var(--primary-text-color); }
  .ns-grafiek { position: relative; height: 150px; border-radius: 4px; background: color-mix(in srgb, var(--primary-text-color) 3%, transparent); cursor: pointer; }
  .ns-guren { margin-top: 4px; }
  .legenda i.streep { width: 14px; height: 0; border-top: 2px dashed var(--secondary-text-color); border-radius: 0; vertical-align: 3px; }
  @container (max-width: 560px) {
    .ns-rij { grid-template-columns: minmax(0, 1fr); }
    .ns-naam { flex-direction: row; align-items: baseline; gap: 8px; }
    .ns-as > div:first-child { display: none; }
    .ns-tekst { white-space: normal; }
    .ns-grafiek { height: 120px; }
  }
`;

// ---------- shared state ----------
const Z = window.sunShadowCard || (window.sunShadowCard = { datum: null, tijd: null, rot: null, tilt: 40, laag: "schaduw", zoom: "tuin",
  luchtfoto: true, punt: null, speelt: false, doel: "terras", kaarten: new Set() });
const rzMelden = (behalve) => { for (const k of Z.kaarten) if (k !== behalve) k._teken(); };

// ---------- sun position (NOAA approximation, ±0.3°) ----------
function rzZon(ms, lat, lon) {
  const n = ms / 86400000 + 2440587.5 - 2451545;
  const L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * RZ_R;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RZ_R, eps = (23.439 - 4e-7 * n) * RZ_R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const gmst = ((18.697374558 + 24.06570982441908 * n) % 24 + 24) % 24;
  const H = ((gmst * 15 + lon) % 360) * RZ_R - ra, la = lat * RZ_R;
  let el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)) / RZ_R;
  const az = ((Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(la) - Math.tan(dec) * Math.cos(la)) / RZ_R) + 180 + 360) % 360;
  if (el > -1) el += 1.02 / Math.tan((el + 10.3 / (el + 5.11)) * RZ_R) / 60;   // refraction (Sæmundsson)
  return { az, el };
}
// direct clear-sky irradiance (Meinel), W/m² perpendicular to the sun
const rzDNI = (el) => { if (el <= 0) return 0; const am = 1 / (Math.sin(el * RZ_R) + 0.50572 * Math.pow(el + 6.07995, -1.6364)); return 1353 * Math.pow(0.7, Math.pow(am, 0.678)); };
const rzHv = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const rzTijd = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(Math.round(m % 60) % 60).padStart(2, "0");
const rzDuur = (min) => { min = Math.round(min); if (min <= 0) return "0 min"; const u = Math.floor(min / 60), m = min % 60; return u ? (m ? `${u} h ${m} min` : `${u} h`) : `${m} min`; };
const rzMiddernacht = (ms) => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const rzMaand = (mo, lang = "long") => sscDate(new Date(2026, mo, 15).getTime(), { month: lang });
const rzDatumTekst = (ms) => sscDate(ms, { weekday: "long", day: "numeric", month: "long" });
const rzIso = (ms) => { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const rzEsc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- load data (once per page) ----------
// One build per location per page (memory) and per browser (IndexedDB, default 30 days), so the open data
// services are not asked again on every page view. Only the compact model is stored (about 170 kB at radius 60 m).
const RZ_CACHE = new Map(), SSC_LF = new Map();
const SSC_DB = "sun-shadow-card", SSC_STORE = "models", SSC_LFSTORE = "aerial";
let SSC_DBP = null;
function sscDb() {
  if (!window.indexedDB) return Promise.resolve(null);
  if (!SSC_DBP) SSC_DBP = new Promise((ok) => { try { const q = indexedDB.open(SSC_DB, 2);
    q.onupgradeneeded = () => { for (const n of [SSC_STORE, SSC_LFSTORE]) if (!q.result.objectStoreNames.contains(n)) q.result.createObjectStore(n); };
    q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); q.onblocked = () => ok(null); } catch (e) { ok(null); } });
  return SSC_DBP;
}
async function sscGet(k, store = SSC_STORE) {
  const db = await sscDb(); if (!db) return null;
  return new Promise((ok) => { try { const q = db.transaction(store).objectStore(store).get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } });
}
async function sscPut(k, v, store = SSC_STORE, max = 8) {
  const db = await sscDb(); if (!db) return;
  try { const tx = db.transaction(store, "readwrite"), st = tx.objectStore(store); st.put(v, k);
    // keep at most `max` entries (8 locations, 24 aerial photos): drop the oldest
    const all = st.getAllKeys(); all.onsuccess = () => { if (all.result.length > max) { const g = st.getAll(); g.onsuccess = () => { const lst = all.result.map((key, i) => [key, (g.result[i] || {}).t || 0]).sort((x, y) => x[1] - y[1]); for (const [key] of lst.slice(0, lst.length - max)) st.delete(key); }; } };
  } catch (e) { /* private mode or quota: memory cache only */ }
}
// Aerial photo: the WMS sends no cache headers, so the card keeps each photo in IndexedDB for cache_days.
async function sscLfBron(url, dagen) {
  if (dagen > 0) { const o = await sscGet(url, SSC_LFSTORE); if (o && o.b && Date.now() - (o.t || 0) < dagen * 86400000) return URL.createObjectURL(o.b); }
  try {
    const r = await fetch(url, SSC_FETCH); if (!r.ok) throw new Error(r.status);
    const b = await r.blob(); if (!/^image\//.test(b.type)) throw new Error(b.type);
    if (dagen > 0) sscPut(url, { t: Date.now(), b }, SSC_LFSTORE, 24);
    return URL.createObjectURL(b);
  } catch (e) { return null; }
}
// After a failed build the card waits before it asks the services again (1, 2, 4 ... max 60 minutes). Without this,
// every hass update (every state change in the house) would start a new build. "Refresh map data" retries at once.
const SSC_ERR = new Map();
function rzLaad(hass, c, voortgang, vers = false) {
  const plek = c.address || c.latitude != null ? 0 : [hass.config.latitude, hass.config.longitude];
  const k = JSON.stringify([c.address, c.latitude, c.longitude, c.radius, c.layers, c.terrace, c.front_azimuth, plek]);
  if (vers) { RZ_CACHE.delete(k); SSC_ERR.delete(k); }
  const fout = SSC_ERR.get(k);
  if (fout && !RZ_CACHE.has(k) && Date.now() - fout.t < Math.min(3600000, 60000 * 2 ** (fout.n - 1))) return Promise.reject(fout.e);
  if (!RZ_CACHE.has(k)) {
    // "v2:" since 0.2.7 (own parcel with holes, BGT holes): models built by older versions are not used again
    const dagen = c.cache_days ?? 30, dbk = "v2:" + k;
    const p = (async () => {
      if (dagen > 0 && !vers) {
        const oud = await sscGet(dbk);
        if (oud && oud.v === 2 && Date.now() - (oud.t || 0) < dagen * 86400000) { voortgang(tr("cached")); return oud; }
      }
      const d = await zsBouw(c, hass, voortgang);
      if (dagen > 0 && !d.bag3d_fout) sscPut(dbk, d);   // a model with fallback blocks is kept for this page only
      return d;
    })();
    RZ_CACHE.set(k, p.then((d) => { SSC_ERR.delete(k); return rzBereid(JSON.parse(JSON.stringify(d))); })
      .catch((e) => { RZ_CACHE.delete(k); SSC_ERR.set(k, { t: Date.now(), n: ((SSC_ERR.get(k) || {}).n || 0) + 1, e }); throw e; }));
  }
  return RZ_CACHE.get(k);
}

function rzBinnen(x, y, p) {   // p = flat list [x,y,x,y,..]
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function rzBereid(d) {
  const bin = atob(d.raster), n = 2 * d.rg, H = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) H[i] = bin.charCodeAt(i);
  let hmax = 0; for (const v of H) if (v > hmax) hmax = v;
  d.n = n; d.H = H; d.hmax = hmax / 10;
  d.hoogte = (x, y) => { const i = Math.floor(x + d.rg), j = Math.floor(d.rg - y); return i >= 0 && i < n && j >= 0 && j < n ? H[j * n + i] / 10 : 0; };
  // 3D buildings: faces with normal and centre
  d.geb = d.g3d.map(([soort, v, fs]) => {
    const P = []; for (let i = 0; i < v.length; i += 3) P.push([v[i] / 10, v[i + 1] / 10, v[i + 2] / 10]);
    const faces = fs.map((f) => {
      const r = f.slice(1).map((i) => P[i]); let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
      for (let i = 0; i < r.length; i++) { const a = r[i], c = r[(i + 1) % r.length]; nx += (a[1] - c[1]) * (a[2] + c[2]); ny += (a[2] - c[2]) * (a[0] + c[0]); nz += (a[0] - c[0]) * (a[1] + c[1]); cx += a[0]; cy += a[1]; cz += a[2]; }
      const l = Math.hypot(nx, ny, nz) || 1; return { dak: f[0] === 1, r, n: [nx / l, ny / l, nz / l], c: [cx / r.length, cy / r.length, cz / r.length] };
    });
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    return { soort, faces, cx, cy };
  });
  // garden cells (0.5 m): parcel minus own building and outbuildings
  d.tuin = [];
  if (d.perceel.length) {
    const px = d.perceel.filter((_, i) => i % 2 === 0), py = d.perceel.filter((_, i) => i % 2 === 1);
    const eig = d.panden.filter((b) => b[1] > 0).map((b) => b.slice(2));
    const x0 = Math.min(...px), x1 = Math.max(...px), y0 = Math.min(...py), y1 = Math.max(...py);   // once, not per cell
    for (let x = Math.floor(x0 * 2) / 2 + 0.25; x < x1; x += 0.5)
      for (let y = Math.floor(y0 * 2) / 2 + 0.25; y < y1; y += 0.5)
        if (rzBinnen(x, y, d.perceel) && !eig.some((p) => rzBinnen(x, y, p))) d.tuin.push([x, y]);
    if (d.tuin.length) d.tuinMidden = [d.tuin.reduce((a, q) => a + q[0], 0) / d.tuin.length, d.tuin.reduce((a, q) => a + q[1], 0) / d.tuin.length];
  }
  if (!d.tuinMidden || !isFinite(d.tuinMidden[0])) d.tuinMidden = d.terras;
  const bm = atob(d.boommasker || ""), B = new Uint8Array(bm.length);
  for (let i = 0; i < bm.length; i++) B[i] = bm.charCodeAt(i);
  d.isBoom = (x, y) => { const i = Math.floor(x + d.rg), j = Math.floor(d.rg - y); if (i < 0 || i >= n || j < 0 || j >= n) return false; const k = j * n + i; return !!(B[k >> 3] & (1 << (k & 7))); };
  if (!d.horizon) {   // generic: compute the profiles here (terrace at eye height, facades 1 m in front at 1.5 m)
    const uit = (g) => [g.m[0] + Math.sin(g.az * RZ_R), g.m[1] + Math.cos(g.az * RZ_R)];
    d.horizon = { terras: rzHorizon(d, d.terras[0], d.terras[1], 1.2), voor: rzHorizon(d, ...uit(d.voor), 1.5), achter: rzHorizon(d, ...uit(d.achter), 1.5) };
    d.horizon_gebouwen = { terras: rzHorizon(d, d.terras[0], d.terras[1], 1.2, 2, false), voor: rzHorizon(d, ...uit(d.voor), 1.5, 2, false), achter: rzHorizon(d, ...uit(d.achter), 1.5, 2, false) };
  }
  if (d.luchtfoto === false) Z.luchtfoto = false;
  if (d.lat != null) Z.loc = { latitude: d.lat, longitude: d.lon };
  d.hz = {};   // horizon profiles per 2°
  for (const k of ["terras", "voor", "achter"]) d.hz[k] = Float32Array.from(d.horizon[k]);
  d.hzG = {};   // without trees (winter: bare trees let ~50% through)
  for (const k of ["terras", "voor", "achter"]) d.hzG[k] = Float32Array.from((d.horizon_gebouwen || d.horizon)[k]);
  d.tuinTab = null;
  return d;
}

// horizon from (x,y) at height h0 (per 2°), raycast through the grid
function rzHorizon(d, x0, y0, h0, stap = 2, bomen = true) {
  const out = new Float32Array(360 / stap);
  for (let k = 0; k < out.length; k++) {
    const a = k * stap * RZ_R, sx = Math.sin(a), sy = Math.cos(a); let best = 0;
    for (let s = 0.5; s < d.rg * 1.4; s += s < 20 ? 0.5 : 1) {
      const x = x0 + sx * s, y = y0 + sy * s;
      if (Math.abs(x) >= d.rg || Math.abs(y) >= d.rg) break;
      const h = d.hoogte(x, y);
      if (h > h0 + 0.2 && (bomen || !d.isBoom(x, y))) { const e = Math.atan2(h - h0, s) / RZ_R; if (e > best) best = e; }
    }
    out[k] = best;
  }
  return out;
}
const rzHzBij = (hz, az) => { const st = 360 / hz.length, f = az / st, i = Math.floor(f) % hz.length, j = (i + 1) % hz.length, t = f - Math.floor(f); return hz[i] * (1 - t) + hz[j] * t; };
// winter = October to April: bare trees let ~50% of the light through
const rzWinter = (ms) => { const m = new Date(ms).getMonth(); return m >= 9 || m <= 3; };
let RZ_WINTER = rzWinter(Date.now());
// sun on a spot: 1 = clear, 0.5 = only through bare trees (winter), 0 = shade; facades only when the sun is in front of the facade
const rzZonOp = (d, doel, az, el, w = RZ_WINTER) => {
  if (el <= 0.3) return 0;
  if (doel === "voor" || doel === "achter") { if (rzHv(az, d[doel].az) >= 88) return 0; }
  const hz = doel === "punt" ? (Z.punt && Z.punt.hz) : d.hz[doel], hzG = doel === "punt" ? (Z.punt && Z.punt.hzG) : d.hzG[doel];
  if (!hz) return 0;
  if (el > rzHzBij(hz, az)) return 1;
  return w && hzG && el > rzHzBij(hzG, az) ? 0.5 : 0;
};
// garden table: % of the garden in the sun per 5° azimuth × 1° sun elevation (once)
// Large parcels (e.g. a square): not every 0.5 m cell but a regular grid of at most ~RZ_TUIN_MAX cells.
// The percentage stays almost the same (the table is in whole percent), but the computation no longer blocks the page for seconds.
const RZ_TUIN_MAX = 600;
function rzTuinCellen(d) {
  if (d.tuin.length <= RZ_TUIN_MAX) return d.tuin;
  const s = Math.ceil(Math.sqrt(d.tuin.length / RZ_TUIN_MAX));
  const r = d.tuin.filter(([x, y]) => Math.floor(x * 2) % s === 0 && Math.floor(y * 2) % s === 0);
  return r.length ? r : d.tuin.filter((_, i) => i % (s * s) === 0);
}
function rzTuinTab(d, bomen = true) {
  const sl = bomen ? "tuinTab" : "tuinTabG";
  if (d[sl]) return d[sl];
  const hzs = rzTuinCellen(d).map(([x, y]) => rzHorizon(d, x, y, 0.3, 5, bomen)), T = new Uint8Array(72 * 91);
  for (let k = 0; k < 72; k++) for (let e = 0; e <= 90; e++) { let z = 0; for (const h of hzs) if (h[k] < e) z++; T[k * 91 + e] = Math.round(100 * z / Math.max(1, hzs.length)); }
  return (d[sl] = T);
}
// % of the garden in the sun; winter = average with and without trees (50% transmission)
const rzTuinPct = (d, az, el, w = RZ_WINTER) => {
  if (el <= 0.3) return 0; const k = Math.round(az / 5) % 72, i = k * 91 + Math.min(90, Math.max(0, Math.floor(el)));
  const a = rzTuinTab(d)[i]; return w ? (a + rzTuinTab(d, false)[i]) / 2 : a;
};

// shade at (x,y) with own height h0: raycast towards the sun. 1 = shade, 0.5 = only bare trees (winter), 0 = sun
function rzSchaduw(d, x, y, h0, sx, sy, t, maxd, w = RZ_WINTER) {
  const tol = h0 > 1.5 ? 0.7 : 0.25;   // roofs: wider margin against self-shadowing from the 1 m grid
  let half = 0;
  for (let s = 0.5; s < maxd; s += s < 12 ? 0.5 : 1) {
    const X = x + sx * s, Y = y + sy * s;
    if (d.hoogte(X, Y) > h0 + s * t + tol) { if (w && d.isBoom(X, Y)) half = 0.5; else return 1; }
  }
  return half;
}

// chosen moment → {ms (midnight), tm (minutes), az, el, nu}
function rzMoment(hass) {
  const L = Z.loc || hass.config, lat = L.latitude, lon = L.longitude, nuMs = Date.now(), vandaag = rzMiddernacht(nuMs);
  const ms = Z.datum ?? vandaag, nuM = Math.round((nuMs - vandaag) / 60000);
  const tm = Z.tijd ?? nuM;
  const p = rzZon(ms + tm * 60000, lat, lon);
  RZ_WINTER = rzWinter(ms + 12 * 3600000);
  return { ms, tm, az: p.az, el: p.el, nu: Z.tijd == null && Z.datum == null, vandaag, lat, lon };
}
// day series per 5 min (cached per day)
const RZ_DAGCACHE = new Map();
function rzDag(ms, lat, lon) {
  const k = ms + ":" + lat.toFixed(3);
  if (RZ_DAGCACHE.has(k)) return RZ_DAGCACHE.get(k);
  const pts = []; for (let m = 0; m <= 1440; m += 5) { const p = rzZon(ms + m * 60000, lat, lon); pts.push({ m, az: p.az, el: p.el }); }
  const zichtbaar = (m) => rzZon(ms + m * 60000, lat, lon).el > -0.833 + 0.6;   // upper limb of the sun incl. refraction
  const kruis = (a, b, opk) => { for (let m = a; m <= b; m++) if (zichtbaar(m) === opk) return m; return null; };
  const o1 = pts.find((p) => p.el > 0), o2 = [...pts].reverse().find((p) => p.el > 0);
  const op = o1 ? kruis(Math.max(0, o1.m - 15), o1.m + 5, true) : null, onder = o2 ? kruis(o2.m - 5, Math.min(1440, o2.m + 15), false) : null;
  const r = { pts, op, onder, opAz: op != null ? rzZon(ms + op * 60000, lat, lon).az : null, onderAz: onder != null ? rzZon(ms + onder * 60000, lat, lon).az : null };
  if (RZ_DAGCACHE.size > 60) RZ_DAGCACHE.clear();
  RZ_DAGCACHE.set(k, r); return r;
}
// periods when the sun is on a target (per 5 min)
function rzPeriodes(d, dag, doel) {
  const per = []; let start = null, tot = 0;
  for (const p of dag.pts) {
    const aan = doel === "tuin" ? rzTuinPct(d, p.az, p.el) >= 50 : rzZonOp(d, doel, p.az, p.el) > 0;
    if (aan) { tot += 5; if (start == null) start = p.m; } else if (start != null) { per.push([start, p.m]); start = null; }
  }
  if (start != null) per.push([start, 1440]);
  return { per, tot };
}
const rzPerTekst = (per) => per.length ? per.map(([a, b]) => rzTijd(a) + "–" + rzTijd(b)).join(", ") : tr("no_sun");

// required credits. 3DBAG asks for "© 3DBAG by tudelft3d and 3DGI" linked to its copyright page; Kadaster (BRK) and
// Beeldmateriaal Nederland are CC BY 4.0. "Data" links to THIRD_PARTY_NOTICES.md: licences, links and how the card
// changes the data (CC BY 4.0 section 3(a): credit, licence link and an indication of modifications).
const SSC_NOTICES = "https://github.com/the-cyberspace/sun-shadow-card/blob/main/THIRD_PARTY_NOTICES.md";
const SSC_A = {
  bag3d: '<a href="https://docs.3dbag.nl/en/copyright/" target="_blank" rel="noopener">© 3DBAG by tudelft3d and 3DGI</a>',
  kadaster: '<a href="https://www.kadaster.nl" target="_blank" rel="noopener">© Kadaster</a>',
  lucht: '<a href="https://www.beeldmateriaal.nl" target="_blank" rel="noopener">© Beeldmateriaal Nederland</a>',
  ahn: '<a href="https://www.ahn.nl" target="_blank" rel="noopener">AHN</a>',
  pdok: '<a href="https://www.pdok.nl" target="_blank" rel="noopener">PDOK</a>',
};
const sscData = () => `<a href="${SSC_NOTICES}" target="_blank" rel="noopener" title="${rzEsc(tr("licences"))}">${rzEsc(tr("attribution"))}</a>`;
const sscBron = (lucht, label) => (label ? sscData() + ": " : "") + [SSC_A.bag3d, SSC_A.kadaster, SSC_A.ahn, lucht ? SSC_A.lucht : null, SSC_A.pdok].filter(Boolean).join(" · ");

// ---------- the card ----------
class SunShadowCard extends HTMLElement {
  static getStubConfig() { return { view: "map", radius: 60 }; }
  static getConfigForm() {
    const L = sscUiLang(), t = (k) => sscT(L, k);
    return {
      schema: [
        { name: "view", required: true, selector: { select: { mode: "dropdown", options: [
          { value: "3d", label: t("e_v_3d") }, { value: "map", label: t("e_v_map") }, { value: "day", label: t("e_v_day") }, { value: "year", label: t("e_v_year") }, { value: "now", label: t("e_v_now") }] } } },
        { name: "address", selector: { text: {} } },
        { type: "grid", name: "", schema: [{ name: "latitude", selector: { number: { mode: "box", step: "any" } } }, { name: "longitude", selector: { number: { mode: "box", step: "any" } } }] },
        { name: "radius", default: 60, selector: { number: { min: 30, max: 120, step: 10, unit_of_measurement: "m", mode: "slider" } } },
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        { type: "expandable", name: "layers", title: t("e_layers"), schema: [{ name: "trees", selector: { boolean: {} } }, { name: "roads", selector: { boolean: {} } }, { name: "aerial", selector: { boolean: {} } }] },
        { type: "expandable", name: "", flatten: true, title: t("e_advanced"), schema: [
          { name: "front_azimuth", selector: { number: { min: 0, max: 359, step: 1, unit_of_measurement: "°", mode: "box" } } },
          { name: "cache_days", selector: { number: { min: 0, max: 365, step: 1, mode: "box" } } },
          { name: "language", selector: { select: { mode: "dropdown", options: [
            { value: "en", label: "English" }, { value: "nl", label: "Nederlands" }, { value: "fr", label: "Français" }, { value: "de", label: "Deutsch" }] } } }] },
        { type: "expandable", name: "", flatten: true, title: t("e_now_sensors"), schema: [
          { name: "irradiance_entity", selector: { entity: { domain: "sensor", device_class: "irradiance" } } },
          { name: "solar_power_entity", selector: { entity: { domain: "sensor", device_class: "power" } } },
          { name: "cloud_cover_entity", selector: { entity: { domain: "sensor" } } },
          { name: "weather_entity", selector: { entity: { domain: "weather" } } }] },
      ],
      computeLabel: (s) => (SSC_I18N.en["e_" + s.name] ? t("e_" + s.name) : undefined),
    };
  }
  setConfig(c) {
    if (!c) throw new Error(sscT(sscUiLang(), "err_config"));
    const VW = { "3d": "3d", map: "kaart", day: "dag", year: "jaar", now: "nustraks" };
    this._c = { ...c, weergave: c.view == null ? "kaart" : VW[c.view] || "?", titel: c.title ?? null };
    if (!["3d", "kaart", "dag", "jaar", "nustraks"].includes(this._c.weergave)) throw new Error(sscT(sscUiLang(), "err_view"));
    if (c.places != null && !Array.isArray(c.places)) throw new Error(sscT(sscUiLang(), "err_places"));
    // a new location (e.g. typing an address in the editor): drop the old model; loads wait until typing stops
    const lk = JSON.stringify([c.address, c.latitude, c.longitude, c.radius, c.layers, c.terrace, c.front_azimuth]);
    if (this._lk !== undefined && this._lk !== lk) { this._d = null; this._fout = null; }
    this._lk = lk; this._cfgT = Date.now(); this._cfgN = (this._cfgN || 0) + 1;
    this._nsPlK = JSON.stringify(c.places || null);
    this._nsStop(); this._nsHist = null; this._nsVerw = null;
    if (!this.shadowRoot) { this.attachShadow({ mode: "open" }); }
    this._opgebouwd = false;
  }
  set hass(h) {
    const oud = this._hass; this._hass = h;
    const taal = String(this._c.language || (h.locale && h.locale.language) || h.language || "en").slice(0, 2);
    SSC_LANG = SSC_I18N[taal] ? taal : "en";
    // In the card editor every keystroke is a new config: wait 1.5 s after the last change before loading.
    // (HA sets `preview` after the first hass, so the first load always waits one short tick.)
    const wacht = !this._tik ? 60 : this.preview || this._cfgN > 1 ? 1500 - (Date.now() - (this._cfgT || 0)) : 0;
    this._tik = true;
    if (!this._d && !this._laadt && wacht > 0) { clearTimeout(this._tm); this._tm = setTimeout(() => { if (this.isConnected && this._hass) this.hass = this._hass; }, wacht + 20); }
    else if (!this._d && !this._laadt) {
      this._laadt = true; const lk = this._lk;
      rzLaad(h, this._c, (t) => { const l = this.shadowRoot && this.shadowRoot.querySelector(".laden"); if (l) l.textContent = t; })
        .then((d) => { if (lk === this._lk) { this._d = d; this._fout = null; } this._teken(); })
        .catch((e) => { if (lk === this._lk) this._fout = String(e.message || e); this._teken(); })
        .finally(() => { this._laadt = false; if (lk !== this._lk && this._hass && this.isConnected) this.hass = this._hass; });
    }
    if (!this._opgebouwd) this._teken();
    // only for 'now', redraw at most once a minute as the sun moves
    else if (oud && oud.states["sun.sun"] !== h.states["sun.sun"] && Z.tijd == null && Z.datum == null && Date.now() - (this._laatst || 0) > 55000) this._teken();
  }
  connectedCallback() {
    Z.kaarten.add(this);
    if (!this._klok) this._klok = setInterval(() => { if (!document.hidden && Z.tijd == null && Z.datum == null) this._teken(); }, 60000);
    if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(() => { const w = this.clientWidth; if (w && Math.abs(w - (this._rw || 0)) > 8 && this._d) { this._rw = w; this._teken(); } }); this._ro.observe(this); }
  }
  disconnectedCallback() {
    Z.kaarten.delete(this);
    if (this._klok) { clearInterval(this._klok); this._klok = null; }
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (!Z.kaarten.size) { Z.speelt = false; }
    this._nsStop();
  }
  getCardSize() { return this._c && (this._c.weergave === "dag" || this._c.weergave === "nustraks") ? 6 : 9; }
  getGridOptions() { return { columns: "full", rows: "auto", min_columns: 6 }; }
  _vernieuw() {
    if (this._laadt) return;
    this._d = null; this._laadt = true; this._teken();
    rzLaad(this._hass, this._c, (t) => { const l = this.shadowRoot && this.shadowRoot.querySelector(".laden"); if (l) l.textContent = t; }, true)
      .then((d) => { this._d = d; this._fout = null; for (const k of Z.kaarten) if (k !== this) { k._d = null; k._laadt = false; k.hass = k._hass; } this._opgebouwd = false; this._teken(); })
      .catch((e) => { this._fout = String(e.message || e); this._teken(); }).finally(() => { this._laadt = false; });
  }

  // SVG width = real width in px, so text stays the same size on phone and desktop
  _breedte() { const w = (this.shadowRoot.querySelector("ha-card") || this).clientWidth - 32; return Math.max(320, Math.min(1100, w > 0 ? w : 600)); }
  _titel() { return this._c.titel || tr({ "3d": "t_3d", kaart: "t_map", dag: "t_day", jaar: "t_year", nustraks: "t_now" }[this._c.weergave]); }

  _teken() {
    if (!this._hass || !this._c) return;
    this._laatst = Date.now();
    const sr = this.shadowRoot;
    if (!this._opgebouwd) {
      const kop = this._c.titel === "" ? `<span class="sub" id="kop" hidden></span>` : `<div class="tc-head"><ha-icon class="tc-icon" icon="${rzEsc(this._c.icon || "mdi:weather-sunny")}"></ha-icon><div class="tc-titles"><div class="tc-title">${rzEsc(this._titel())}</div><div class="tc-sub sub" id="kop"></div></div></div>`;
      sr.innerHTML = `<style>${RZ_CSS}</style><ha-card>${kop}<div id="inhoud"></div><div class="tc-foot voet"><span class="vb"></span><button class="vn" title="${rzEsc(tr("refresh"))}">${rzEsc(tr("refresh"))}</button></div></ha-card>`;
      sr.querySelector(".vn").addEventListener("click", () => this._vernieuw());
      this._opgebouwd = true; this._bouw = null;
    }
    const inh = sr.getElementById("inhoud");
    const vb = sr.querySelector(".vb"), w = this._c.weergave;
    // credits: on the 3D view and map they sit in the bottom-right corner of the drawing, otherwise below the card
    if (vb) vb.innerHTML = w === "3d" || w === "kaart" ? "" : sscBron(false, true);
    if (this._fout) { inh.innerHTML = `<div class="tc-msg error" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${rzEsc(tr("not_loaded"))} (${rzEsc(this._fout)})</span></div>`; this._bouw = null; return; }
    if (!this._d) { inh.innerHTML = `<div class="tc-msg" role="status"><ha-spinner size="small"></ha-spinner><span class="laden">${rzEsc(tr("loading"))}</span></div>`; return; }
    if (w === "3d") this._teken3d(); else if (w === "kaart") this._tekenKaart(); else if (w === "dag") this._tekenDag(); else if (w === "nustraks") this._tekenNuStraks(); else this._tekenJaar();
  }

  // ---------- shared controls (date, time, play) ----------
  _bediening(inh) {
    const m = rzMoment(this._hass), dag = rzDag(m.ms, m.lat, m.lon);
    const sMin = dag.op ?? 360, sMax = dag.onder ?? 1080;
    const jr = new Date().getFullYear();
    const snel = ["03-21", "06-21", "09-21", "12-21"].map((q) => [sscDate(new Date(jr, +q.slice(0, 2) - 1, 21).getTime(), { day: "numeric", month: "short" }), q]);
    const html = `<div class="rij b1"><input class="k" type="date" aria-label="${rzEsc(tr("a_date"))}" value="${rzIso(m.ms)}">
      ${snel.map(([t, d]) => `<button class="k${Z.datum != null && rzIso(Z.datum) === jr + "-" + d ? " aan" : ""}" data-d="${jr}-${d}">${t}</button>`).join("")}
      <button class="k${m.nu ? " aan" : ""}" data-nu="1" title="${tr("back_now")}">${tr("now")}</button></div>
      <div class="rij b2"><button class="k" data-speel="1" title="${tr("play")}"><ha-icon icon="${Z.speelt ? "mdi:pause" : "mdi:play"}"></ha-icon></button>
      <input type="range" aria-label="${rzEsc(tr("a_time"))}" min="${sMin}" max="${sMax}" step="5" value="${Math.min(sMax, Math.max(sMin, m.tm))}">
      <span class="sub tijd">${rzTijd(m.tm)}</span></div>`;
    let el = inh.querySelector(".bed");
    if (!el) {
      el = document.createElement("div"); el.className = "bed"; inh.appendChild(el);
      el.addEventListener("click", (ev) => {
        const b = ev.composedPath().find((x) => x.dataset && (x.dataset.d || x.dataset.nu || x.dataset.speel));
        if (!b) return;
        if (b.dataset.d) { const [y, mo, da] = b.dataset.d.split("-").map(Number); Z.datum = new Date(y, mo - 1, da).getTime(); Z.tijd = Z.tijd ?? 12 * 60; }
        else if (b.dataset.nu) { Z.datum = null; Z.tijd = null; Z.speelt = false; }
        else if (b.dataset.speel) { this._speel(); return; }
        rzMelden(null);
      });
      el.addEventListener("change", (ev) => {
        const t = ev.composedPath()[0];
        if (t.type === "date") { if (t.value) { const [y, mo, da] = t.value.split("-").map(Number); Z.datum = new Date(y, mo - 1, da).getTime(); } else Z.datum = null; rzMelden(null); }
      });
      el.addEventListener("input", (ev) => {
        const t = ev.composedPath()[0];
        if (t.type === "range") { Z.tijd = +t.value; if (Z.datum == null) Z.datum = rzMiddernacht(Date.now()); Z.speelt = false; rzMelden(null); }
      });
    }
    // only replace when something else is shown (do not interrupt the slider while dragging)
    const sleutel = [rzIso(m.ms), Z.datum, m.nu, Z.speelt, sMin, sMax].join("|");
    if (el._s !== sleutel) { el.innerHTML = html; el._s = sleutel; }
    else { const r = el.querySelector("input[type=range]"); if (r && this.shadowRoot.activeElement !== r) r.value = Math.min(sMax, Math.max(sMin, m.tm)); }
    const ts = el.querySelector(".tijd"); if (ts) ts.textContent = (m.nu ? tr("now_l") + " " : "") + rzTijd(m.tm);
  }
  _speel() {
    if (Z.speelt) { Z.speelt = false; rzMelden(null); return; }
    const m = rzMoment(this._hass), dag = rzDag(m.ms, m.lat, m.lon);
    if (dag.op == null) return;
    Z.datum = m.ms; Z.tijd = (m.tm >= (dag.onder ?? 1080) - 10 || m.nu) ? dag.op : m.tm; Z.speelt = true; rzMelden(null);
    const stap = () => {
      if (!Z.speelt || !Z.kaarten.size) { Z.speelt = false; return; }
      Z.tijd += 5;
      if (Z.tijd >= (dag.onder ?? 1080)) { Z.tijd = dag.onder ?? 1080; Z.speelt = false; }
      for (const k of Z.kaarten) if (k._c.weergave !== "jaar") k._teken();
      if (Z.speelt) setTimeout(() => requestAnimationFrame(stap), 120);
      else rzMelden(null);
    };
    setTimeout(stap, 120);
  }

  // ---------- 3D ----------
  _teken3d() {
    const inh = this.shadowRoot.getElementById("inhoud"), d = this._d;
    if (!inh.querySelector(".vlak")) {
      inh.innerHTML = `<div class="vlak d3"><div class="svg" role="img" aria-label="${rzEsc(tr("t_3d"))}"></div><div class="bron">${sscBron(false, true)}</div></div><div class="legenda"><span><i style="background:#7088a0"></i>${tr("building")}</span><span><i style="background:#d8b45a"></i>${tr("facade_sun")}</span><span><i style="background:#5b8def"></i>${tr("facade_shade")}</span><span><i style="background:#4f7d4a"></i>${tr("tree")}</span><span><i style="background:#e0b050;border-radius:50%"></i>${tr("terrace")}</span></div>
${d.bag3d_fout ? `<div class="uitleg"><ha-icon icon="mdi:information-outline"></ha-icon> ${rzEsc(tr("bag3d_fallback", tr("refresh")))}</div>` : ""}`;
      const v = inh.querySelector(".vlak .svg");
      v.addEventListener("pointerdown", (e) => { try { v.setPointerCapture(e.pointerId); } catch (x) {} this._sl = { x: e.clientX, y: e.clientY, rot: Z.rot ?? this._autoRot ?? 160, tilt: Z.tilt }; v.style.cursor = "grabbing"; });
      v.addEventListener("pointermove", (e) => {
        if (!this._sl) return; e.preventDefault();
        Z.rot = (((this._sl.rot - (e.clientX - this._sl.x) * 0.5) % 360) + 360) % 360;
        Z.tilt = Math.max(12, Math.min(85, this._sl.tilt + (e.clientY - this._sl.y) * 0.3));
        if (!this._raf) this._raf = requestAnimationFrame(() => { this._raf = null; this._render3d(); });
      });
      const los = () => { this._sl = null; v.style.cursor = "grab"; };
      v.addEventListener("pointerup", los); v.addEventListener("pointercancel", los);
      v.addEventListener("dblclick", () => { Z.rot = null; Z.tilt = 40; this._render3d(); });
    }
    this._render3d();
    this._bediening(inh);
  }
  _render3d() {
    const d = this._d, m = rzMoment(this._hass), dag = rzDag(m.ms, m.lat, m.lon);
    const v = this.shadowRoot.querySelector(".vlak.d3 .svg"); if (!v) return;
    let { az, el } = m;
    if (m.nu && !Z.loc) { const A = (this._hass.states["sun.sun"] || {}).attributes || {}; if (A.azimuth != null) { az = Number(A.azimuth); el = Number(A.elevation); } }
    const Rk = 45, D = 54, op = el > 0;
    const rot = Z.rot ?? (op ? (az + 60) % 360 : 160); this._autoRot = rot;
    const sa = Math.sin(az * RZ_R), ca = Math.cos(az * RZ_R), S3 = [sa * Math.cos(el * RZ_R), ca * Math.cos(el * RZ_R), Math.sin(el * RZ_R)];
    const al = (rot - 180) * RZ_R, cp = Math.cos(al), sp = Math.sin(al), te = Z.tilt * RZ_R, se = Math.sin(te), ce = Math.cos(te);
    const C3 = [Math.sin(rot * RZ_R) * ce, Math.cos(rot * RZ_R) * ce, se];
    const RX = (x, y) => x * cp - y * sp, RY = (x, y) => x * sp + y * cp;
    const XY = (x, y, z) => [RX(x, y), -RY(x, y) * se - z * ce];
    const P = (x, y, z) => { const q = XY(x, y, z); return q[0].toFixed(2) + "," + q[1].toFixed(2); };
    const kl = (c) => "rgb(" + c.map((x) => Math.round(Math.max(0, Math.min(255, x)))).join(",") + ")";
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const fel = el >= 12;
    const zonKl = fel ? "#d8b45a" : "#d98e4a";
    let grond = "", schaduw = "", boomSch = "", baanA = "", baanV = "", uren = "";
    // ground: roads, green, parcel
    const pad = (p, z = 0) => { let s = ""; for (let i = 0; i < p.length; i += 2) s += (i ? " L" : "M") + P(p[i], p[i + 1], z); return s + "Z"; };
    for (const p of d.groen) grond += `<path d="${p.map((r) => pad(r)).join(" ")}" fill-rule="evenodd" fill="rgba(90,140,80,0.16)"/>`;
    for (const p of d.wegen) grond += `<path d="${p.map((r) => pad(r)).join(" ")}" fill-rule="evenodd" fill="rgba(150,150,150,0.16)"/>`;
    if (d.perceel.length) grond += `<path d="${pad(d.perceel)}" fill="rgba(216,180,90,0.07)" stroke="#d8b45a" stroke-width="0.35" stroke-dasharray="1 0.8"/>`;
    // shadow: building faces and tree crowns projected onto the ground
    if (op) {
      const k = Math.min(1 / Math.tan(Math.max(el, 1.5) * RZ_R), 40), dx = -sa * k, dy = -ca * k;
      for (const b of d.geb) for (const f of b.faces) schaduw += `<polygon points="${f.r.map(([x, y, z]) => P(x + dx * z, y + dy * z, 0)).join(" ")}"/>`;
      for (const [x, y, h, r] of d.bomen) {
        if (Math.hypot(x, y) > Rk + 8) continue;
        const zc = h - r * 0.8, cx = x + dx * zc, cy = y + dy * zc, L = r / Math.max(0.15, Math.sin(el * RZ_R));
        // ellipse: long axis along the shadow direction
        let s = ""; for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * Math.PI, u = Math.cos(t) * L * 0.9, w = Math.sin(t) * r * 0.9; s += P(cx + (-sa) * u + ca * w, cy + (-ca) * u - sa * w, 0) + " "; }
        boomSch += `<polygon points="${s}"/>`;
        boomSch += `<polygon points="${P(x - ca * 0.15, y + sa * 0.15, 0)} ${P(x + ca * 0.15, y - sa * 0.15, 0)} ${P(cx + ca * 0.15, cy - sa * 0.15, 0)} ${P(cx - ca * 0.15, cy + sa * 0.15, 0)}"/>`;
      }
    }
    const zv = rzZonOp(d, "voor", az, el), za = rzZonOp(d, "achter", az, el);
    const gk = (aan) => aan ? zonKl : "#5b8def";
    const licht = op ? (fel ? 1 : 0.55) : 0;
    // objects (buildings and trees) from back to front
    const obj = [];
    for (const b of d.geb) obj.push({ diep: RY(b.cx, b.cy), b });
    for (const t of d.bomen) if (Math.hypot(t[0], t[1]) <= Rk) obj.push({ diep: RY(t[0], t[1]), t });
    obj.sort((p, q) => q.diep - p.diep);
    let bouw = "";
    for (const o of obj) {
      if (o.b) {
        const b = o.b, eigen = b.soort === 1;
        const vis = b.faces.filter((f) => dot(f.n, C3) > 0.01).sort((p, q) => dot(q.c, C3) - dot(p.c, C3));
        vis.reverse();
        for (const f of vis) {
          const l = licht * Math.max(0, dot(f.n, S3));
          const basis = f.dak ? (eigen ? [112, 132, 150] : b.soort === 2 ? [110, 100, 84] : [96, 90, 88]) : (eigen ? [84, 104, 120] : [72, 74, 79]);
          const amb = 0.75 + 0.25 * Math.max(0, f.n[2]);
          const kleur = basis.map((x, j) => x * amb + [105, 98, 76][j] * l);
          let rand = null;
          if (eigen && !f.dak && Math.abs(f.n[2]) < 0.3) {
            const ga = (Math.atan2(f.n[0], f.n[1]) / RZ_R + 360) % 360;
            if (rzHv(ga, d.voor.az) <= 45) rand = gk(zv); else if (rzHv(ga, d.achter.az) <= 45) rand = gk(za);
          }
          bouw += `<polygon points="${f.r.map((q) => P(...q)).join(" ")}" fill="${kl(kleur)}" stroke="${rand || (eigen ? "rgba(220,230,240,0.35)" : "rgba(0,0,0,0.28)")}" stroke-width="${rand ? 0.6 : 0.12}" stroke-linejoin="round"/>`;
        }
      } else {
        const [x, y, h, r] = o.t, zc = h - r * 0.8, q = XY(x, y, zc), voet = XY(x, y, 0);
        const l = licht * 0.6, g = [62 + 60 * l, 100 + 60 * l, 58 + 30 * l];
        bouw += `<line x1="${voet[0].toFixed(2)}" y1="${voet[1].toFixed(2)}" x2="${q[0].toFixed(2)}" y2="${q[1].toFixed(2)}" stroke="#6b5640" stroke-width="0.5"/>`;
        // crown: ellipse with the light side towards the sun
        const lx = op ? (XY(x + sa, y + ca, zc + 1)[0] - q[0]) * r * 0.35 : 0, ly = op ? (XY(x + sa, y + ca, zc + 1)[1] - q[1]) * r * 0.35 : 0;
        bouw += `<ellipse cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" rx="${r.toFixed(2)}" ry="${(r * (0.75 + 0.25 * ce)).toFixed(2)}" fill="${kl(g)}" fill-opacity="${RZ_WINTER ? 0.45 : 0.82}" stroke="rgba(0,0,0,0.25)" stroke-width="0.12"/>`;
        if (op) bouw += `<ellipse cx="${(q[0] + lx).toFixed(2)}" cy="${(q[1] + ly).toFixed(2)}" rx="${(r * 0.45).toFixed(2)}" ry="${(r * 0.35).toFixed(2)}" fill="rgba(255,240,180,${(0.18 * l + 0.04).toFixed(2)})"/>`;
      }
    }
    // terrace and point marker
    const mark = (x, y, k) => { const q = XY(x, y, 0); return `<circle cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" r="1.1" fill="${k}" stroke="var(--card-background-color,#1c1c1c)" stroke-width="0.35"/>`; };
    let marks = mark(d.terras[0], d.terras[1], rzZonOp(d, "terras", az, el) ? zonKl : "#5b8def");
    if (Z.punt) marks += mark(Z.punt.x, Z.punt.y, "#e46f5f");
    // sun path as a dome
    const dome = (a, e) => { const r = D * Math.cos(e * RZ_R); return [Math.sin(a * RZ_R) * r, Math.cos(a * RZ_R) * r, D * Math.sin(e * RZ_R)]; };
    let top = Math.min(-28, -(Rk + 9) * se - 11 * ce - 2);
    const pts = dag.pts;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i]; if (p.el <= 0 && q.el <= 0) continue;
      const a = dome(p.az, Math.max(p.el, 0)), c = dome(q.az, Math.max(q.el, 0)), A = XY(...a), C = XY(...c);
      const lijn = `<line x1="${A[0].toFixed(2)}" y1="${A[1].toFixed(2)}" x2="${C[0].toFixed(2)}" y2="${C[1].toFixed(2)}" stroke="${(p.el + q.el) / 2 >= 12 ? "#d8b45a" : "#d98e4a"}" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>`;
      if (RY(a[0], a[1]) > 0) baanA += lijn; else baanV += lijn; top = Math.min(top, A[1] - 6);
    }
    for (const p of pts) if (p.m % 120 === 0 && p.el > 0) { const q = XY(...dome(p.az, p.el)); uren += `<text x="${q[0].toFixed(2)}" y="${(q[1] - 2).toFixed(2)}" font-size="3" text-anchor="middle" fill="var(--secondary-text-color)">${p.m / 60}</text>`; }
    const kompas = tr("compass").split(",").map((t, i) => [t, i * 90]).map(([t, a]) => { const q = XY(Math.sin(a * RZ_R) * (Rk + 5), Math.cos(a * RZ_R) * (Rk + 5), 0); return `<text x="${q[0].toFixed(2)}" y="${(q[1] + 1.5).toFixed(2)}" font-size="4" font-weight="600" text-anchor="middle" fill="var(--secondary-text-color)">${t}</text>`; }).join("");
    let zonSvg = "";
    if (el > -2) {
      const z = XY(...dome(az, Math.max(el, 0))), hu = XY(0, 0, 9), k = op ? zonKl : "#8fa9b8";
      zonSvg = (op ? `<line x1="${z[0].toFixed(2)}" y1="${z[1].toFixed(2)}" x2="${hu[0].toFixed(2)}" y2="${hu[1].toFixed(2)}" stroke="${k}" stroke-width="0.35" stroke-dasharray="1.2 1.2" opacity="0.8"/>` : "") +
        `<circle cx="${z[0].toFixed(2)}" cy="${z[1].toFixed(2)}" r="3" fill="${k}" stroke="var(--card-background-color,#1c1c1c)" stroke-width="0.6"/>` +
        (op ? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const c = Math.cos(a * RZ_R), s = Math.sin(a * RZ_R); return `<line x1="${(z[0] + c * 4).toFixed(2)}" y1="${(z[1] + s * 4).toFixed(2)}" x2="${(z[0] + c * 5.3).toFixed(2)}" y2="${(z[1] + s * 5.3).toFixed(2)}" stroke="${k}" stroke-width="0.6" stroke-linecap="round"/>`; }).join("") : "");
    }
    const bodem = op ? (fel ? "rgba(216,180,90,0.16)" : "rgba(216,180,90,0.09)") : "rgba(127,127,127,0.07)";
    const bot = (Rk + 9) * se + 2;
    v.innerHTML = `<svg viewBox="-64 ${top.toFixed(1)} 128 ${(bot - top).toFixed(1)}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><clipPath id="rz-clip"><ellipse cx="0" cy="0" rx="${Rk}" ry="${(Rk * se).toFixed(2)}"/></clipPath></defs>
${baanA}<ellipse cx="0" cy="0" rx="${Rk}" ry="${(Rk * se).toFixed(2)}" fill="${bodem}" stroke="rgba(127,127,127,0.3)" stroke-width="0.3"/>
<g clip-path="url(#rz-clip)">${grond}<g fill="#06101e" opacity="${op ? 0.55 : 0}">${schaduw}</g><g fill="#06101e" opacity="${op ? (RZ_WINTER ? 0.28 : 0.55) : 0}">${boomSch}</g>${marks}</g>
${kompas}${bouw}${!op ? `<ellipse cx="0" cy="0" rx="${Rk}" ry="${(Rk * se).toFixed(2)}" fill="#0b1830" opacity="0.25"/>` : ""}${baanV}${uren}${zonSvg}</svg>`;
    const wanneer = (m.ms !== m.vandaag ? rzDatumTekst(m.ms) + " " : "") + (m.nu ? tr("now_l") : rzTijd(m.tm));
    this.shadowRoot.getElementById("kop").textContent = op ? `${wanneer} · ${tr("sun_at", Math.round(az), el.toFixed(0))}` : `${wanneer} · ${tr("sun_below")}`;
  }

  // ---------- 2D map ----------
  _tekenKaart() {
    const inh = this.shadowRoot.getElementById("inhoud"), d = this._d; if (!d || !inh) return;
    if (!inh.querySelector(".vlak")) {
      inh.innerHTML = `<div class="rij lagen" style="margin-top:0;margin-bottom:12px"></div><div class="vlak kaart"><canvas role="img" aria-label="${rzEsc(tr("t_map"))}"></canvas><div class="bron"></div></div><div class="legenda" id="leg"></div><div class="punt" id="punt"></div>`;
      const cv = inh.querySelector("canvas");
      cv.addEventListener("click", (e) => {
        const r = cv.getBoundingClientRect(), v = this._view; if (!v) return;
        const x = v.cx + ((e.clientX - r.left) / r.width * 2 - 1) * v.E, y = v.cy - ((e.clientY - r.top) / r.height * 2 - 1) * v.E;
        if (Z.punt && Math.hypot(Z.punt.x - x, Z.punt.y - y) < v.E * 0.04) Z.punt = null;
        else { const h0 = d.hoogte(x, y); const hp = h0 + (h0 > 1.5 ? 0.3 : 1.2); Z.punt = { x, y, h: h0, hz: rzHorizon(d, x, y, hp), hzG: rzHorizon(d, x, y, hp, 2, false) }; if (Z.doel !== "punt") Z.doelVoorPunt = Z.doel; }
        rzMelden(null);
      });
      inh.querySelector(".lagen").addEventListener("click", (e) => {
        const b = e.composedPath().find((x) => x.dataset && x.dataset.l); if (!b) return;
        const [k, w] = b.dataset.l.split(":");
        if (k === "luchtfoto") Z.luchtfoto = !Z.luchtfoto; else Z[k] = w;
        rzMelden(null);
      });
    }
    const L = inh.querySelector(".lagen");
    const kn = (l, t, aan, ic) => `<button class="k${aan ? " aan" : ""}" aria-pressed="${!!aan}" data-l="${l}">${ic ? `<ha-icon icon="${ic}"></ha-icon>` : ""}${t}</button>`;
    L.innerHTML = kn("laag:schaduw", tr("shadow"), Z.laag === "schaduw", "mdi:weather-sunny") + kn("laag:zonuren", tr("sun_hours"), Z.laag === "zonuren", "mdi:sun-clock") +
      kn("zoom:tuin", tr("garden"), Z.zoom === "tuin") + kn("zoom:buurt", tr("area"), Z.zoom === "buurt") + kn("luchtfoto:", tr("aerial"), Z.luchtfoto, "mdi:image-outline");
    this._render2d();
    this._bediening(inh);
  }
  _luchtfoto(v, px) {
    const d = this._d, E = v.E * 1.03, X = d.rd[0] + v.cx, Y = d.rd[1] + v.cy;   // a little margin for the rotation
    const sz = px <= 512 ? 512 : px <= 1024 ? 1024 : 2048;   // fixed sizes: resizing the window does not refetch
    const url = `https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=Actueel_orthoHR&STYLES=&CRS=EPSG:28992&BBOX=${(X - E).toFixed(2)},${(Y - E).toFixed(2)},${(X + E).toFixed(2)},${(Y + E).toFixed(2)}&WIDTH=${sz}&HEIGHT=${sz}&FORMAT=image/jpeg`;
    if (!SSC_LF.has(url)) {
      const im = new Image(); im.decoding = "async"; im.onload = () => { im._ok = true; rzMelden(null); }; im.onerror = () => { im._fout = true; };
      sscLfBron(url, this._c.cache_days ?? 30).then((src) => { if (src) im.src = src; else im._fout = true; });
      SSC_LF.set(url, im);
      if (SSC_LF.size > 12) { const k0 = SSC_LF.keys().next().value, o = SSC_LF.get(k0); if (o && o.src.startsWith("blob:")) URL.revokeObjectURL(o.src); SSC_LF.delete(k0); }
    }
    return { im: SSC_LF.get(url), E };
  }
  _render2d() {
    const d = this._d, cv = this.shadowRoot.querySelector(".vlak.kaart canvas"); if (!cv || !d) return;
    const w = cv.clientWidth; if (!w) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), px = Math.round(w * dpr);
    if (cv.width !== px) { cv.width = px; cv.height = px; }
    const ctx = cv.getContext("2d"), m = rzMoment(this._hass), dag = rzDag(m.ms, m.lat, m.lon);
    let { az, el } = m;
    if (m.nu && !Z.loc) { const A = (this._hass.states["sun.sun"] || {}).attributes || {}; if (A.azimuth != null) { az = Number(A.azimuth); el = Number(A.elevation); } }
    const tuin = Z.zoom === "tuin";
    const E = tuin ? 22 : Math.min(d.r2d, 70), cx = tuin ? d.tuinMidden[0] * 0.6 : 0, cy = tuin ? d.tuinMidden[1] * 0.6 : 0;
    const v = (this._view = { E, cx, cy }), s = px / (2 * E);
    const SX = (x) => (x - cx + E) * s, SY = (y) => (E - (y - cy)) * s;
    const donker = !!(this._hass.themes && this._hass.themes.darkMode);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, px, px);
    ctx.fillStyle = donker ? "#1d1b1a" : "#ecebe7"; ctx.fillRect(0, 0, px, px);
    // p = flat ring [x,y,..] or a BGT area [outer, ...holes] (even-odd fill keeps the holes open)
    const poly = (p, fill, stroke, lw) => { ctx.beginPath(); for (const r of Array.isArray(p[0]) ? p : [p]) { for (let i = 0; i < r.length; i += 2) { const X = SX(r[i]), Y = SY(r[i + 1]); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.closePath(); } if (fill) { ctx.fillStyle = fill; ctx.fill("evenodd"); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw * dpr; ctx.stroke(); } };
    // background: aerial photo (RD north → true north: rotate by the meridian convergence) or own areas
    let foto = false;
    if (Z.luchtfoto) {
      const { im, E: Ef } = this._luchtfoto(v, px);
      if (im._ok) {
        ctx.save(); ctx.translate(SX(0), SY(0)); ctx.rotate(-d.conv * RZ_R);
        ctx.globalAlpha = donker ? 0.78 : 0.9;
        ctx.drawImage(im, (cx - Ef) * s, -(cy + Ef) * s, 2 * Ef * s, 2 * Ef * s);
        ctx.restore(); ctx.globalAlpha = 1; foto = true;
      }
    }
    if (!foto) {
      for (const p of d.groen) poly(p, donker ? "rgba(90,140,80,0.22)" : "rgba(110,170,95,0.30)");
      for (const p of d.verhard) poly(p, donker ? "rgba(160,150,140,0.10)" : "rgba(150,140,130,0.12)");
      for (const p of d.wegen) poly(p, donker ? "rgba(170,170,170,0.20)" : "rgba(120,120,120,0.22)");
    }
    // shade or sun hours: grid
    const res = tuin ? 0.5 : 1, N = Math.round(2 * E / res);
    const img = ctx.createImageData(N, N), D8 = img.data;
    const sa = Math.sin(az * RZ_R), ca = Math.cos(az * RZ_R);
    if (Z.laag === "schaduw") {
      if (el > 0.3) {
        const t = Math.tan(el * RZ_R), maxd = Math.min(d.rg * 1.4, (d.hmax + 0.5) / t);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const x = cx - E + (i + 0.5) * res, y = cy + E - (j + 0.5) * res, h0 = d.hoogte(x, y);
          const sh = rzSchaduw(d, x, y, h0, sa, ca, t, maxd);
          if (sh) { const o = (j * N + i) * 4; D8[o] = 8; D8[o + 1] = 18; D8[o + 2] = 40; D8[o + 3] = Math.round((foto ? 150 : 120) * (sh === 1 ? 1 : 0.55)); }
        }
      } else { for (let o = 0; o < D8.length; o += 4) { D8[o] = 8; D8[o + 1] = 18; D8[o + 2] = 40; D8[o + 3] = 110; } }
    } else {
      const zu = this._zonuren(m.ms, m.lat, m.lon, v, res, N), max = Math.max(1, zu.max);
      for (let k = 0; k < N * N; k++) {
        const f = zu.u[k] / max, o = k * 4, [r, g, b] = rzRamp(f);
        D8[o] = r; D8[o + 1] = g; D8[o + 2] = b; D8[o + 3] = foto ? 165 : 200;
      }
      this._zuMax = zu.max;
    }
    const tmp = document.createElement("canvas"); tmp.width = N; tmp.height = N; tmp.getContext("2d").putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, px, px);
    // buildings
    for (const b of d.panden) {
      const p = b.slice(2), eigen = b[1] === 1;
      if (foto) poly(p, eigen ? "rgba(112,136,160,0.35)" : null, eigen ? "rgba(220,230,240,0.9)" : "rgba(255,255,255,0.35)", eigen ? 1.4 : 0.7);
      else { const h = Math.min(1, b[0] / 14); poly(p, eigen ? "#7088a0" : `rgb(${Math.round(110 - 30 * h)},${Math.round(104 - 28 * h)},${Math.round(100 - 24 * h)})`, eigen ? "rgba(220,230,240,0.8)" : "rgba(0,0,0,0.3)", eigen ? 1.2 : 0.5); }
    }
    // parcel
    if (d.perceel.length) { ctx.setLineDash([4 * dpr, 3 * dpr]); poly(d.perceel, null, "#d8b45a", 1.4); ctx.setLineDash([]); }
    // trees (outline only)
    for (const [x, y, h, r] of d.bomen) { if (Math.abs(x - cx) > E + r || Math.abs(y - cy) > E + r) continue; ctx.beginPath(); ctx.arc(SX(x), SY(y), r * s, 0, 2 * Math.PI); ctx.strokeStyle = "rgba(140,200,120,0.7)"; ctx.lineWidth = 1 * dpr; ctx.stroke(); }
    // facades in colour (sun = ochre, shade = blue)
    const zonKl = el >= 12 ? "#d8b45a" : "#d98e4a";
    for (const [g, aan] of [["voor", rzZonOp(d, "voor", az, el)], ["achter", rzZonOp(d, "achter", az, el)]]) {
      for (const r of d[g].randen) { ctx.beginPath(); ctx.moveTo(SX(r[0]), SY(r[1])); ctx.lineTo(SX(r[2]), SY(r[3])); ctx.strokeStyle = aan ? zonKl : "#5b8def"; ctx.lineWidth = 3.2 * dpr; ctx.lineCap = "round"; ctx.stroke(); }
      const q = d[g].m, a = d[g].az * RZ_R, lx = q[0] + Math.sin(a) * 1.6 + Math.cos(a) * 3.2, ly = q[1] + Math.cos(a) * 1.6 - Math.sin(a) * 3.2;
      ctx.font = `${11 * dpr}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = aan ? zonKl : "#7aa6f0";
      if (tuin) ctx.fillText(g === "voor" ? tr("front") : tr("rear"), SX(lx), SY(ly));
    }
    // sunrise/sunset: lines from the house
    const hc = d.achter.m.map((c, i) => (c + d.voor.m[i]) / 2);
    const straal = (azi, kleur, dash, lw, tekst) => {
      const L = E * 1.6, x2 = hc[0] + Math.sin(azi * RZ_R) * L, y2 = hc[1] + Math.cos(azi * RZ_R) * L;
      ctx.beginPath(); ctx.moveTo(SX(hc[0]), SY(hc[1])); ctx.lineTo(SX(x2), SY(y2)); ctx.setLineDash(dash.map((q) => q * dpr)); ctx.strokeStyle = kleur; ctx.lineWidth = lw * dpr; ctx.stroke(); ctx.setLineDash([]);
      if (tekst) { // label on the edge
        const t = Math.min(...[(cx + E * 0.93 - hc[0]) / Math.sin(azi * RZ_R), (cx - E * 0.93 - hc[0]) / Math.sin(azi * RZ_R), (cy + E * 0.93 - hc[1]) / Math.cos(azi * RZ_R), (cy - E * 0.93 - hc[1]) / Math.cos(azi * RZ_R)].filter((q) => q > 0));
        const lx = hc[0] + Math.sin(azi * RZ_R) * t, ly = hc[1] + Math.cos(azi * RZ_R) * t;
        ctx.font = `600 ${11 * dpr}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const bw = ctx.measureText(tekst).width + 10 * dpr;
        const px_ = Math.max(bw / 2 + 2, Math.min(px - bw / 2 - 2, SX(lx))), py_ = Math.max(11 * dpr, Math.min(px - 11 * dpr, SY(ly)));
        ctx.fillStyle = "rgba(20,18,18,0.72)"; ctx.fillRect(px_ - bw / 2, py_ - 9 * dpr, bw, 18 * dpr);
        ctx.fillStyle = kleur; ctx.fillText(tekst, px_, py_);
      }
    };
    const jr = new Date(m.ms).getFullYear();
    for (const [mo, da] of [[5, 21], [11, 21]]) { const dd = rzDag(new Date(jr, mo, da).getTime(), m.lat, m.lon); if (dd.opAz != null) { straal(dd.opAz, "rgba(217,142,74,0.55)", [2, 3], 1); straal(dd.onderAz, "rgba(217,142,74,0.55)", [2, 3], 1); } }
    if (dag.opAz != null) { straal(dag.opAz, "#d98e4a", [6, 4], 1.8, "↑ " + rzTijd(dag.op)); straal(dag.onderAz, "#d98e4a", [6, 4], 1.8, "↓ " + rzTijd(dag.onder)); }
    // sun direction: arrow from the edge to the house + sun on the edge
    if (el > -2) {
      const t = E * 0.86, zx = cx + Math.sin(az * RZ_R) * t, zy = cy + Math.cos(az * RZ_R) * t, k = el > 0 ? zonKl : "#8fa9b8";
      ctx.beginPath(); ctx.arc(SX(zx), SY(zy), 9 * dpr, 0, 2 * Math.PI); ctx.fillStyle = k; ctx.fill(); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = donker ? "#1c1918" : "#fff"; ctx.stroke();
      if (el > 0) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(SX(zx) + Math.cos(a) * 12 * dpr, SY(zy) + Math.sin(a) * 12 * dpr); ctx.lineTo(SX(zx) + Math.cos(a) * 16 * dpr, SY(zy) + Math.sin(a) * 16 * dpr); ctx.strokeStyle = k; ctx.lineWidth = 2 * dpr; ctx.stroke(); }
    }
    // terrace + chosen point
    const stip = (x, y, k, tekst) => { ctx.beginPath(); ctx.arc(SX(x), SY(y), 6 * dpr, 0, 2 * Math.PI); ctx.fillStyle = k; ctx.fill(); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = "#fff"; ctx.stroke(); if (tekst && tuin) { ctx.font = `600 ${11 * dpr}px sans-serif`; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 3 * dpr; ctx.strokeText(tekst, SX(x) + 8 * dpr, SY(y) + 8 * dpr); ctx.fillText(tekst, SX(x) + 8 * dpr, SY(y) + 8 * dpr); ctx.textBaseline = "middle"; } };
    stip(d.terras[0], d.terras[1], rzZonOp(d, "terras", az, el) ? zonKl : "#5b8def", tr("terrace"));
    if (Z.punt) stip(Z.punt.x, Z.punt.y, "#e46f5f", tr("chosen"));
    // north arrow + scale
    ctx.font = `700 ${12 * dpr}px sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 3 * dpr;
    ctx.strokeText("N ↑", 22 * dpr, 18 * dpr); ctx.fillText("N ↑", 22 * dpr, 18 * dpr);
    const sm = tuin ? 5 : 20; ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fillRect(px - (14 * dpr + sm * s), px - 14 * dpr, sm * s, 3 * dpr);
    ctx.font = `${11 * dpr}px sans-serif`; ctx.strokeText(sm + " m", px - (14 * dpr + sm * s / 2), px - 24 * dpr); ctx.fillText(sm + " m", px - (14 * dpr + sm * s / 2), px - 24 * dpr);
    // header, legend, point
    const wanneer = (m.ms !== m.vandaag ? rzDatumTekst(m.ms) + " " : "") + (m.nu ? tr("now_l") : rzTijd(m.tm));
    const kop = this.shadowRoot.getElementById("kop");
    if (Z.laag === "zonuren") kop.textContent = `${m.ms !== m.vandaag ? rzDatumTekst(m.ms) : tr("today")} · ${tr("sun_hours_per_spot")}`;
    else kop.textContent = el > 0 ? `${wanneer} · ${tr("sun_at", Math.round(az), el.toFixed(0))}` : `${wanneer} · ${tr("sun_below")}`;
    const br = this.shadowRoot.querySelector(".vlak.kaart .bron"), bt = sscBron(foto, true);
    if (br && br._t !== bt) { br.innerHTML = bt; br._t = bt; }
    const leg = this.shadowRoot.getElementById("leg");
    leg.classList.toggle("donker", donker);
    if (Z.laag === "zonuren") {
      const mx = this._zuMax || 0, st = [0, 0.25, 0.5, 0.75, 1];
      leg.innerHTML = `<span>${tr("leg_sun_hours")}</span>` + st.map((f) => { const [r, g, b] = rzRamp(f); return `<span><i style="background:rgb(${r},${g},${b})"></i>${rzDuur(f * mx * 60).replace(" 0 min", "")}</span>`; }).join("");
    } else leg.innerHTML = `<span><i class="schaduw" style="background:rgba(8,18,40,0.6)"></i>${tr("leg_shadow")}</span>${RZ_WINTER ? `<span><i class="schaduw kaal" style="background:rgba(8,18,40,0.3)"></i>${tr("leg_bare")}</span>` : ""}<span><i style="background:${zonKl}"></i>${tr("leg_facade_sun")}</span><span><i style="background:#5b8def"></i>${tr("leg_in_shade")}</span><span><i style="background:transparent;border:1.5px dashed #d8b45a"></i>${tr("leg_parcel")}</span><span><i style="background:transparent;border:1.5px solid rgba(140,200,120,0.9);border-radius:50%"></i>${tr("leg_crown")}</span>`;
    const pe = this.shadowRoot.getElementById("punt");
    if (Z.punt) {
      const pr = rzPeriodes(d, dag, "punt");
      const nuZon = rzZonOp(d, "punt", az, el);
      pe.innerHTML = `<b>${tr("chosen_c")}</b>${Z.punt.h > 1.5 ? ` (${tr("roof")}, ${sscNum(Z.punt.h)} m)` : ""}: ${nuZon ? tr("now_sun") : tr("now_shade")} · ${m.ms === m.vandaag ? tr("today") : rzDatumTekst(m.ms)} ${rzDuur(pr.tot)} ${tr("sun")}<span class="sub">${rzPerTekst(pr.per)} · ${tr("tap_clear")}</span>`;
    } else pe.innerHTML = "";
  }
  // sun hours per grid cell on day ms (10 min step), cached per day/zoom
  _zonuren(ms, lat, lon, v, res, N) {
    const k = [ms, v.E, v.cx, v.cy, res].join("|");
    if (this._zuCache && this._zuCache.k === k) return this._zuCache;
    const d = this._d, u = new Float32Array(N * N), stappen = [], w = rzWinter(ms + 12 * 3600000);
    for (let m = 0; m < 1440; m += 10) { const p = rzZon(ms + m * 60000, lat, lon); if (p.el > 0.5) stappen.push(p); }
    const H0 = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H0[j * N + i] = d.hoogte(v.cx - v.E + (i + 0.5) * res, v.cy + v.E - (j + 0.5) * res);
    for (const p of stappen) {
      const sa = Math.sin(p.az * RZ_R), ca = Math.cos(p.az * RZ_R), t = Math.tan(p.el * RZ_R), maxd = Math.min(d.rg * 1.4, (d.hmax + 0.5) / t);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x = v.cx - v.E + (i + 0.5) * res, y = v.cy + v.E - (j + 0.5) * res;
        u[j * N + i] += (1 - rzSchaduw(d, x, y, H0[j * N + i], sa, ca, t, maxd, w)) / 6;
      }
    }
    let max = 0; for (const x of u) if (x > max) max = x;
    return (this._zuCache = { k, u, max });
  }

  // ---------- day chart ----------
  _tekenDag() {
    const inh = this.shadowRoot.getElementById("inhoud"), d = this._d, m = rzMoment(this._hass), dag = rzDag(m.ms, m.lat, m.lon);
    const W = this._breedte(), x0 = 92, x1 = W - 10, t0 = 240, t1 = 1320;   // 04:00–22:00
    const X = (mm) => x0 + (mm - t0) / (t1 - t0) * (x1 - x0);
    const yT = 10, yB = 150, eMax = 65, Y = (e) => yB - Math.max(-6, Math.min(eMax, e)) / eMax * (yB - yT);
    const doelen = [["terras", tr("Terrace")], ["tuin", tr("Garden50")], ["voor", tr("Front")], ["achter", tr("Rear")]];
    if (Z.punt) doelen.push(["punt", tr("chosen_c")]);
    const pts = dag.pts.filter((p) => p.m >= t0 && p.m <= t1);
    const bh = 14, yI = yB + 14 + doelen.length * (bh + 6) + 4, hI = 44, Htot = yI + hI + 26;
    let svg = "";
    // grid lines and hours
    for (let u = 4; u <= 22; u += 2) svg += `<line x1="${X(u * 60)}" y1="${yT}" x2="${X(u * 60)}" y2="${Htot - 22}" stroke="var(--divider-color)" stroke-width="1"/><text x="${X(u * 60)}" y="${Htot - 6}" font-size="11" text-anchor="middle" fill="var(--secondary-text-color)">${String(u).padStart(2, "0")}</text>`;
    for (const e of [0, 20, 40, 60]) svg += `<line x1="${x0}" y1="${Y(e)}" x2="${x1}" y2="${Y(e)}" stroke="var(--divider-color)" stroke-width="${e ? 0.6 : 1.2}"/><text x="${x0 - 6}" y="${Y(e) + 4}" font-size="11" text-anchor="end" fill="var(--secondary-text-color)">${e}°</text>`;
    // obstacles (terrace horizon in the sun direction) as a grey area
    const licht = pts.filter((p) => p.el > -1);
    if (licht.length > 1) {
      const hzPad = licht.map((p, i) => `${i ? "L" : "M"}${X(p.m).toFixed(1)},${Y(rzHzBij(d.hz.terras, p.az)).toFixed(1)}`).join("");
      svg += `<path d="${hzPad}L${X(licht[licht.length - 1].m)},${Y(0)}L${X(licht[0].m)},${Y(0)}Z" fill="rgba(127,127,127,0.22)"/>`;
    }
    // sun elevation
    const zp = licht.map((p, i) => `${i ? "L" : "M"}${X(p.m).toFixed(1)},${Y(p.el).toFixed(1)}`).join("");
    svg += `<path d="${zp}" fill="none" stroke="#d8b45a" stroke-width="2.2"/>`;
    svg += `<text x="${x0 + 4}" y="${yT + 10}" font-size="11" fill="var(--secondary-text-color)">${W < 520 ? tr("obst_short") : tr("obst_long")}</text>`;
    // bars per target
    let y = yB + 14;
    for (const [k, naam] of doelen) {
      svg += `<text x="${x0 - 6}" y="${y + 11}" font-size="11" text-anchor="end" fill="var(--primary-text-color)">${naam}</text><rect x="${x0}" y="${y}" width="${x1 - x0}" height="${bh}" rx="3" fill="rgba(91,141,239,0.18)"/>`;
      if (k === "tuin") {
        for (const p of pts) { const f = rzTuinPct(d, p.az, p.el) / 100; if (f > 0) svg += `<rect x="${X(p.m).toFixed(1)}" y="${y}" width="${(X(5) - X(0) + 1.2).toFixed(1)}" height="${bh}" fill="#d8b45a" fill-opacity="${(0.15 + 0.85 * f).toFixed(2)}" shape-rendering="crispEdges"/>`; }
      } else {
        for (const [a, b] of rzPeriodes(d, dag, k).per) svg += `<rect x="${X(Math.max(a, t0)).toFixed(1)}" y="${y}" width="${(X(Math.min(b, t1)) - X(Math.max(a, t0))).toFixed(1)}" height="${bh}" rx="3" fill="${k === "punt" ? "#e46f5f" : "#d8b45a"}"/>`;
      }
      y += bh + 6;
    }
    // facade irradiance (clear sky), small at the bottom
    const irr = (g, p) => { const z = rzZonOp(d, g, p.az, p.el); if (!z) return 0; return z * rzDNI(p.el) * Math.cos(p.el * RZ_R) * Math.cos((p.az - d[g].az) * RZ_R); };
    let maxI = 1, kwh = { voor: 0, achter: 0 };
    for (const p of dag.pts) for (const g of ["voor", "achter"]) { const v = irr(g, p); maxI = Math.max(maxI, v); kwh[g] += v * 5 / 60 / 1000; }
    for (const [g, kl] of [["voor", "#e0a050"], ["achter", "#c07fd0"]]) svg += `<path d="${pts.map((p, i) => `${i ? "L" : "M"}${X(p.m).toFixed(1)},${(yI + hI - irr(g, p) / 900 * hI).toFixed(1)}`).join("")}" fill="none" stroke="${kl}" stroke-width="1.6"/>`;
    svg += `<text x="${x0 - 6}" y="${yI + 12}" font-size="11" text-anchor="end" fill="var(--primary-text-color)">${tr("irradiance")}</text><text x="${x0 - 6}" y="${yI + 26}" font-size="10" text-anchor="end" fill="var(--secondary-text-color)">${tr("clear_sky")}</text>`;
    svg += `<line x1="${x0}" y1="${yI + hI}" x2="${x1}" y2="${yI + hI}" stroke="var(--divider-color)"/>`;
    // markers: now and chosen time
    const nuM = Math.round((Date.now() - m.vandaag) / 60000);
    if (m.ms === m.vandaag && nuM >= t0 && nuM <= t1) svg += `<line x1="${X(nuM)}" y1="${yT}" x2="${X(nuM)}" y2="${Htot - 22}" stroke="var(--primary-text-color)" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>`;
    if (!m.nu && m.tm >= t0 && m.tm <= t1) svg += `<line x1="${X(m.tm)}" y1="${yT}" x2="${X(m.tm)}" y2="${Htot - 22}" stroke="#e46f5f" stroke-width="1.5"/>`;
    const p = rzZon(m.ms + m.tm * 60000, m.lat, m.lon);
    if (m.tm >= t0 && m.tm <= t1 && p.el > -6) svg += `<circle cx="${X(m.tm)}" cy="${Y(p.el)}" r="5" fill="#d8b45a" stroke="var(--card-background-color,#1c1c1c)" stroke-width="1.5"/>`;
    const per = Object.fromEntries(doelen.map(([k]) => [k, k === "tuin" ? null : rzPeriodes(d, dag, k)]));
    const regels = doelen.filter(([k]) => k !== "tuin").map(([k, n]) => `<span><b>${n}</b> ${rzDuur(per[k].tot)} <span class="sub">${rzPerTekst(per[k].per)}</span></span>`).join("<br>");
    inh.innerHTML = `<div class="tabel"><svg viewBox="0 0 ${W} ${Htot}" style="width:100%;height:auto;display:block;cursor:pointer" preserveAspectRatio="xMidYMid meet">${svg}</svg></div>
      <div class="legenda"><span><i style="background:#d8b45a"></i>${tr("sun")}</span><span><i style="background:rgba(91,141,239,0.35)"></i>${tr("l_shade")}</span><span><i style="background:#e0a050"></i>${tr("front")}</span><span><i style="background:#c07fd0"></i>${tr("rear")}</span><span>${rzDuur(dag.onder - dag.op)} ${tr("daylight")} · ↑ ${dag.op != null ? rzTijd(dag.op) : "–"} ↓ ${dag.onder != null ? rzTijd(dag.onder) : "–"} · ${tr("facades_kwh", sscNum(kwh.voor), sscNum(kwh.achter))}</span></div>
      <div class="uitleg">${regels}</div>`;
    inh.querySelector("svg").addEventListener("click", (e) => {
      const r = e.currentTarget.getBoundingClientRect(), mm = t0 + ((e.clientX - r.left) / r.width * W - x0) / (x1 - x0) * (t1 - t0);
      if (mm < t0 || mm > t1) return; Z.tijd = Math.round(mm / 5) * 5; if (Z.datum == null) Z.datum = m.ms; Z.speelt = false; rzMelden(null);
    });
    this.shadowRoot.getElementById("kop").textContent = (m.ms === m.vandaag ? tr("today") : rzDatumTekst(m.ms)) + " · " + tr("tap_time");
  }

  // ---------- sun calendar ----------
  _tekenJaar() {
    const inh = this.shadowRoot.getElementById("inhoud"), d = this._d, m = rzMoment(this._hass);
    const doelen = [["terras", tr("Terrace")], ["tuin", tr("Garden")], ["voor", tr("Front")], ["achter", tr("Rear")]];
    if (Z.punt) doelen.push(["punt", tr("chosen_c")]);
    if (Z.doel === "punt" && !Z.punt) Z.doel = "terras";
    const doel = Z.doel, jr = new Date(m.ms).getFullYear();
    const W = this._breedte(), x0 = 36, x1 = W - 74, t0 = 240, t1 = 1320, stap = 15, rh = 17, yT = 6;
    const X = (mm) => x0 + (mm - t0) / (t1 - t0) * (x1 - x0), cw = X(stap) - X(0);
    let svg = "", tot = [];
    for (let mo = 0; mo < 12; mo++) {
      const ms = new Date(jr, mo, 21).getTime(), y = yT + mo * (rh + 3); let som = 0;
      const dag = rzDag(ms, m.lat, m.lon);
      svg += `<text x="${x0 - 6}" y="${y + 12}" font-size="11" text-anchor="end" fill="${new Date(m.ms).getMonth() === mo ? "var(--primary-text-color)" : "var(--secondary-text-color)"}">${rzEsc(rzMaand(mo, "short").replace(".", ""))}</text>`;
      svg += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${rh}" rx="3" fill="rgba(127,127,127,0.08)" data-mo="${mo}"/>`;
      for (let mm = t0; mm < t1; mm += stap) {
        const p = rzZon(ms + (mm + stap / 2) * 60000, m.lat, m.lon);
        if (p.el <= 0) continue;
        let f;
        const w = mo >= 9 || mo <= 3;
        if (doel === "tuin") f = rzTuinPct(d, p.az, p.el, w) / 100; else f = rzZonOp(d, doel, p.az, p.el, w);
        som += f * stap;
        svg += `<rect x="${X(mm).toFixed(1)}" y="${y}" width="${(cw + 0.4).toFixed(1)}" height="${rh}" fill="${f > 0 ? "#d8b45a" : "rgba(91,141,239,0.30)"}" ${f > 0 ? `fill-opacity="${(0.2 + 0.8 * f).toFixed(2)}"` : ""} data-mo="${mo}"/>`;
      }
      tot.push(som);
      svg += `<text x="${x1 + 8}" y="${y + 12}" font-size="11" fill="var(--primary-text-color)">${rzDuur(som)}</text>`;
    }
    const yE = yT + 12 * (rh + 3);
    for (let u = 4; u <= 22; u += 2) svg += `<line x1="${X(u * 60)}" y1="${yT}" x2="${X(u * 60)}" y2="${yE}" stroke="var(--card-background-color,#1c1c1c)" stroke-width="1" opacity="0.6"/><text x="${X(u * 60)}" y="${yE + 14}" font-size="11" text-anchor="middle" fill="var(--secondary-text-color)">${String(u).padStart(2, "0")}</text>`;
    const H = yE + 22;
    const knoppen = doelen.map(([k, n]) => `<button class="k${k === doel ? " aan" : ""}" aria-pressed="${k === doel}" data-doel="${k}">${n}</button>`).join("");
    const beste = tot.indexOf(Math.max(...tot)), slechtste = tot.indexOf(Math.min(...tot));
    inh.innerHTML = `<div class="rij" style="margin-top:0;margin-bottom:12px">${knoppen}</div><div class="tabel"><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;cursor:pointer">${svg}</svg></div>
      <div class="legenda"><span><i style="background:#d8b45a"></i>${tr("leg_year_sun")}${doel === "tuin" ? tr("leg_year_garden") : ""}</span><span><i style="background:rgba(91,141,239,0.4)"></i>${tr("leg_year_shade")}</span><span>${tr("right")} ${doel === "tuin" ? tr("right_garden") : tr("right_hours")} ${tr("on_21")}</span></div>
      <div class="uitleg">${tr("year_text", rzMaand(beste), rzDuur(tot[beste]), rzMaand(slechtste), rzDuur(tot[slechtste]))}</div>`;
    inh.querySelector(".rij").addEventListener("click", (e) => { const b = e.composedPath().find((x) => x.dataset && x.dataset.doel); if (b) { Z.doel = b.dataset.doel; this._tekenJaar(); } });
    inh.querySelector("svg").addEventListener("click", (e) => { const r = e.composedPath().find((x) => x.dataset && x.dataset.mo != null); if (r) { Z.datum = new Date(jr, +r.dataset.mo, 21).getTime(); if (Z.tijd == null) Z.tijd = 12 * 60; rzMelden(null); } });
    this.shadowRoot.getElementById("kop").textContent = `${jr} · ${tr("per_quarter")}`;
  }

  // ---------- Now & later ----------
  // One time bar per place (05–22 h) for today or tomorrow: sun, shade, or sun through bare trees, dimmed by the
  // cloud cover (measured earlier today, forecast later). Below it the irradiance: measured (optional sensor) against
  // the computed clear-sky value (Haurwitz), the forecast with clouds (Kasten-Czeplak) and the solar panels (optional,
  // scaled to the measurement). Places come from the card configuration (`places`), no coordinates are built in.
  _nsStop() {
    if (this._nsFc) { const u = this._nsFc; this._nsFc = null; u.then((f) => f && f()).catch(() => {}); }
    if (this._nsTimer) { clearInterval(this._nsTimer); this._nsTimer = null; }
  }
  _nsBron() {
    const c = this._c, h = this._hass, st = h.states;
    const weer = c.weather_entity !== undefined ? c.weather_entity : Object.keys(st).find((e) => e.startsWith("weather.")) || null;
    return { straling: c.irradiance_entity || null, pv: c.solar_power_entity || null, wolk: c.cloud_cover_entity || null, weer };
  }
  _nsStart() {
    const h = this._hass, b = this._nsBron();
    if (!this._nsFc && h.connection && b.weer && h.states[b.weer]) {
      this._nsFc = h.connection.subscribeMessage((ev) => { this._nsVerw = ev.forecast || []; if (this._c.weergave === "nustraks") this._teken(); },
        { type: "weather/subscribe_forecast", forecast_type: "hourly", entity_id: b.weer }).catch(() => { this._nsFc = null; return null; });
    }
    if (!this._nsTimer) { this._nsHaal(); this._nsTimer = setInterval(() => { if (!document.hidden) this._nsHaal(); }, 300000); }
  }
  async _nsHaal() {
    const h = this._hass, b = this._nsBron(), nu = Date.now(), van = rzMiddernacht(nu);
    const ids = [b.straling, b.pv, b.wolk].filter((e) => e && h.states[e]);
    if (!ids.length) return;
    try {
      const r = await h.callWS({ type: "history/history_during_period", start_time: new Date(van).toISOString(), end_time: new Date(nu).toISOString(),
        entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      const reeks = (e) => (e ? r[e] || [] : []).map((x) => [1000 * (x.lu ?? x.lc ?? (Date.parse(x.last_updated || x.last_changed) / 1000)), parseFloat(x.s ?? x.state)]).filter((p) => isFinite(p[0]) && isFinite(p[1]));
      this._nsHist = { dag: van, straling: reeks(b.straling), pv: reeks(b.pv), wolk: reeks(b.wolk) };
      if (this._c.weergave === "nustraks") this._teken();
    } catch (e) { this._nsHist = null; }
  }
  // places from the configuration; without `places`: terrace, garden, rear facade and front facade (all automatic)
  _nsPlekken() {
    const d = this._d;
    if (d._nsPl && d._nsPlK === this._nsPlK) return d._nsPl;
    const lijst = Array.isArray(this._c.places) && this._c.places.length ? this._c.places
      : [{ type: "terrace" }, { type: "garden" }, { type: "rear" }, { type: "front" }];
    const naamStd = { terrace: tr("Terrace"), garden: tr("Garden"), rear: tr("Rear"), front: tr("Front"), point: tr("chosen_c") };
    const uit = [];
    lijst.forEach((q, i) => {
      const type = q.type || (q.x != null && q.y != null ? "point" : "terrace"), naam = q.name || naamStd[type] || type;
      const p = { id: "p" + i, naam, type };
      if (type === "garden") { if (!d.tuin.length) return; uit.push(p); return; }
      if (type === "front" || type === "rear") {
        const g = type === "front" ? d.voor : d.achter, h = q.height ?? 1.5, uitM = 0.6;
        const sx = Math.sin(g.az * RZ_R), sy = Math.cos(g.az * RZ_R), pts = [];
        // window points spread along the facade edges, 0.6 m in front of the wall
        const randen = (g.randen || []).map(([ax, ay, cx, cy]) => [ax, ay, cx, cy, Math.hypot(cx - ax, cy - ay)]).filter((r) => r[4] > 1);
        const L = randen.reduce((a, r) => a + r[4], 0);
        if (L > 0) { const n = Math.min(7, Math.max(3, Math.round(L / 2))); let acc = 0, k = 0;
          for (const [ax, ay, cx, cy, l] of randen) { while (k < n && (k + 0.5) * L / n <= acc + l) { const t = ((k + 0.5) * L / n - acc) / l; pts.push([ax + (cx - ax) * t + sx * uitM, ay + (cy - ay) * t + sy * uitM]); k++; } acc += l; } }
        if (!pts.length) pts.push([g.m[0] + sx * uitM, g.m[1] + sy * uitM]);
        Object.assign(p, { soort: "raam", az: q.azimuth ?? g.az, h, raam_boven: q.window_top ?? 2.2, punten: pts });
      } else {
        // terrace (automatic point) or point/area at x, y metres east/north of the card location
        const [x0, y0] = type === "terrace" && q.x == null ? d.terras : [Number(q.x) || 0, Number(q.y) || 0];
        const s = Math.max(0, Math.min(20, Number(q.size) || (type === "terrace" ? 2 : 0))), pts = [];
        if (s > 0) { const n = s >= 4 ? 4 : 3; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) pts.push([x0 - s / 2 + (a + 0.5) * s / n, y0 - s / 2 + (b + 0.5) * s / n]); }
        else pts.push([x0, y0]);
        Object.assign(p, { soort: q.azimuth != null ? "raam" : "vlak", az: q.azimuth, h: q.height ?? 1.2, raam_boven: q.window_top ?? 2.2, punten: pts });
      }
      p.hz = p.punten.map(([x, y]) => rzHorizon(d, x, y, p.h, 2, true)); p.hzG = p.punten.map(([x, y]) => rzHorizon(d, x, y, p.h, 2, false));
      uit.push(p);
    });
    d._nsPlK = this._nsPlK; return (d._nsPl = uit);
  }
  // share of the place in the sun (0..1); in winter a spot behind bare trees counts half
  static nsDeel(d, p, az, el, w) {
    if (el <= 0.3) return 0;
    if (p.type === "garden") return rzTuinPct(d, az, el, w) / 100;
    if (p.soort === "raam" && rzHv(az, p.az) >= 88) return 0;
    let s = 0;
    for (let i = 0; i < p.hz.length; i++) { if (el > rzHzBij(p.hz[i], az)) s += 1; else if (w && el > rzHzBij(p.hzG[i], az)) s += 0.5; }
    return s / Math.max(1, p.hz.length);
  }
  _tekenNuStraks() {
    const inh = this.shadowRoot.getElementById("inhoud"), d = this._d;
    this._nsStart();
    const { lat, lon } = rzMoment(this._hass), nuMs = Date.now(), vandaag = rzMiddernacht(nuMs);
    const morgen = rzMiddernacht(vandaag + 36 * 3600000);
    if (this._nsDag == null) this._nsDag = 0;
    const ms = this._nsDag ? morgen : vandaag, isVandaag = !this._nsDag;
    const nuM = Math.round((nuMs - vandaag) / 60000), t0 = 240, t1 = 1320, st = 5, N = (t1 - t0) / st;
    const pct = (m) => ((m - t0) / (t1 - t0) * 100).toFixed(3);
    const w = rzWinter(ms + 12 * 3600000);
    const pl = this._nsPlekken();
    const fmtU = (min) => sscNum(Math.round(min / 6) / 10) + " h";
    // cloud cover per slot: measured (earlier today) or forecast (weather entity), otherwise the latest measurement
    const hist = this._nsHist && this._nsHist.dag === vandaag ? this._nsHist : null;
    const laatste = (r, t) => { let v = null; if (r) for (const [ts, x] of r) { if (ts <= t) v = x; else break; } return v; };
    const verw = (this._nsVerw || []).map((f) => [Date.parse(f.datetime), f.cloud_coverage]).filter((f) => isFinite(f[0]) && f[1] != null);
    const wolkVerw = (t) => { for (const [ts, v] of verw) if (t >= ts && t < ts + 3600000) return v; return null; };
    const wolkNu = hist && hist.wolk.length ? hist.wolk[hist.wolk.length - 1][1] : (verw.length ? wolkVerw(nuMs) : null);
    const wolk = (t) => (isVandaag && t <= nuMs && hist && hist.wolk.length ? laatste(hist.wolk, t) : (wolkVerw(t) ?? (isVandaag ? wolkNu : null)));
    const slots = [];
    for (let i = 0; i < N; i++) { const m = t0 + i * st + st / 2, t = ms + m * 60000, p = rzZon(t, lat, lon); slots.push({ m, t, az: p.az, el: p.el, cc: wolk(t) }); }
    const gekozen = Z.datum != null && Z.tijd != null && rzMiddernacht(Z.datum) === ms ? Z.tijd : null;
    const kleurZon = "var(--amber-color, #d8b45a)", kleurSchaduw = "color-mix(in srgb, var(--blue-color, #6ca6e8) 34%, transparent)";
    let rijen = "";
    const uitTekst = [];
    for (const p of pl) {
      let rects = "", tikken = "", zonMin = 0, verwMin = 0, heeftCc = false;
      const per = []; let start = null;
      for (const s of slots) {
        const x = pct(s.m - st / 2), wd = (st / (t1 - t0) * 100 + 0.02).toFixed(3);
        if (s.el <= 0.3) { if (start != null) { per.push([start, s.m - st / 2]); start = null; } continue; }
        const f = SunShadowCard.nsDeel(d, p, s.az, s.el, w);
        if (f <= 0) rects += `<rect x="${x}" y="0" width="${wd}" height="10" fill="${kleurSchaduw}"/>`;
        else {
          let a = f >= 0.5 ? 1 : 0.45;
          if (s.cc != null) a *= 1 - 0.55 * Math.min(100, s.cc) / 100;
          rects += `<rect x="${x}" y="0" width="${wd}" height="10" fill="${kleurZon}" fill-opacity="${Math.max(0.22, a).toFixed(2)}"/>`;
        }
        if (s.cc != null && s.cc >= 60) tikken += `<rect x="${x}" y="0" width="${wd}" height="1.6" fill="var(--secondary-text-color)" fill-opacity="0.7"/>`;
        if (f >= 0.5) { zonMin += st; if (s.cc != null) { heeftCc = true; verwMin += st * (1 - s.cc / 100); } if (start == null) start = s.m - st / 2; }
        else if (start != null) { per.push([start, s.m - st / 2]); start = null; }
      }
      if (start != null) per.push([start, t1]);
      let tekst;
      if (!per.length) tekst = tr(isVandaag ? "ns_none_today" : "ns_none_tomorrow");
      else if (!isVandaag) tekst = tr("ns_tomorrow") + " " + per.slice(0, 3).map(([a, b]) => rzTijd(a) + "–" + rzTijd(b)).join(", ") + (per.length > 3 ? " …" : "");
      else {
        const nu = per.find(([a, b]) => nuM >= a && nuM < b), straks = per.find(([a]) => a > nuM);
        if (nu) tekst = tr("ns_now_until", rzTijd(nu[1])) + (straks ? " · " + tr("ns_again", rzTijd(straks[0])) : "");
        else if (straks) tekst = tr("ns_sun_at", rzTijd(straks[0]), rzTijd(straks[1])) + (straks[0] - nuM <= 180 ? " " + tr("ns_in", rzDuur(straks[0] - nuM)) : "");
        else tekst = tr("ns_no_more");
      }
      const uren = fmtU(zonMin) + (heeftCc && zonMin ? ` <span title="${rzEsc(tr("ns_with_clouds"))}">· ≈ ${fmtU(verwMin)}</span>` : "");
      const nuLijn = isVandaag && nuM >= t0 && nuM <= t1 ? `<div class="ns-nu" style="left:${pct(nuM)}%"></div>` : "";
      const kies = gekozen != null && gekozen >= t0 && gekozen <= t1 ? `<div class="ns-kies" style="left:${pct(gekozen)}%"></div>` : "";
      rijen += `<div class="ns-rij"><div class="ns-naam"><b>${rzEsc(p.naam)}</b><span class="sub">${uren}</span></div>
        <div class="ns-balkvak"><div class="ns-tekst sub">${tekst}</div><div class="ns-balk" data-balk="1"><svg viewBox="0 0 100 10" preserveAspectRatio="none">${rects}${tikken}</svg>${nuLijn}${kies}</div></div></div>`;
      if (gekozen != null) {
        const s = rzZon(ms + gekozen * 60000, lat, lon), f = SunShadowCard.nsDeel(d, p, s.az, s.el, w);
        let t = `${rzEsc(p.naam)} ${Math.round(f * 100)}%`;
        if (p.soort === "raam" && f > 0 && s.el > 0.5) { const dp = (p.raam_boven || 2.2) / Math.tan(s.el * RZ_R) * Math.cos((s.az - p.az) * RZ_R); t += ` (${tr("ns_patch", sscNum(Math.min(dp, 20)))})`; }
        uitTekst.push(t);
      }
    }
    if (!pl.length) rijen = `<div class="tc-msg" role="status"><ha-icon icon="mdi:information-outline"></ha-icon><span>${rzEsc(tr("ns_no_places"))}</span></div>`;
    const as = []; for (let u = 4; u <= 22; u += 2) as.push(`<span style="left:${pct(u * 60)}%">${String(u).padStart(2, "0")}</span>`);
    // ---------- irradiance chart ----------
    const helder = (el) => el <= 0 ? 0 : 1098 * Math.sin(el * RZ_R) * Math.exp(-0.057 / Math.sin(el * RZ_R));   // Haurwitz, W/m²
    const metWolk = (g, cc) => g * (1 - 0.75 * Math.pow(Math.min(100, cc) / 100, 3.4));                            // Kasten-Czeplak
    const fijn = []; for (let m = t0; m <= t1; m += 5) { const t = ms + m * 60000, p = rzZon(t, lat, lon); fijn.push({ m, t, g: helder(p.el) }); }
    const meet = isVandaag && hist ? hist.straling.filter(([t]) => t >= ms + t0 * 60000 - 3600000) : [];
    // values above 1.3 × clear sky + 80 W/m² are physically impossible (cloud-edge enhancement is ~30% at most);
    // such spikes (e.g. some weather services report hundreds of W/m² at sunrise) count as the previous value
    let vorig = 0;
    const meetPts = meet.map(([t, v]) => { const g = helder(rzZon(t, lat, lon).el); if (v > 1.3 * g + 80) v = vorig; vorig = v; return [(t - ms) / 60000, v]; }).filter(([m]) => m <= t1);
    let pvPts = [], schaal = null;
    if (isVandaag && hist && hist.pv.length) {
      const gem = (r, a, b) => { let s = 0, n = 0; for (const [t, v] of r) if (t >= a && t < b) { s += v; n++; } return n ? s / n : laatste(r, a); };
      let sm = 0, sp = 0;
      const meetBij = (t) => { let v = null; for (const [m, x] of meetPts) { if (ms + m * 60000 <= t) v = x; else break; } return v; };
      const fijnG = (t) => helder(rzZon(t, lat, lon).el);
      for (const f of fijn) {
        if (f.t > nuMs) break;
        const pv = gem(hist.pv, f.t - 150000, f.t + 150000), me = meetBij(f.t);
        if (pv != null) pvPts.push([f.m, pv]);
        if (f.g > 30 && pv != null && me != null) { sm += me; sp += pv; }
      }
      // without an irradiance sensor the panels are scaled to the clear-sky curve at their best moment
      if (!meetPts.length && pvPts.length) { const mx = pvPts.reduce((a, q) => (q[1] > a[1] ? q : a), [0, 0]); if (mx[1] > 20) schaal = fijnG(ms + mx[0] * 60000) / mx[1]; }
      else schaal = sp > 50 ? sm / sp : null;
    }
    const verwPts = [];
    for (const f of fijn) { if (isVandaag && f.t < nuMs - 300000) continue; const cc = wolkVerw(f.t) ?? (isVandaag ? wolkNu : null); if (cc != null) verwPts.push([f.m, metWolk(f.g, cc)]); }
    let ymax = 50; for (const f of fijn) ymax = Math.max(ymax, f.g); for (const [, v] of meetPts) ymax = Math.max(ymax, v);
    if (schaal) for (const [, v] of pvPts) ymax = Math.max(ymax, Math.min(v * schaal, 1.4 * ymax));
    ymax *= 1.06;
    const GX = (m) => ((Math.max(t0, Math.min(t1, m)) - t0) / (t1 - t0) * 1000).toFixed(1), GY = (v) => (100 - Math.max(0, Math.min(ymax, v)) / ymax * 100).toFixed(2);
    const lijn = (pts) => pts.map(([m, v], i) => `${i ? "L" : "M"}${GX(m)},${GY(v)}`).join("");
    let g = "";
    for (let u = 4; u <= 22; u += 2) g += `<line x1="${GX(u * 60)}" y1="0" x2="${GX(u * 60)}" y2="100" stroke="var(--divider-color)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    if (meetPts.length > 1) {
      let dpad = ""; meetPts.forEach(([m, v], i) => { dpad += (i ? `L${GX(m)},${GY(meetPts[i - 1][1])}L` : "M") + `${GX(m)},${GY(v)}`; });
      const eind = Math.min(nuM, t1); dpad += `L${GX(eind)},${GY(meetPts[meetPts.length - 1][1])}`;
      g += `<path d="${dpad}L${GX(eind)},100L${GX(meetPts[0][0])},100Z" fill="${kleurZon}" fill-opacity="0.45" stroke="${kleurZon}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
    }
    g += `<path d="${lijn(fijn.map((f) => [f.m, f.g]))}" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.3" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`;
    if (verwPts.length > 1) g += `<path d="${lijn(verwPts)}" fill="none" stroke="var(--blue-color, #6ca6e8)" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    if (schaal && pvPts.length > 1) g += `<path d="${lijn(pvPts.map(([m, v]) => [m, v * schaal]))}" fill="none" stroke="var(--green-color, #6fbf8a)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`;
    if (isVandaag && nuM >= t0 && nuM <= t1) g += `<line x1="${GX(nuM)}" y1="0" x2="${GX(nuM)}" y2="100" stroke="var(--primary-text-color)" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
    if (gekozen != null) g += `<line x1="${GX(gekozen)}" y1="0" x2="${GX(gekozen)}" y2="100" stroke="var(--red-color, #e46f5f)" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
    const kwh = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += pts[i - 1][1] * (pts[i][0] - pts[i - 1][0]) / 60 / 1000; return s; };
    const kHelder = kwh(fijn.map((f) => [f.m, f.g]));
    let samen;
    if (isVandaag) {
      const kMeet = meetPts.length > 1 ? kwh([...meetPts, [Math.min(nuM, t1), meetPts[meetPts.length - 1][1]]]) : null;
      const kTotNu = kwh(fijn.filter((f) => f.m <= nuM).map((f) => [f.m, f.g]));
      samen = kMeet != null ? tr("ns_sum_today", sscNum(kMeet, 2), sscNum(kTotNu, 2), Math.round(100 * kMeet / Math.max(0.01, kTotNu))) : tr("ns_sum_clear", sscNum(kHelder, 2));
    } else samen = tr("ns_sum_clear", sscNum(kHelder, 2)) + (verwPts.length > 1 ? tr("ns_sum_fc", sscNum(kwh(verwPts), 2)) : "");
    const legenda = [isVandaag && meetPts.length ? `<span><i style="background:${kleurZon};opacity:.7"></i>${tr("ns_measured")}</span>` : "", `<span><i class="streep"></i>${tr("ns_clear")}</span>`,
      verwPts.length > 1 ? `<span><i style="background:var(--blue-color,#6ca6e8);height:3px"></i>${tr("ns_with_clouds")}</span>` : "", isVandaag && schaal ? `<span><i style="background:var(--green-color,#6fbf8a);height:3px"></i>${tr("ns_pv")}</span>` : ""].join("");
    const zNu = rzZon(nuMs, lat, lon), dagV = rzDag(vandaag, lat, lon);
    let kop;
    if (!isVandaag) { const dm = rzDag(morgen, lat, lon); kop = tr("ns_head_tomorrow", rzDatumTekst(morgen), dm.op != null ? rzTijd(dm.op) : "–", dm.onder != null ? rzTijd(dm.onder) : "–"); }
    else if (zNu.el > 0) kop = tr("ns_head_up", Math.round(zNu.el), dagV.onder != null ? rzTijd(dagV.onder) : "–") + (wolkNu != null ? " · " + tr("ns_cloudy", Math.round(wolkNu)) : "");
    else kop = nuM < (dagV.op ?? 0) ? tr("ns_head_before", rzTijd(dagV.op)) : tr("ns_head_set");
    const gekTekst = gekozen != null ? `<div class="ns-gekozen"><span><b>${rzTijd(gekozen)}</b> ${uitTekst.join(" · ")}</span><button class="k" data-nu="1">${rzEsc(tr("back_now"))}</button></div>` : "";
    inh.innerHTML = `<div class="ns-kop"><span class="sub">${rzEsc(kop)}</span><span class="ns-knoppen"><button class="k${isVandaag ? " aan" : ""}" data-dag="0">${rzEsc(tr("ns_today"))}</button><button class="k${isVandaag ? "" : " aan"}" data-dag="1">${rzEsc(tr("ns_tomorrow_b"))}</button></span></div>
      <div class="ns-rijen">${rijen}<div class="ns-rij ns-as"><div></div><div class="ns-uren">${as.join("")}</div></div></div>${gekTekst}
      <div class="ns-gtitel"><span>${rzEsc(tr(isVandaag ? "ns_chart_today" : "ns_chart_tomorrow"))}</span><span class="sub">${rzEsc(samen)}</span></div>
      <div class="ns-grafiek" data-grafiek="1"><svg viewBox="0 0 1000 100" preserveAspectRatio="none">${g}</svg></div>
      <div class="ns-uren ns-guren">${as.join("")}</div>
      <div class="legenda">${legenda}</div>`;
    this.shadowRoot.getElementById("kop").textContent = "";
    inh.querySelector(".ns-knoppen").addEventListener("click", (e) => {
      const b = e.composedPath().find((x) => x.dataset && x.dataset.dag != null); if (!b) return;
      this._nsDag = +b.dataset.dag; this._tekenNuStraks();
    });
    const kiesTijd = (e, el) => {
      const r = el.getBoundingClientRect(), mm = t0 + (e.clientX - r.left) / r.width * (t1 - t0);
      if (mm < t0 || mm > t1) return;
      Z.datum = ms; Z.tijd = Math.round(mm / 5) * 5; Z.speelt = false; rzMelden(null);
    };
    inh.querySelectorAll("[data-balk],[data-grafiek]").forEach((el) => el.addEventListener("click", (e) => kiesTijd(e, el)));
    const nuKnop = inh.querySelector("[data-nu]"); if (nuKnop) nuKnop.addEventListener("click", () => { Z.datum = null; Z.tijd = null; Z.speelt = false; rzMelden(null); });
  }
}
// sun-hours colour ramp: deep blue → purple → orange → yellow
function rzRamp(f) {
  const st = [[20, 40, 110], [110, 60, 150], [215, 120, 60], [250, 215, 90]];
  f = Math.max(0, Math.min(1, f)) * 3; const i = Math.min(2, Math.floor(f)), t = f - i;
  return st[i].map((a, k) => Math.round(a + (st[i + 1][k] - a) * t));
}
if (!customElements.get(SSC_TAG)) customElements.define(SSC_TAG, SunShadowCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === SSC_TAG)) window.customCards.push({ type: SSC_TAG, name: "Sun & Shadow card (NL)", preview: false,
  description: "3D/2D shadow map, day chart, sun calendar and now & later for any Dutch address (PDOK, 3DBAG, AHN4)", documentationURL: "https://github.com/the-cyberspace/sun-shadow-card" });
console.info(`%c SUN-SHADOW-CARD %c ${SSC_VERSION} `, "color:#fff;background:#946B1E;font-weight:700", "color:#946B1E;background:#fff");
})();
