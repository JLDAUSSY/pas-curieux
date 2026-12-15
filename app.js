(() => {
  "use strict";

  // Vitesse de marche moyenne : 4,5 km/h = 75 m/min
  const WALK_METERS_PER_MIN = 75;

  const CATEGORIES = [
    { id: "person_house", label: "Maisons de personnalités", icon: "🏠", color: "#d97706" },
    { id: "architecture", label: "Architecture", icon: "🏛️", color: "#2563eb" },
    { id: "art_deco_nouveau", label: "Art déco & Art nouveau", icon: "✨", color: "#0d9488" },
    { id: "church", label: "Églises & édifices", icon: "⛪", color: "#7c3aed" },
    { id: "monument", label: "Monuments & statues", icon: "🗿", color: "#dc2626" },
    { id: "street_art", label: "Street art & œuvres", icon: "🎨", color: "#ec4899" },
    { id: "fountain", label: "Fontaines", icon: "⛲", color: "#0891b2" },
    { id: "museum", label: "Musées & culture", icon: "🎭", color: "#db2777" },
    { id: "industrial", label: "Patrimoine industriel", icon: "⚙️", color: "#64748b" },
    { id: "archaeology", label: "Vestiges & archéologie", icon: "🏺", color: "#a16207" },
    { id: "memory_plaque", label: "Plaques & mémoire", icon: "🪧", color: "#78350f" },
    { id: "viewpoint", label: "Points de vue & parcs", icon: "🌿", color: "#16a34a" },
  ];

  const state = {
    lat: null,
    lon: null,
    placeLabel: "",
    walkMinutes: 15,
    activeCategories: new Set(CATEGORIES.map((c) => c.id)),
    sortBy: "distance",
    pois: [],
    map: null,
    userMarker: null,
    radiusCircle: null,
    poiLayer: null,
    currentPoi: null,
    isSpeaking: false,
  };

  const INTRO_MONUMENTS = [
    {
      src: "assets/monuments/eiffel.jpg",
      alt: "Promeneur admirant la Tour Eiffel à Paris",
      theme: { backdrop: "rgba(247, 239, 226, 0.96)", card: "#fbf6ee", footer: "#f3e8d6", text: "#231f1a", subtext: "#5c4f42", accent: "#b45309" },
    },
    {
      src: "assets/monuments/strasbourg.jpg",
      alt: "Promeneur admirant la Cathédrale de Strasbourg",
      theme: { backdrop: "rgba(245, 234, 224, 0.96)", card: "#faf3ec", footer: "#f0e1d4", text: "#291c18", subtext: "#66493f", accent: "#9a3412" },
    },
    {
      src: "assets/monuments/mont-saint-michel.jpg",
      alt: "Promeneur admirant le Mont-Saint-Michel",
      theme: { backdrop: "rgba(235, 241, 246, 0.96)", card: "#f5f8fb", footer: "#e3ecf3", text: "#162636", subtext: "#455b70", accent: "#1d4ed8" },
    },
    {
      src: "assets/monuments/pont-du-gard.jpg",
      alt: "Promeneur admirant le Pont du Gard",
      theme: { backdrop: "rgba(244, 237, 222, 0.96)", card: "#faf6ec", footer: "#efe4cf", text: "#262118", subtext: "#5b5140", accent: "#a16207" },
    },
    {
      src: "assets/monuments/colisee.jpg",
      alt: "Promeneur admirant le Colisée à Rome",
      theme: { backdrop: "rgba(248, 236, 220, 0.96)", card: "#fcf5ea", footer: "#f3e2ca", text: "#2b1e14", subtext: "#694f3a", accent: "#c2410c" },
    },
    {
      src: "assets/monuments/sagrada-familia.jpg",
      alt: "Promeneur admirant la Sagrada Família à Barcelone",
      theme: { backdrop: "rgba(234, 243, 250, 0.96)", card: "#f4f9fd", footer: "#e3eef7", text: "#142638", subtext: "#3f5b75", accent: "#0369a1" },
    },
    {
      src: "assets/monuments/big-ben.jpg",
      alt: "Promeneur admirant Big Ben à Londres",
      theme: { backdrop: "rgba(234, 239, 244, 0.96)", card: "#f5f7fa", footer: "#e4ebf1", text: "#1a2430", subtext: "#4b5a6b", accent: "#1e40af" },
    },
    {
      src: "assets/monuments/acropole.jpg",
      alt: "Promeneur admirant le Parthénon à Athènes",
      theme: { backdrop: "rgba(246, 240, 226, 0.96)", card: "#fbf8f0", footer: "#efe7d3", text: "#23211a", subtext: "#5a5444", accent: "#0f766e" },
    },
    {
      src: "assets/monuments/liberte.jpg",
      alt: "Promeneur admirant la Statue de la Liberté à New York",
      theme: { backdrop: "rgba(231, 242, 248, 0.96)", card: "#f3f9fc", footer: "#dfeef5", text: "#112936", subtext: "#3a5e70", accent: "#0f766e" },
    },
    {
      src: "assets/monuments/taj-mahal.jpg",
      alt: "Promeneur admirant le Taj Mahal à Agra",
      theme: { backdrop: "rgba(250, 237, 234, 0.96)", card: "#fdf6f4", footer: "#f5e3de", text: "#331b1f", subtext: "#6e474e", accent: "#be185d" },
    },
  ];

  // DOM refs
  const introOverlay = document.getElementById("intro-overlay");
  const introMonumentImg = document.getElementById("intro-monument-img");
  const btnSkipIntro = document.getElementById("btn-skip-intro");
  const btnReplayIntro = document.getElementById("btn-replay-intro");
  const btnGeolocate = document.getElementById("btn-geolocate");
  const btnGeolocatePanel = document.getElementById("btn-geolocate-panel");
  const searchForm = document.getElementById("search-form");
  const citySearchInput = document.getElementById("city-search");
  const walkMinutesInput = document.getElementById("walk-minutes");
  const walkOutput = document.getElementById("walk-output");
  const categoryFiltersEl = document.getElementById("category-filters");
  const btnToggleAll = document.getElementById("btn-toggle-all");
  const statusText = document.getElementById("status-text");
  const resultsContainer = document.getElementById("results-container");
  const resultsCount = document.getElementById("results-count");
  const sortSelect = document.getElementById("sort-select");
  const poiListEl = document.getElementById("poi-list");
  const detailDialog = document.getElementById("detail-dialog");
  const btnCloseDetail = document.getElementById("btn-close-detail");
  const btnSpeak = document.getElementById("btn-speak");
  const btnDirections = document.getElementById("btn-directions");
  const detailHero = document.getElementById("detail-hero");
  const detailImage = document.getElementById("detail-image");
  const detailCategoryBadge = document.getElementById("detail-category-badge");
  const detailDistanceBadge = document.getElementById("detail-distance-badge");
  const detailTitle = document.getElementById("detail-title");
  const detailSubtitle = document.getElementById("detail-subtitle");
  const detailFacts = document.getElementById("detail-facts");
  const detailDescriptionBox = document.getElementById("detail-description-box");
  const detailDescription = document.getElementById("detail-description");
  const detailLinks = document.getElementById("detail-links");
  const optWikiEn = document.getElementById("opt-wiki-en");
  const optWikiDe = document.getElementById("opt-wiki-de");

  // --- Initialisation ---
  let introTimer = null;
  let lastIntroIndex = -1;

  function pickRandomMonument() {
    if (!introMonumentImg) return;
    let idx = Math.floor(Math.random() * INTRO_MONUMENTS.length);
    if (INTRO_MONUMENTS.length > 1 && idx === lastIntroIndex) {
      idx = (idx + 1) % INTRO_MONUMENTS.length;
    }
    lastIntroIndex = idx;
    const chosen = INTRO_MONUMENTS[idx];
    introMonumentImg.src = chosen.src;
    introMonumentImg.alt = chosen.alt;
    if (introOverlay && chosen.theme) {
      introOverlay.style.setProperty("--intro-backdrop", chosen.theme.backdrop);
      introOverlay.style.setProperty("--intro-card-bg", chosen.theme.card);
      introOverlay.style.setProperty("--intro-footer-bg", chosen.theme.footer);
      introOverlay.style.setProperty("--intro-text", chosen.theme.text);
      introOverlay.style.setProperty("--intro-subtext", chosen.theme.subtext);
      introOverlay.style.setProperty("--intro-accent", chosen.theme.accent);
    }
  }

  function init() {
    pickRandomMonument();
    initMap();
    renderCategoryFilters();
    updateWalkOutput();
    bindEvents();
    startIntroAutoHide();
    registerServiceWorker();
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        // Ignorer si non supporté ou contexte non sécurisé
      });
    }
  }

  function startIntroAutoHide() {
    clearTimeout(introTimer);
    introTimer = setTimeout(closeIntro, 5500);
  }

  function closeIntro() {
    clearTimeout(introTimer);
    if (!introOverlay || introOverlay.classList.contains("hidden")) return;
    introOverlay.classList.add("fade-out");
    setTimeout(() => {
      introOverlay.classList.add("hidden");
      introOverlay.classList.remove("fade-out");
    }, 450);
  }

  function replayIntro() {
    if (!introOverlay) return;
    pickRandomMonument();
    introOverlay.classList.remove("hidden", "fade-out");
    startIntroAutoHide();
  }

  function initMap() {
    state.map = L.map("map", { zoomControl: true }).setView([46.603354, 1.888334], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(state.map);
    state.poiLayer = L.layerGroup().addTo(state.map);
  }

  function renderCategoryFilters() {
    categoryFiltersEl.replaceChildren();
    for (const cat of CATEGORIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-toggle";
      btn.dataset.catId = cat.id;
      btn.setAttribute("aria-pressed", String(state.activeCategories.has(cat.id)));

      const iconSpan = document.createElement("span");
      iconSpan.setAttribute("aria-hidden", "true");
      iconSpan.textContent = cat.icon;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = cat.label;

      btn.append(iconSpan, labelSpan);
      btn.addEventListener("click", () => {
        if (state.activeCategories.has(cat.id)) {
          state.activeCategories.delete(cat.id);
        } else {
          state.activeCategories.add(cat.id);
        }
        btn.setAttribute("aria-pressed", String(state.activeCategories.has(cat.id)));
        updateToggleAllLabel();
        renderResults();
      });
      categoryFiltersEl.appendChild(btn);
    }
    updateToggleAllLabel();
  }

  function updateToggleAllLabel() {
    btnToggleAll.textContent =
      state.activeCategories.size === CATEGORIES.length ? "Tout décocher" : "Tout cocher";
  }

  function bindEvents() {
    if (btnSkipIntro) btnSkipIntro.addEventListener("click", closeIntro);
    if (btnReplayIntro) btnReplayIntro.addEventListener("click", replayIntro);
    btnGeolocate.addEventListener("click", geolocateUser);
    if (btnGeolocatePanel) btnGeolocatePanel.addEventListener("click", geolocateUser);

    searchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const query = citySearchInput.value.trim();
      if (!query) return;
      await geocodeAndSearch(query);
    });

    document.querySelectorAll(".chip-demo").forEach((chip) => {
      chip.addEventListener("click", () => {
        const lat = Number(chip.dataset.lat);
        const lon = Number(chip.dataset.lon);
        const name = chip.dataset.name || chip.textContent;
        setOriginAndFetch(lat, lon, name);
      });
    });

    walkMinutesInput.addEventListener("input", () => {
      state.walkMinutes = Number(walkMinutesInput.value);
      updateWalkOutput();
    });

    walkMinutesInput.addEventListener("change", () => {
      if (state.lat !== null && state.lon !== null) {
        fetchCuriosities();
      }
    });

    btnToggleAll.addEventListener("click", () => {
      if (state.activeCategories.size === CATEGORIES.length) {
        state.activeCategories.clear();
      } else {
        CATEGORIES.forEach((c) => state.activeCategories.add(c.id));
      }
      renderCategoryFilters();
      renderResults();
    });

    sortSelect.addEventListener("change", () => {
      state.sortBy = sortSelect.value;
      renderResults();
    });

    if (optWikiEn) {
      optWikiEn.addEventListener("change", () => {
        if (state.lat !== null && state.lon !== null) fetchCuriosities();
      });
    }
    if (optWikiDe) {
      optWikiDe.addEventListener("change", () => {
        if (state.lat !== null && state.lon !== null) fetchCuriosities();
      });
    }

    document.querySelectorAll(".tab-btn").forEach((tab) => {
      tab.addEventListener("click", () => {
        const view = tab.dataset.view;
        document.querySelectorAll(".tab-btn").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        resultsContainer.className = `results-container view-${view}`;
        setTimeout(() => state.map.invalidateSize(), 100);
      });
    });

    btnCloseDetail.addEventListener("click", closeDetail);
    detailDialog.addEventListener("click", (e) => {
      if (e.target === detailDialog) closeDetail();
    });
    detailDialog.addEventListener("close", stopSpeaking);

    btnSpeak.addEventListener("click", toggleSpeak);
  }

  function updateWalkOutput() {
    const meters = state.walkMinutes * WALK_METERS_PER_MIN;
    const formatted =
      meters >= 1000
        ? `${(meters / 1000).toFixed(2).replace(".", ",")} km`
        : `${meters} m`;
    walkOutput.textContent = `${state.walkMinutes} min (~${formatted})`;
  }

  function setStatus(msg) {
    statusText.textContent = msg;
  }

  // --- Géolocalisation & Géocodage ---
  function geolocateUser() {
    if (!("geolocation" in navigator)) {
      setStatus("La géolocalisation n'est pas prise en charge par ce navigateur.");
      return;
    }
    setStatus("Recherche de votre position GPS...");
    btnGeolocate.disabled = true;
    if (btnGeolocatePanel) btnGeolocatePanel.disabled = true;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        btnGeolocate.disabled = false;
        if (btnGeolocatePanel) btnGeolocatePanel.disabled = false;
        setOriginAndFetch(
          pos.coords.latitude,
          pos.coords.longitude,
          "Votre position actuelle"
        );
      },
      (err) => {
        btnGeolocate.disabled = false;
        if (btnGeolocatePanel) btnGeolocatePanel.disabled = false;
        const reasons = {
          1: "Accès à la position refusé. Utilisez la recherche ou une ville de démo.",
          2: "Position indisponible pour le moment.",
          3: "Délai de géolocalisation dépassé.",
        };
        setStatus(reasons[err.code] || "Impossible d'obtenir votre position.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  async function geocodeAndSearch(query) {
    setStatus(`Recherche de « ${query} »...`);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=fr&q=${encodeURIComponent(
        query
      )}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Erreur Nominatim");
      const data = await res.json();
      if (!data.length) {
        setStatus(`Aucun lieu trouvé pour « ${query} ».`);
        return;
      }
      const hit = data[0];
      setOriginAndFetch(
        Number(hit.lat),
        Number(hit.lon),
        hit.display_name.split(",").slice(0, 2).join(",")
      );
    } catch {
      setStatus("Impossible de rechercher cette adresse pour le moment.");
    }
  }

  function setOriginAndFetch(lat, lon, label) {
    state.lat = lat;
    state.lon = lon;
    state.placeLabel = label;
    updateMapOrigin();
    fetchCuriosities();
  }

  function updateMapOrigin() {
    if (!state.map || state.lat === null) return;
    const radius = state.walkMinutes * WALK_METERS_PER_MIN;

    if (state.userMarker) state.map.removeLayer(state.userMarker);
    if (state.radiusCircle) state.map.removeLayer(state.radiusCircle);

    state.userMarker = L.circleMarker([state.lat, state.lon], {
      radius: 8,
      color: "#ffffff",
      weight: 3,
      fillColor: "#1f6feb",
      fillOpacity: 1,
    })
      .addTo(state.map)
      .bindPopup(state.placeLabel || "Point de départ");

    state.radiusCircle = L.circle([state.lat, state.lon], {
      radius,
      color: "#1f6feb",
      weight: 1.5,
      fillColor: "#1f6feb",
      fillOpacity: 0.08,
      dashArray: "6 4",
    }).addTo(state.map);

    state.map.fitBounds(state.radiusCircle.getBounds(), { padding: [20, 20] });
  }

  // --- Récupération des curiosités (Overpass + Wikidata) ---
  async function fetchCuriosities() {
    const radius = state.walkMinutes * WALK_METERS_PER_MIN;
    setStatus(
      `Recherche des curiosités autour de ${state.placeLabel} (rayon ~${radius} m)...`
    );
    updateMapOrigin();

    const useEn = optWikiEn ? optWikiEn.checked : true;
    const useDe = optWikiDe ? optWikiDe.checked : false;

    const tasks = [
      fetchAllOverpassPOIs(state.lat, state.lon, radius),
      fetchWikidataArtDecoNouveau(state.lat, state.lon, radius),
      fetchMerimeePOIs(state.lat, state.lon, radius),
      fetchWikipediaGeoPOIs(state.lat, state.lon, radius, "fr"),
    ];
    if (useEn) tasks.push(fetchWikipediaGeoPOIs(state.lat, state.lon, radius, "en"));
    if (useDe) tasks.push(fetchWikipediaGeoPOIs(state.lat, state.lon, radius, "de"));

    const results = await Promise.allSettled(tasks);
    const [osmResult, wdArtResult, merimeeResult, wikiFrResult, ...extraWikiResults] = results;

    const combined = [];
    if (wikiFrResult?.status === "fulfilled") combined.push(...wikiFrResult.value);
    for (const r of extraWikiResults) {
      if (r.status === "fulfilled") combined.push(...r.value);
    }
    if (osmResult?.status === "fulfilled") combined.push(...osmResult.value);
    if (wdArtResult?.status === "fulfilled") combined.push(...wdArtResult.value);
    if (merimeeResult?.status === "fulfilled") combined.push(...merimeeResult.value);

    state.pois = deduplicatePOIs(combined);
    renderResults();

    const anySuccess = results.some((r) => r.status === "fulfilled");
    if (!anySuccess) {
      setStatus(
        "Les serveurs OpenStreetMap/Wikipédia sont momentanément injoignables. Réessayez dans quelques secondes."
      );
    } else {
      setStatus(
        `${state.pois.length} curiosités trouvées autour de ${state.placeLabel} (${state.walkMinutes} min à pied).`
      );
    }
  }

  async function runOverpassQuery(query) {
    const endpoints = [
      "https://overpass.kumi.systems/api/interpreter",
      "https://overpass-api.de/api/interpreter",
    ];

    for (const endpoint of endpoints) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        const res = await fetch(endpoint, {
          method: "POST",
          body: `data=${encodeURIComponent(query)}`,
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.elements)) return data;
        }
      } catch {
        // Essayer le miroir suivant
      }
    }
    throw new Error("Overpass unavailable");
  }

  function mapOverpassElements(data, lat, lon, radius, forcedCategory = null) {
    const pois = [];
    for (const el of data.elements) {
      const tags = el.tags || {};
      const elLat = el.lat ?? el.center?.lat;
      const elLon = el.lon ?? el.center?.lon;
      if (elLat == null || elLon == null) continue;

      const name = tags.name || tags["name:fr"] || inferOsmFallbackName(tags);
      if (!name) continue;

      const category = forcedCategory || classifyOsmTags(tags);
      const distance = haversineMeters(lat, lon, elLat, elLon);
      if (distance > radius) continue;

      pois.push({
        id: `osm-${el.type}-${el.id}`,
        source: "OpenStreetMap",
        name,
        category,
        lat: elLat,
        lon: elLon,
        distance,
        walkMin: Math.max(1, Math.round(distance / WALK_METERS_PER_MIN)),
        wikidata: tags.wikidata || null,
        wikipedia: tags.wikipedia || null,
        subtitle: buildOsmSubtitle(tags),
        description: tags.description || tags["description:fr"] || tags.inscription || "",
        tags,
        richness:
          (tags.wikipedia ? 3 : 0) +
          (tags.wikidata ? 2 : 0) +
          (tags.description || tags.inscription ? 2 : 0) +
          (tags.heritage ? 1 : 0),
      });
    }
    return pois;
  }

  // Exécuter les 2 requêtes Overpass séquentiellement pour éviter les erreurs 429 (limite de requêtes simultanées)
  async function fetchAllOverpassPOIs(lat, lon, radius) {
    const [general, specialized] = await Promise.allSettled([
      fetchOverpassPOIs(lat, lon, radius),
      new Promise((resolve) => setTimeout(resolve, 250)).then(() =>
        fetchOverpassSpecializedPOIs(lat, lon, radius)
      ),
    ]);
    const out = [];
    if (general.status === "fulfilled") out.push(...general.value);
    if (specialized.status === "fulfilled") out.push(...specialized.value);
    if (general.status === "rejected" && specialized.status === "rejected") {
      throw new Error("Overpass unavailable");
    }
    return out;
  }

  async function fetchOverpassPOIs(lat, lon, radius) {
    const query = `
      [out:json][timeout:14];
      (
        nwr(around:${radius},${lat},${lon})["tourism"~"^(museum|gallery|artwork|viewpoint|attraction)$"];
        nwr(around:${radius},${lat},${lon})["amenity"~"^(place_of_worship|fountain|theatre|arts_centre)$"];
        nwr(around:${radius},${lat},${lon})["historic"~"^(monument|memorial|castle|manor|palace|ruins|archaeological_site|tower|fort|chapel|church|wayside_cross|wayside_shrine|bunker|milestone|railway_station|aqueduct|industrial)$"];
        nwr(around:${radius},${lat},${lon})["man_made"~"^(lighthouse|tower|windmill|watermill|obelisk)$"];
        nwr(around:${radius},${lat},${lon})["tourism"="information"]["information"="board"]["name"];
        nwr(around:${radius},${lat},${lon})["subject:wikidata"];
      );
      out center tags 350;
    `;
    const data = await runOverpassQuery(query);
    return mapOverpassElements(data, lat, lon, radius);
  }

  // Requête ciblée pour que l'Art déco/Art nouveau et le Street art ne soient jamais noyés par le plafond général
  async function fetchOverpassSpecializedPOIs(lat, lon, radius) {
    const query = `
      [out:json][timeout:14];
      (
        nwr(around:${radius},${lat},${lon})["building:architecture"~"art.?d[eé]co|art.?nouveau|jugendstil|modernisme|secession",i];
        nwr(around:${radius},${lat},${lon})["architect"~"Guimard|Lavirotte|Sauvage|Perret|Mallet-Stevens|Jourdain|Sédille|Horta|Gaudí",i];
        nwr(around:${radius},${lat},${lon})["tourism"="artwork"]["artwork_type"~"mural|graffiti|street_art|painting",i];
        nwr(around:${radius},${lat},${lon})["tourism"="artwork"]["artist_name"];
        nwr(around:${radius},${lat},${lon})["street_art"];
        nwr(around:${radius},${lat},${lon})["mural"];
        nwr(around:${radius},${lat},${lon})["memorial"="mural"];
        nwr(around:${radius},${lat},${lon})["name"~"mural",i];
        nwr(around:${radius},${lat},${lon})["artist_name"~"Banksy",i];
      );
      out center tags 250;
    `;
    const data = await runOverpassQuery(query);
    return mapOverpassElements(data, lat, lon, radius);
  }

  // Requête Wikidata légère dédiée à l'Art déco & Art nouveau (style architectural P149, mouvement P135, ou architectes célèbres P84)
  async function fetchWikidataArtDecoNouveau(lat, lon, radiusMeters) {
    const radiusKm = Math.max(0.3, radiusMeters / 1000).toFixed(2);
    const sparql = `
      SELECT DISTINCT ?place ?placeLabel ?placeDescription ?coord ?styleLabel ?image WHERE {
        SERVICE wikibase:around {
          ?place wdt:P625 ?coord .
          bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral .
          bd:serviceParam wikibase:radius "${radiusKm}" .
        }
        {
          VALUES ?style { wd:Q34636 wd:Q173782 wd:Q1295040 }
          ?place wdt:P149 ?style .
        } UNION {
          VALUES ?style { wd:Q34636 wd:Q173782 wd:Q1295040 }
          ?place wdt:P135 ?style .
        } UNION {
          VALUES ?arch {
            wd:Q316437 wd:Q1379274 wd:Q1606024 wd:Q310599 wd:Q465423
            wd:Q214017 wd:Q25328 wd:Q1445834 wd:Q2959994 wd:Q3310781
            wd:Q3386532 wd:Q3438660 wd:Q2831325 wd:Q3261306
          }
          ?place wdt:P84 ?arch .
        }
        OPTIONAL { ?place wdt:P18 ?image . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      LIMIT 400
    `;

    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, {
      headers: { Accept: "application/sparql-results+json" },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error("Wikidata ArtDeco/Nouveau unavailable");

    const json = await res.json();
    const pois = [];
    for (const row of json.results?.bindings || []) {
      const wkt = row.coord?.value;
      const match = wkt && wkt.match(/Point\(([-\d.]+) ([-\d.]+)\)/);
      if (!match) continue;

      const elLon = Number(match[1]);
      const elLat = Number(match[2]);
      const distance = haversineMeters(lat, lon, elLat, elLon);
      if (distance > radiusMeters) continue;

      const qid = row.place?.value?.split("/").pop();
      const name = row.placeLabel?.value || qid;
      const styleLabel = row.styleLabel?.value || "";
      const desc = row.placeDescription?.value || "";

      pois.push({
        id: `wd-${qid}`,
        source: "Wikidata",
        name,
        category: "art_deco_nouveau",
        lat: elLat,
        lon: elLon,
        distance,
        walkMin: Math.max(1, Math.round(distance / WALK_METERS_PER_MIN)),
        wikidata: qid,
        imageUrl: row.image?.value || null,
        subtitle: styleLabel || desc,
        description: desc,
        tags: styleLabel ? { "building:architecture": styleLabel } : {},
        richness: 7 + (row.image ? 1 : 0),
      });
    }
    return pois;
  }

  // Base Mérimée (Monuments Historiques de France) via l'API Tabulaire data.gouv.fr (CORS-compatible)
  const MERIMEE_RESOURCE_ID = "3a52af4a-f9da-4dcc-8110-b07774dfb3bc";

  async function fetchMerimeePOIs(lat, lon, radiusMeters) {
    // Vérifier rapidement si on est dans la zone France métropolitaine
    if (lat < 41.2 || lat > 51.3 || lon < -5.5 || lon > 9.8) {
      return [];
    }

    const revUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&accept-language=fr`;
    const revRes = await fetch(revUrl);
    if (!revRes.ok) return [];
    const rev = await revRes.json();
    if (rev.address?.country_code !== "fr") return [];

    const addr = rev.address || {};
    const city = addr.city || addr.town || addr.village || addr.municipality || "";
    if (!city) return [];

    let communeFilter = city;
    if (/^(Paris|Lyon|Marseille)$/i.test(city) && addr.suburb) {
      const arrMatch = addr.suburb.match(/(\d+(?:er|e))/i);
      if (arrMatch) {
        communeFilter = `${city} ${arrMatch[1]}`;
      }
    }

    const url =
      `https://tabular-api.data.gouv.fr/api/resources/${MERIMEE_RESOURCE_ID}/data/` +
      `?Commune_forme_editoriale__contains=${encodeURIComponent(communeFilter)}&page_size=200`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error("Merimee tabular API unavailable");

    const json = await res.json();
    const pois = [];
    for (const row of json.data || []) {
      const coordStr = row.coordonnees_au_format_WGS84 || "";
      const parts = coordStr.split(",").map((s) => Number(s.trim()));
      if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) continue;

      const [elLat, elLon] = parts;
      const distance = haversineMeters(lat, lon, elLat, elLon);
      if (distance > radiusMeters) continue;

      const rawTitle = row.Titre_editorial_de_la_notice || row.Denomination_de_l_edifice || "Monument historique";
      const address = row.Adresse_forme_editoriale || "";
      const name =
        /^(Immeuble|Maison|Hôtel|Ancien hôtel)$/i.test(rawTitle.trim()) && address
          ? `${rawTitle} — ${address}`
          : rawTitle;

      const hist = row.Historique || "";
      const desc = row.Description_de_l_edifice || "";
      const datation =
        row.Datation_de_l_edifice || row.Siecle_de_campagne_principale_de_construction || "";
      const author = row.Auteur_de_l_edifice || "";
      const persons = row.Personnes_liees_a_l_edifice || "";
      const protection = row.Date_et_typologie_de_la_protection || row.Nature_de_la_protection || "Monument historique";
      const ref = row.Reference || "";

      const fullText = `${name} ${row.Denomination_de_l_edifice || ""} ${author} ${datation} ${hist} ${desc}`.toLowerCase();
      let category = classifyWikipediaPage(name, datation, `${hist} ${desc}`);
      if (persons && category === "architecture") category = "person_house";
      if (/192\d|193\d|190\d|191\d|art déco|art deco|art nouveau|guimard|lavirotte|sauvage|perret|mallet-stevens/i.test(fullText)) {
        if (/art déco|art deco|art nouveau|guimard|lavirotte|sauvage|perret|mallet-stevens/i.test(fullText)) {
          category = "art_deco_nouveau";
        }
      }

      const combinedDesc = [hist, desc].filter(Boolean).join("\n\n");
      const subtitleParts = [datation, protection].filter(Boolean);

      pois.push({
        id: `merimee-${ref || row.__id}`,
        source: "Base Mérimée",
        name,
        category,
        lat: elLat,
        lon: elLon,
        distance,
        walkMin: Math.max(1, Math.round(distance / WALK_METERS_PER_MIN)),
        merimeeUrl: ref ? `https://pop.culture.gouv.fr/notice/merimee/${encodeURIComponent(ref)}` : null,
        subtitle: subtitleParts.join(" · "),
        description: combinedDesc,
        tags: {
          architect: author,
          start_date: datation,
          personnalite: persons,
          heritage: protection,
          "addr:street": address,
        },
        richness: 6 + (combinedDesc ? 2 : 0) + (author ? 1 : 0),
      });
    }
    return pois;
  }

  function classifyOsmTags(tags) {
    if (
      /art.?d[eé]co|art.?nouveau|jugendstil|modernisme|secession/i.test(
        tags["building:architecture"] || ""
      ) ||
      /guimard|lavirotte|sauvage|mallet-stevens|auguste perret/i.test(tags.architect || "") ||
      /art d[eé]co|art nouveau|guimard/i.test(tags.name || "")
    ) {
      return "art_deco_nouveau";
    }
    if (
      tags.street_art ||
      tags.mural ||
      tags.memorial === "mural" ||
      /banksy/i.test(tags.artist_name || tags.name || tags.description || "") ||
      /mural|graffiti|street_art|installation|painting/i.test(tags.artwork_type || "") ||
      /\bmurals?\b|fresque|street art|graffiti/i.test(`${tags.name || ""} ${tags.description || ""}`)
    ) {
      return "street_art";
    }
    if (
      tags.tourism === "museum" ||
      tags.tourism === "gallery" ||
      tags.amenity === "theatre" ||
      tags.amenity === "arts_centre"
    ) {
      return "museum";
    }
    if (/^(archaeological_site|ruins|roman_road|tumulus)$/.test(tags.historic || "")) {
      return "archaeology";
    }
    if (
      /^(lighthouse|windmill|watermill)$/.test(tags.man_made || "") ||
      /^(railway_station|aqueduct|industrial|mine|mill)$/.test(tags.historic || "")
    ) {
      return "industrial";
    }
    if (
      tags.amenity === "place_of_worship" ||
      /^(church|cathedral|chapel|abbey|basilica|synagogue|mosque)$/.test(tags.building || "")
    ) {
      return "church";
    }
    if (tags.amenity === "fountain") return "fountain";
    if (
      /^(plaque|blue_plaque|stolpersteine)$/.test(tags.memorial || "") ||
      (tags.tourism === "information" && tags.information === "board")
    ) {
      return "memory_plaque";
    }
    if (
      tags["subject:wikidata"] ||
      (tags.name && /maison de |maison natal|atelier de /i.test(tags.name))
    ) {
      return "person_house";
    }
    if (tags.tourism === "viewpoint" || tags.leisure === "park") return "viewpoint";
    if (
      tags["building:architecture"] ||
      tags.heritage ||
      /^(castle|manor|palace|building)$/.test(tags.historic || "")
    ) {
      return "architecture";
    }
    return "monument";
  }

  function inferOsmFallbackName(tags) {
    if (tags.street_art || tags.mural || tags.artwork_type === "mural" || tags.artwork_type === "graffiti") {
      return tags.artist_name ? `Œuvre de ${tags.artist_name}` : "Œuvre de street art";
    }
    if (tags["building:architecture"]) {
      const addr = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
      const style = tags["building:architecture"].replace(/_/g, " ");
      return addr ? `Immeuble (${style}) — ${addr}` : `Immeuble (${style})`;
    }
    if (tags.amenity === "fountain") return "Fontaine";
    if (tags.tourism === "viewpoint") return "Point de vue";
    if (tags.memorial === "plaque") return "Plaque commémorative";
    return null;
  }

  function buildOsmSubtitle(tags) {
    const parts = [];
    if (tags["building:architecture"]) parts.push(`Style : ${tags["building:architecture"]}`);
    if (tags.start_date) parts.push(`Date : ${tags.start_date}`);
    if (tags.architect) parts.push(`Architecte : ${tags.architect}`);
    if (tags["heritage:operator"] || tags.heritage) parts.push("Patrimoine protégé");
    return parts.join(" · ");
  }

  // Requête Wikipédia GeoSearch : rapide, CORS-compatible, avec résumé et photo
  async function fetchWikipediaGeoPOIs(lat, lon, radiusMeters, lang = "fr") {
    const gsRadius = Math.min(Math.max(Math.round(radiusMeters), 200), 10000);
    const url =
      `https://${lang}.wikipedia.org/w/api.php?action=query` +
      `&generator=geosearch&ggscoord=${lat}|${lon}&ggsradius=${gsRadius}&ggslimit=250` +
      `&prop=coordinates|pageimages|extracts|description|pageprops` +
      `&colimit=max&pilimit=max&exlimit=max&exintro=1&explaintext=1&exsentences=4` +
      `&piprop=thumbnail&pithumbsize=900` +
      `&format=json&origin=*`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`Wikipedia (${lang}) GeoSearch unavailable`);

    const json = await res.json();
    const pages = Object.values(json.query?.pages || {});
    const pois = [];

    for (const page of pages) {
      const coord = page.coordinates?.[0];
      if (!coord) continue;
      const distance = haversineMeters(lat, lon, coord.lat, coord.lon);
      if (distance > radiusMeters) continue;

      const title = page.title || "";
      const desc = page.description || "";
      const extract = page.extract || "";
      const category = classifyWikipediaPage(title, desc, extract);

      // Exclure les rues, quartiers et communes banals sans intérêt patrimonial spécifique
      const isPlainStreetOrArea =
        /^(voie |rue |avenue |boulevard |impasse |passage |allée |quai |place |street in |road in |square in |quartier |commune |canton |arrondissement )/i.test(
          desc
        ) ||
        /^(rue |avenue |boulevard |impasse |allée |quai )/i.test(title);
      if (isPlainStreetOrArea && category === "architecture") continue;

      const qid = page.pageprops?.wikibase_item || null;
      const langBonus = lang === "fr" ? 2 : 0;

      pois.push({
        id: `wiki-${lang}-${page.pageid}`,
        source: `Wikipédia (${lang.toUpperCase()})`,
        lang,
        name: title,
        category,
        lat: coord.lat,
        lon: coord.lon,
        distance,
        walkMin: Math.max(1, Math.round(distance / WALK_METERS_PER_MIN)),
        wikidata: qid,
        wikipediaUrl: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
        imageUrl: page.thumbnail?.source || null,
        subtitle: desc,
        description: extract,
        tags: {},
        richness: 5 + langBonus + (extract ? 2 : 0) + (page.thumbnail?.source ? 1 : 0),
      });
    }
    return pois;
  }

  function matchCategoryKeywords(text) {
    if (/art déco|art deco|art nouveau|hector guimard|guimard|lavirotte|henri sauvage|mallet-stevens|auguste perret|jugendstil|sécession|majorelle|castel béranger|style nouille|modern style/.test(text)) {
      return "art_deco_nouveau";
    }
    if (/street art|fresque murale|art urbain|graffiti|mural|banksy|peinture murale/.test(text)) {
      return "street_art";
    }
    if (/archéologique|archaeological|vestige|ruines|ruins|thermes|amphithéâtre|oppidum|dolmen|menhir|mégalithe/.test(text)) {
      return "archaeology";
    }
    if (/moulin|windmill|phare|lighthouse|viaduc|ancienne gare|manufacture|patrimoine industriel|écluse|haut fourneau|aqueduc/.test(text)) {
      return "industrial";
    }
    if (/plaque commémorative|stolperstein/.test(text)) {
      return "memory_plaque";
    }
    if (/musée|museum|galerie|gallery|théâtre|theater|opéra|opera|bibliothèque|library|conservatoire|pinacothèque|palais de la découverte|grand palais|petit palais/.test(text)) {
      return "museum";
    }
    if (/église|church|cathédrale|cathedral|chapelle|chapel|abbaye|abbey|basilique|basilica|synagogue|mosquée|mosque|temple|couvent|kirche/.test(text)) {
      return "church";
    }
    if (/fontaine|fountain|brunnen|bassin|lavoir/.test(text)) {
      return "fountain";
    }
    if (/parc |park |jardin |garden |square |belvédère|point de vue|viewpoint|panorama|promenade|baie |bay /.test(text)) {
      return "viewpoint";
    }
    if (
      /maison natal|maison de |maison où |a vécu|vécut|atelier de |résidence de |né à |née à |birthplace|lived in|exil/.test(
        text
      )
    ) {
      return "person_house";
    }
    if (/statue|monument|mémorial|memorial|obélisque|colonne|arc de|stèle|tombe|cimetière|cemetery/.test(text)) {
      return "monument";
    }
    return null;
  }

  function classifyWikipediaPage(title, desc, extract) {
    const allText = `${title} ${desc} ${extract}`.toLowerCase();
    if (/art déco|art deco|art nouveau|hector guimard|lavirotte|jugendstil|sécession|majorelle/.test(allText)) {
      return "art_deco_nouveau";
    }
    if (/banksy|street art|graffiti|fresque murale|art urbain|\bmurals?\b/.test(allText)) {
      return "street_art";
    }
    const head = `${title} ${desc}`.toLowerCase();
    return (
      matchCategoryKeywords(head) ||
      matchCategoryKeywords((extract || "").toLowerCase()) ||
      "architecture"
    );
  }

  function deduplicatePOIs(list) {
    const byKey = new Map();
    for (const item of list) {
      const normName = item.name.toLowerCase().replace(/[^a-z0-9]/g, "");
      const key = item.wikidata || `${normName}-${Math.round(item.lat * 2000)}-${Math.round(item.lon * 2000)}`;
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, item);
      } else {
        // Fusionner OSM + Wikipédia pour garder la meilleure catégorie et les textes/images
        const preferSpecializedCat =
          (item.source === "Wikidata" && item.category === "art_deco_nouveau") ||
          (item.source === "OpenStreetMap" &&
            [
              "museum",
              "church",
              "fountain",
              "art_deco_nouveau",
              "street_art",
              "industrial",
              "archaeology",
              "memory_plaque",
            ].includes(item.category));
        byKey.set(key, {
          ...existing,
          ...item,
          category: preferSpecializedCat ? item.category : existing.category,
          description: item.description || existing.description,
          subtitle: item.subtitle || existing.subtitle,
          imageUrl: item.imageUrl || existing.imageUrl,
          wikipediaUrl: item.wikipediaUrl || existing.wikipediaUrl,
          tags: { ...existing.tags, ...item.tags },
          richness: Math.max(existing.richness, item.richness) + 1,
        });
      }
    }
    return Array.from(byKey.values());
  }

  // --- Rendu Liste & Carte ---
  function renderResults() {
    const filtered = state.pois.filter((p) => state.activeCategories.has(p.category));

    filtered.sort((a, b) => {
      if (state.sortBy === "category") {
        return a.category.localeCompare(b.category) || a.distance - b.distance;
      }
      if (state.sortBy === "richness") {
        return b.richness - a.richness || a.distance - b.distance;
      }
      return a.distance - b.distance;
    });

    resultsCount.textContent =
      filtered.length <= 1
        ? `${filtered.length} curiosité trouvée`
        : `${filtered.length} curiosités trouvées`;

    renderList(filtered);
    renderMarkers(filtered);
  }

  function renderList(items) {
    poiListEl.replaceChildren();

    if (!items.length) {
      const li = document.createElement("li");
      li.className = "empty-state";
      const p1 = document.createElement("p");
      p1.textContent =
        state.lat === null
          ? "Aucune recherche lancée pour le moment."
          : "Aucune curiosité trouvée avec ces filtres.";
      const p2 = document.createElement("p");
      p2.className = "muted";
      p2.textContent =
        state.lat === null
          ? "Activez votre position ou sélectionnez une ville de démo."
          : "Essayez d'augmenter la distance à pied ou de cocher plus de catégories.";
      li.append(p1, p2);
      poiListEl.appendChild(li);
      return;
    }

    for (const poi of items) {
      const cat = getCategoryMeta(poi.category);
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "poi-card";
      btn.addEventListener("click", () => openDetail(poi));

      const icon = document.createElement("span");
      icon.className = "poi-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = cat.icon;

      const body = document.createElement("div");
      body.className = "poi-body";

      const titleRow = document.createElement("div");
      titleRow.className = "poi-title-row";

      const title = document.createElement("h3");
      title.className = "poi-title";
      title.textContent = poi.name;

      const dist = document.createElement("span");
      dist.className = "poi-dist";
      dist.textContent = `${poi.walkMin} min · ${Math.round(poi.distance)} m`;

      titleRow.append(title, dist);

      const meta = document.createElement("p");
      meta.className = "poi-meta";
      meta.textContent = poi.subtitle ? `${cat.label} — ${poi.subtitle}` : cat.label;

      body.append(titleRow, meta);
      btn.append(icon, body);
      li.appendChild(btn);
      poiListEl.appendChild(li);
    }
  }

  function renderMarkers(items) {
    if (!state.poiLayer) return;
    state.poiLayer.clearLayers();

    for (const poi of items) {
      const cat = getCategoryMeta(poi.category);
      const markerIcon = L.divIcon({
        className: "custom-poi-marker",
        html: `<div style="background:${cat.color};color:#fff;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);font-size:15px;">${cat.icon}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([poi.lat, poi.lon], { icon: markerIcon }).addTo(state.poiLayer);
      marker.bindTooltip(`${poi.name} (${poi.walkMin} min)`, { direction: "top" });
      marker.on("click", () => openDetail(poi));
    }
  }

  // --- Page / Modale Détaillée ---
  async function openDetail(poi) {
    state.currentPoi = poi;
    stopSpeaking();

    const cat = getCategoryMeta(poi.category);
    detailCategoryBadge.textContent = `${cat.icon} ${cat.label}`;
    detailDistanceBadge.textContent = `🚶 ${poi.walkMin} min (${Math.round(poi.distance)} m)`;
    detailTitle.textContent = poi.name;
    detailSubtitle.textContent = poi.subtitle || "";
    detailHero.classList.add("hidden");
    detailImage.removeAttribute("src");
    detailImage.alt = poi.name;

    renderFacts(poi);
    if (poi.description) {
      detailDescription.textContent = poi.description;
      detailDescriptionBox.classList.remove("hidden");
    } else {
      detailDescription.textContent = "";
      detailDescriptionBox.classList.add("hidden");
    }

    btnDirections.href = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${state.lat}%2C${state.lon}%3B${poi.lat}%2C${poi.lon}`;

    renderDetailLinks(poi, null);
    detailDialog.showModal();

    // Enrichissement dynamique via Wikipédia / Wikidata
    const enriched = await fetchEnrichedDetails(poi);
    if (state.currentPoi?.id !== poi.id) return;

    if (enriched.extract) {
      detailDescription.textContent = enriched.extract;
      detailDescriptionBox.classList.remove("hidden");
    } else if (!poi.description) {
      detailDescription.textContent = "";
      detailDescriptionBox.classList.add("hidden");
    }

    if (enriched.imageUrl) {
      detailImage.src = enriched.imageUrl;
      detailHero.classList.remove("hidden");
    }

    renderDetailLinks(poi, enriched.wikipediaUrl);
  }

  function renderFacts(poi) {
    detailFacts.replaceChildren();
    const t = poi.tags || {};
    const entries = [];
    if (t.personnalite) entries.push(["Personnalité", t.personnalite]);
    if (t.lien) entries.push(["Lien historique", t.lien]);
    if (t.architect) entries.push(["Architecte", t.architect]);
    if (t.start_date) entries.push(["Construction", t.start_date]);
    if (t["building:architecture"]) entries.push(["Style", t["building:architecture"]]);
    if (t.heritage || t["heritage:operator"]) {
      entries.push(["Protection", t["heritage:operator"] || "Patrimoine classé"]);
    }
    if (t["addr:street"]) {
      entries.push([
        "Adresse",
        [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "),
      ]);
    }
    if (t.opening_hours) entries.push(["Horaires", t.opening_hours]);

    for (const [label, value] of entries) {
      const box = document.createElement("div");
      box.className = "fact-item";
      const lbl = document.createElement("span");
      lbl.className = "fact-label";
      lbl.textContent = label;
      const val = document.createElement("strong");
      val.textContent = value;
      box.append(lbl, val);
      detailFacts.appendChild(box);
    }
  }

  function renderDetailLinks(poi, resolvedWikiUrl) {
    detailLinks.replaceChildren();
    const wikiUrl = resolvedWikiUrl || poi.wikipediaUrl;
    if (wikiUrl) {
      detailLinks.appendChild(createExternalLink("📖 Lire sur Wikipédia", wikiUrl));
    }
    if (poi.wikidata) {
      detailLinks.appendChild(
        createExternalLink("🔗 Fiche Wikidata", `https://www.wikidata.org/wiki/${poi.wikidata}`)
      );
    }
    if (poi.merimeeUrl) {
      detailLinks.appendChild(
        createExternalLink("🏛️ Base Mérimée (POP)", poi.merimeeUrl)
      );
    }
    detailLinks.appendChild(
      createExternalLink(
        "🗺️ Voir sur OpenStreetMap",
        `https://www.openstreetmap.org/?mlat=${poi.lat}&mlon=${poi.lon}#map=18/${poi.lat}/${poi.lon}`
      )
    );
  }

  function createExternalLink(label, href) {
    const a = document.createElement("a");
    a.className = "btn btn-secondary";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    return a;
  }

  async function fetchEnrichedDetails(poi) {
    let wikiTitle = null;
    let lang = "fr";
    let imageUrl = poi.imageUrl || null;
    let wikipediaUrl = poi.wikipediaUrl || null;

    if (poi.wikipedia && poi.wikipedia.includes(":")) {
      const [wLang, ...rest] = poi.wikipedia.split(":");
      lang = wLang;
      wikiTitle = rest.join(":");
    } else if (wikipediaUrl) {
      const m = wikipediaUrl.match(/https?:\/\/([a-z-]+)\.wikipedia\.org\/wiki\/(.+)$/);
      if (m) {
        lang = m[1];
        wikiTitle = decodeURIComponent(m[2]);
      }
    }

    // Si on a un QID Wikidata mais pas encore de titre Wikipédia, on le résout
    if (!wikiTitle && poi.wikidata) {
      try {
        const wdUrl = `https://www.wikidata.org/wiki/Special:EntityData/${poi.wikidata}.json`;
        const res = await fetch(wdUrl);
        if (res.ok) {
          const data = await res.json();
          const entity = data.entities?.[poi.wikidata];
          const frSite = entity?.sitelinks?.frwiki;
          const enSite = entity?.sitelinks?.enwiki;
          if (frSite) {
            lang = "fr";
            wikiTitle = frSite.title;
          } else if (enSite) {
            lang = "en";
            wikiTitle = enSite.title;
          }
          if (!imageUrl && entity?.claims?.P18?.[0]?.mainsnak?.datavalue?.value) {
            const fileName = entity.claims.P18[0].mainsnak.datavalue.value;
            imageUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(
              fileName
            )}?width=900`;
          }
        }
      } catch {
        // Ignorer si indisponible
      }
    }

    if (wikiTitle) {
      try {
        const summaryUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
          wikiTitle
        )}`;
        const res = await fetch(summaryUrl);
        if (res.ok) {
          const data = await res.json();
          return {
            extract: data.extract || poi.description || "",
            imageUrl: data.originalimage?.source || data.thumbnail?.source || imageUrl,
            wikipediaUrl: data.content_urls?.desktop?.page || wikipediaUrl,
          };
        }
      } catch {
        // Ignorer si indisponible
      }
    }

    return { extract: poi.description || "", imageUrl, wikipediaUrl };
  }

  function closeDetail() {
    stopSpeaking();
    detailDialog.close();
  }

  function toggleSpeak() {
    if (!("speechSynthesis" in window)) return;
    if (state.isSpeaking) {
      stopSpeaking();
      return;
    }
    const text = `${detailTitle.textContent}. ${detailDescription.textContent}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.onend = () => {
      state.isSpeaking = false;
      btnSpeak.textContent = "🔊 Écouter";
    };
    state.isSpeaking = true;
    btnSpeak.textContent = "⏹️ Stop";
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    state.isSpeaking = false;
    btnSpeak.textContent = "🔊 Écouter";
  }

  // --- Utilitaires ---
  function getCategoryMeta(id) {
    return CATEGORIES.find((c) => c.id === id) || CATEGORIES[3];
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  init();
})();
