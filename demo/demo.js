// Live demo of the Sun & Shadow card with sample data (see index.html). Uses demo-kit.js.
(() => {
  "use strict";
  const kit = window.demoKit;
  const q = new URLSearchParams(location.search);
  // Public example location: the town hall on the Markt in Gouda. The recorded map data only covers this spot.
  const PLACE = { latitude: 52.01155, longitude: 4.71076 };
  const RADIUS = 60;

  // Requests to other sites are answered from data/ (recorded once); everything else is blocked.
  if (!window.__demoRecord) kit.installFetchShim("data/manifest.json");

  // Start at 14:00 today (or ?date=YYYY-MM-DD&time=HH:MM), so the demo also shows sun when it is night in Gouda.
  const [y, m, d] = (q.get("date") || "").split("-").map(Number);
  const day = y ? new Date(y, m - 1, d) : new Date();
  const [hh, mm] = (q.get("time") || "14:00").split(":").map(Number);
  window.sunShadowCard = { datum: new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime(), tijd: hh * 60 + (mm || 0), rot: null,
    tilt: 40, laag: "schaduw", zoom: "tuin", luchtfoto: true, punt: null, speelt: false, doel: "terras", kaarten: new Set() };

  // ---------- generated sample sensors for "Now & later" ----------
  const RAD = Math.PI / 180;
  const elevation = (ms) => {            // simple solar elevation in degrees (good enough for sample values)
    const t = new Date(ms), doy = Math.floor((ms - Date.UTC(t.getUTCFullYear(), 0, 0)) / 864e5);
    const decl = -23.44 * Math.cos(2 * Math.PI * (doy + 10) / 365);
    const utcH = t.getUTCHours() + t.getUTCMinutes() / 60;
    const ha = (utcH + PLACE.longitude / 15 - 12) * 15;
    const s = Math.sin(PLACE.latitude * RAD) * Math.sin(decl * RAD) + Math.cos(PLACE.latitude * RAD) * Math.cos(decl * RAD) * Math.cos(ha * RAD);
    return Math.asin(s) / RAD;
  };
  const cloud = (ms) => Math.round(Math.min(100, Math.max(0, 45 + 35 * Math.sin(ms / 1.1e7) + 15 * Math.sin(ms / 2.3e6 + 1))));
  const clearSky = (ms) => { const e = elevation(ms); return e > 0 ? 1000 * Math.pow(Math.sin(e * RAD), 1.2) : 0; };
  const irradiance = (ms) => Math.round(clearSky(ms) * (1 - 0.75 * Math.pow(cloud(ms) / 100, 3.4)));
  const power = (ms) => Math.round(irradiance(ms) * 3.1);
  const now = Date.now();
  const ent = (id, state, attributes) => [id, { entity_id: id, state: String(state), attributes, last_changed: new Date(now).toISOString(), last_updated: new Date(now).toISOString() }];
  const states = Object.fromEntries([
    ent("sensor.demo_irradiance", irradiance(now), { friendly_name: "Demo irradiance", device_class: "irradiance", unit_of_measurement: "W/m²" }),
    ent("sensor.demo_solar_power", power(now), { friendly_name: "Demo solar power", device_class: "power", unit_of_measurement: "W" }),
    ent("sensor.demo_cloud_cover", cloud(now), { friendly_name: "Demo cloud cover", unit_of_measurement: "%" }),
    ent("weather.demo", "partlycloudy", { friendly_name: "Demo weather", cloud_coverage: cloud(now) }),
  ]);
  const series = { "sensor.demo_irradiance": irradiance, "sensor.demo_solar_power": power, "sensor.demo_cloud_cover": cloud };
  const connection = {
    subscribeMessage: (cb, msg) => {
      if (msg.type !== "weather/subscribe_forecast") return Promise.reject(new Error("not in the demo"));
      const start = Math.ceil(Date.now() / 36e5) * 36e5;
      const forecast = Array.from({ length: 48 }, (_, i) => ({ datetime: new Date(start + i * 36e5).toISOString(), cloud_coverage: cloud(start + i * 36e5), condition: "partlycloudy" }));
      setTimeout(() => cb({ type: "hourly", forecast }), 50);
      return Promise.resolve(() => {});
    },
  };
  const callWS = async (msg) => {
    if (msg.type !== "history/history_during_period") throw new Error("not in the demo");
    const a = Date.parse(msg.start_time), b = Date.parse(msg.end_time), out = {};
    for (const id of msg.entity_ids) if (series[id]) {
      out[id] = [];
      for (let t = a; t <= b; t += 6e5) out[id].push({ s: String(series[id](t)), lu: t / 1000 });
    }
    return out;
  };

  let dark = q.get("theme") === "dark" || (q.get("theme") !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  let lang = ["en", "nl", "de", "fr"].includes(q.get("lang")) ? q.get("lang") : "en";
  const makeHass = () => ({ config: { ...PLACE, time_zone: "Europe/Amsterdam", unit_system: { length: "km" } }, states, language: lang,
    locale: { language: lang }, themes: { darkMode: dark }, connection, callWS, user: { name: "Demo" } });
  let hass = makeHass();

  const VIEWS = (q.get("views") || "3d,map,day,year,now").split(",");
  const base = { latitude: PLACE.latitude, longitude: PLACE.longitude, radius: RADIUS };
  const configs = VIEWS.map((view) => view === "now"
    ? { type: "custom:sun-shadow-card", view, ...base, irradiance_entity: "sensor.demo_irradiance", solar_power_entity: "sensor.demo_solar_power",
      cloud_cover_entity: "sensor.demo_cloud_cover", weather_entity: "weather.demo" }
    : { type: "custom:sun-shadow-card", view, ...base });
  const cards = [];

  const applyTheme = () => {
    kit.applyTheme(dark);
    document.getElementById("dark").checked = dark;
    const logo = document.querySelector(".dk-logo");
    logo.src = dark ? "icon-dark.png" : "icon-light.png";
  };
  const push = () => { hass = makeHass(); for (const c of cards) c.hass = hass; };

  const LOCKED = { address: "Fixed in the demo: sample data for one location", latitude: "Fixed in the demo: sample data for one location",
    longitude: "Fixed in the demo: sample data for one location", radius: "Fixed in the demo: sample data for one location", cache_days: "Not used in the demo" };
  const showEditor = (i) => {
    const cfg = configs[i], el = cards[i];
    const { type, ...rest } = cfg;
    kit.editor(document.getElementById("form"), customElements.get("sun-shadow-card"), rest, {
      hass, locked: LOCKED,
      onChange: (c) => {
        configs[i] = { type, ...c, latitude: PLACE.latitude, longitude: PLACE.longitude, radius: RADIUS };
        try { el.setConfig(configs[i]); el.hass = hass; } catch (e) { console.warn(e); }
        document.getElementById("yaml").textContent = kit.toYaml(configs[i]);
        document.getElementById("pick").options[i].text = `${i + 1}. view: ${configs[i].view}`;
      },
    });
    document.getElementById("yaml").textContent = kit.toYaml(cfg);
  };

  // The card elements go on the page right away, each with about the height it will have once the map data is loaded,
  // so the page does not jump while the card script loads and computes (measured at 412 and 1350 px wide).
  const MIN_HEIGHT = { "3d": 500, map: 740, day: 550, year: 490, now: 780 };
  const grid = document.getElementById("cards");
  configs.forEach((cfg) => {
    const el = document.createElement("sun-shadow-card");
    el.style.minHeight = `${MIN_HEIGHT[cfg.view] || 0}px`;
    grid.appendChild(el);
    cards.push(el);
  });

  const start = () => {
    applyTheme();
    document.getElementById("lang").value = lang;
    const pick = document.getElementById("pick");
    configs.forEach((cfg, i) => {
      const el = cards[i];
      el.setConfig(cfg);
      el.hass = hass;
      pick.add(new Option(`${i + 1}. view: ${cfg.view}`, String(i)));
    });
    pick.addEventListener("change", () => showEditor(Number(pick.value)));
    showEditor(0);
    document.getElementById("dark").addEventListener("change", (e) => { dark = e.target.checked; applyTheme(); push(); });
    // the card builds its titles and buttons once: rebuild the cards in the new language (the map data stays loaded)
    document.getElementById("lang").addEventListener("change", (e) => {
      lang = e.target.value; hass = makeHass();
      cards.forEach((c, i) => { c.setConfig({ ...configs[i], language: configs[i].language || lang }); c.hass = hass; });
      showEditor(Number(pick.value));
    });
  };

  const s = document.createElement("script");
  s.src = "sun-shadow-card.js";
  s.onload = start;
  document.head.appendChild(s);
})();
