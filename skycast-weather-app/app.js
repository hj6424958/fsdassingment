(() => {
  "use strict";

  const STORAGE_KEYS = {
    unit: "skycast_unit",
    favorites: "skycast_favorites",
    lastCity: "skycast_last_city",
  };

  const DEFAULT_CITY = {
    name: "New Delhi",
    admin1: "Delhi",
    country: "India",
    country_code: "IN",
    latitude: 28.6139,
    longitude: 77.209,
    timezone: "Asia/Kolkata",
  };

  const DEFAULT_FAVORITES = [
    DEFAULT_CITY,
    {
      name: "London",
      admin1: "England",
      country: "United Kingdom",
      country_code: "GB",
      latitude: 51.5072,
      longitude: -0.1276,
      timezone: "Europe/London",
    },
    {
      name: "Tokyo",
      admin1: "Tokyo",
      country: "Japan",
      country_code: "JP",
      latitude: 35.6762,
      longitude: 139.6503,
      timezone: "Asia/Tokyo",
    },
    {
      name: "New York",
      admin1: "New York",
      country: "United States",
      country_code: "US",
      latitude: 40.7128,
      longitude: -74.006,
      timezone: "America/New_York",
    },
  ];

  // State
  const state = {
    unit: loadUnit(),
    favorites: loadFavorites(),
    city: loadLastCity() || DEFAULT_CITY,
    weather: null,
    airQuality: null,
    chartMetric: "temp", // "temp" | "precip" | "wind"
    activeHourIndex: 0,
    searchResults: [],
    highlightedResult: -1,
    searchTimer: null,
    activeController: null,
    lastTheme: "",
    hourlySlice: [],
  };

  // DOM References
  const el = {
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    searchResults: document.getElementById("searchResults"),
    locateBtn: document.getElementById("locateBtn"),
    refreshBtn: document.getElementById("refreshBtn"),
    unitC: document.getElementById("unitC"),
    unitF: document.getElementById("unitF"),
    favoritesList: document.getElementById("favoritesList"),
    favoriteToggleBtn: document.getElementById("favoriteToggleBtn"),
    alertBanner: document.getElementById("alertBanner"),
    alertMessage: document.getElementById("alertMessage"),
    retryBtn: document.getElementById("retryBtn"),
    dismissAlertBtn: document.getElementById("dismissAlertBtn"),
    loadingState: document.getElementById("loadingState"),
    dashboard: document.getElementById("dashboard"),
    cityName: document.getElementById("cityName"),
    regionMeta: document.getElementById("regionMeta"),
    localTime: document.getElementById("localTime"),
    updatedAt: document.getElementById("updatedAt"),
    currentIcon: document.getElementById("currentIcon"),
    currentTemp: document.getElementById("currentTemp"),
    currentUnit: document.getElementById("currentUnit"),
    currentCondition: document.getElementById("currentCondition"),
    feelsLike: document.getElementById("feelsLike"),
    tempHigh: document.getElementById("tempHigh"),
    tempLow: document.getElementById("tempLow"),
    currentPrecipChance: document.getElementById("currentPrecipChance"),
    quickWind: document.getElementById("quickWind"),
    quickWindDir: document.getElementById("quickWindDir"),
    quickHumidity: document.getElementById("quickHumidity"),
    quickDewPoint: document.getElementById("quickDewPoint"),
    quickAqi: document.getElementById("quickAqi"),
    quickAqiLabel: document.getElementById("quickAqiLabel"),
    quickUv: document.getElementById("quickUv"),
    quickUvLabel: document.getElementById("quickUvLabel"),
    hourlyInsight: document.getElementById("hourlyInsight"),
    hourlyChart: document.getElementById("hourlyChart"),
    hourlyChartWrap: document.getElementById("hourlyChartWrap"),
    chartTooltip: document.getElementById("chartTooltip"),
    hourlyStrip: document.getElementById("hourlyStrip"),
    dailyList: document.getElementById("dailyList"),
    sunArcSvg: document.getElementById("sunArcSvg"),
    daylightDuration: document.getElementById("daylightDuration"),
    sunriseTime: document.getElementById("sunriseTime"),
    sunsetTime: document.getElementById("sunsetTime"),
    aqiBadge: document.getElementById("aqiBadge"),
    aqiValue: document.getElementById("aqiValue"),
    aqiBar: document.getElementById("aqiBar"),
    aqiDetail: document.getElementById("aqiDetail"),
    uvBadge: document.getElementById("uvBadge"),
    uvValue: document.getElementById("uvValue"),
    uvBar: document.getElementById("uvBar"),
    uvAdvice: document.getElementById("uvAdvice"),
    windCardinal: document.getElementById("windCardinal"),
    windSpeed: document.getElementById("windSpeed"),
    windUnit: document.getElementById("windUnit"),
    windGust: document.getElementById("windGust"),
    compassArrow: document.getElementById("compassArrow"),
    pressureBadge: document.getElementById("pressureBadge"),
    pressureValue: document.getElementById("pressureValue"),
    pressureNote: document.getElementById("pressureNote"),
    visibilityBadge: document.getElementById("visibilityBadge"),
    visibilityValue: document.getElementById("visibilityValue"),
    visibilityUnit: document.getElementById("visibilityUnit"),
    cloudCoverNote: document.getElementById("cloudCoverNote"),
    skyStars: document.getElementById("skyStars"),
    skyClouds: document.getElementById("skyClouds"),
    skyParticles: document.getElementById("skyParticles"),
  };

  // Weather code lookup (WMO standard)
  const WMO = {
    0: { label: "Clear sky", icon: "sun", theme: "clear" },
    1: { label: "Mainly clear", icon: "partly", theme: "clear" },
    2: { label: "Partly cloudy", icon: "partly", theme: "cloudy" },
    3: { label: "Overcast", icon: "cloud", theme: "cloudy" },
    45: { label: "Foggy", icon: "fog", theme: "fog" },
    48: { label: "Depositing rime fog", icon: "fog", theme: "fog" },
    51: { label: "Light drizzle", icon: "drizzle", theme: "rain" },
    53: { label: "Moderate drizzle", icon: "drizzle", theme: "rain" },
    55: { label: "Dense drizzle", icon: "rain", theme: "rain" },
    56: { label: "Light freezing drizzle", icon: "rain", theme: "rain" },
    57: { label: "Dense freezing drizzle", icon: "rain", theme: "rain" },
    61: { label: "Slight rain", icon: "drizzle", theme: "rain" },
    63: { label: "Moderate rain", icon: "rain", theme: "rain" },
    65: { label: "Heavy rain", icon: "heavy-rain", theme: "rain" },
    66: { label: "Freezing rain", icon: "rain", theme: "rain" },
    67: { label: "Heavy freezing rain", icon: "heavy-rain", theme: "rain" },
    71: { label: "Slight snowfall", icon: "snow", theme: "snow" },
    73: { label: "Moderate snowfall", icon: "snow", theme: "snow" },
    75: { label: "Heavy snowfall", icon: "snow", theme: "snow" },
    77: { label: "Snow grains", icon: "snow", theme: "snow" },
    80: { label: "Light rain showers", icon: "drizzle", theme: "rain" },
    81: { label: "Moderate rain showers", icon: "rain", theme: "rain" },
    82: { label: "Violent rain showers", icon: "heavy-rain", theme: "storm" },
    85: { label: "Slight snow showers", icon: "snow", theme: "snow" },
    86: { label: "Heavy snow showers", icon: "snow", theme: "snow" },
    95: { label: "Thunderstorm", icon: "storm", theme: "storm" },
    96: { label: "Thunderstorm with hail", icon: "storm", theme: "storm" },
    99: { label: "Severe thunderstorm", icon: "storm", theme: "storm" },
  };

  function getWeatherMeta(code, isDay = 1) {
    const info = WMO[code] || { label: "Variable conditions", icon: "partly", theme: "cloudy" };
    let theme = "theme-cloudy";
    if (info.theme === "clear") theme = isDay ? "theme-clear-day" : "theme-clear-night";
    else if (info.theme === "cloudy") theme = isDay ? "theme-cloudy" : "theme-clear-night";
    else if (info.theme === "rain") theme = "theme-rain";
    else if (info.theme === "snow") theme = "theme-snow";
    else if (info.theme === "storm") theme = "theme-storm";
    else if (info.theme === "fog") theme = "theme-fog";
    return { ...info, themeClass: theme };
  }

  function getWeatherIconSvg(iconName, isDay = 1) {
    const cloudPath = `<path d="M16 44h28a9 9 0 0 0 1.4-17.88A12.5 12.5 0 0 0 21.8 23.6a8.8 8.8 0 0 0-5.8 20.4Z" fill="#e2e8f0" stroke="#ffffff" stroke-opacity=".55" stroke-width="1"/>`;
    const darkCloudPath = `<path d="M16 42h28a9 9 0 0 0 1.4-17.88A12.5 12.5 0 0 0 21.8 21.6a8.8 8.8 0 0 0-5.8 20.4Z" fill="#94a3b8" stroke="#cbd5e1" stroke-opacity=".4" stroke-width="1"/>`;

    switch (iconName) {
      case "sun":
        if (!isDay) {
          return `<svg viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="20" fill="#cbd5e1" opacity="0.16"/>
            <path d="M40.5 17a15.5 15.5 0 1 0 9.5 27.6A16 16 0 0 1 40.5 17Z" fill="#f8fafc"/>
            <circle cx="48" cy="20" r="2" fill="#fde047"/>
            <circle cx="52" cy="28" r="1.4" fill="#fef08a"/>
          </svg>`;
        }
        return `<svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="18" fill="#fde047" opacity="0.22"/>
          <circle cx="32" cy="32" r="12" fill="#fde047"/>
          <g stroke="#fbbf24" stroke-width="3.2" stroke-linecap="round">
            <line x1="32" y1="8" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="56"/>
            <line x1="8" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="56" y2="32"/>
            <line x1="15" y1="15" x2="19.5" y2="19.5"/><line x1="44.5" y1="44.5" x2="49" y2="49"/>
            <line x1="49" y1="15" x2="44.5" y2="19.5"/><line x1="19.5" y1="44.5" x2="15" y2="49"/>
          </g>
        </svg>`;
      case "partly":
        if (!isDay) {
          return `<svg viewBox="0 0 64 64" fill="none">
            <path d="M41 11a11 11 0 1 0 7 19.6A11.5 11.5 0 0 1 41 11Z" fill="#e2e8f0"/>
            ${cloudPath}
          </svg>`;
        }
        return `<svg viewBox="0 0 64 64" fill="none">
          <circle cx="40" cy="22" r="10.5" fill="#fde047"/>
          <g stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round">
            <line x1="40" y1="6" x2="40" y2="9"/><line x1="54" y1="22" x2="57" y2="22"/>
            <line x1="50" y1="12" x2="52" y2="10"/><line x1="30" y1="12" x2="28" y2="10"/>
          </g>
          ${cloudPath}
        </svg>`;
      case "cloud":
        return `<svg viewBox="0 0 64 64" fill="none">
          <path d="M24 38h22a7.5 7.5 0 0 0 1.2-14.9A10.5 10.5 0 0 0 28 21a7.3 7.3 0 0 0-4 17Z" fill="#94a3b8" opacity=".65"/>
          ${cloudPath}
        </svg>`;
      case "fog":
        return `<svg viewBox="0 0 64 64" fill="none">
          <path d="M16 36h28a8.5 8.5 0 0 0 1.3-16.9A11.5 11.5 0 0 0 23 17a8 8 0 0 0-7 19Z" fill="#cbd5e1"/>
          <g stroke="#e2e8f0" stroke-width="3.2" stroke-linecap="round">
            <line x1="14" y1="44" x2="50" y2="44"/>
            <line x1="19" y1="51" x2="45" y2="51" opacity=".75"/>
          </g>
        </svg>`;
      case "drizzle":
        return `<svg viewBox="0 0 64 64" fill="none">
          ${cloudPath}
          <g stroke="#38bdf8" stroke-width="3" stroke-linecap="round">
            <line x1="24" y1="48" x2="22" y2="54"/>
            <line x1="34" y1="48" x2="32" y2="54"/>
            <line x1="44" y1="48" x2="42" y2="54"/>
          </g>
        </svg>`;
      case "rain":
        return `<svg viewBox="0 0 64 64" fill="none">
          ${darkCloudPath}
          <g stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round">
            <line x1="22" y1="46" x2="18" y2="56"/>
            <line x1="32" y1="46" x2="28" y2="56"/>
            <line x1="42" y1="46" x2="38" y2="56"/>
          </g>
        </svg>`;
      case "heavy-rain":
        return `<svg viewBox="0 0 64 64" fill="none">
          ${darkCloudPath}
          <g stroke="#0ea5e9" stroke-width="3.2" stroke-linecap="round">
            <line x1="19" y1="46" x2="14" y2="57"/>
            <line x1="28" y1="46" x2="23" y2="57"/>
            <line x1="37" y1="46" x2="32" y2="57"/>
            <line x1="46" y1="46" x2="41" y2="57"/>
          </g>
        </svg>`;
      case "snow":
        return `<svg viewBox="0 0 64 64" fill="none">
          ${cloudPath}
          <g fill="#e0f2fe">
            <circle cx="22" cy="50" r="3"/>
            <circle cx="32" cy="54" r="3"/>
            <circle cx="42" cy="50" r="3"/>
          </g>
        </svg>`;
      case "storm":
        return `<svg viewBox="0 0 64 64" fill="none">
          ${darkCloudPath}
          <path d="M35 42 26 53h6l-2 9 11-12h-6l3-8h-3Z" fill="#fde047" stroke="#f59e0b" stroke-width="0.8" stroke-linejoin="round"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 64 64" fill="none">${cloudPath}</svg>`;
    }
  }

  // Storage helpers
  function loadUnit() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.unit);
      return saved === "f" ? "f" : "c";
    } catch {
      return "c";
    }
  }

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.favorites);
      if (!raw) return [...DEFAULT_FAVORITES];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...DEFAULT_FAVORITES];
    } catch {
      return [...DEFAULT_FAVORITES];
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(state.favorites));
    } catch {
      // ignore storage errors
    }
  }

  function loadLastCity() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.lastCity);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveLastCity(city) {
    try {
      localStorage.setItem(STORAGE_KEYS.lastCity, JSON.stringify(city));
    } catch {
      // ignore
    }
  }

  // Formatting & Unit conversions
  function formatTemp(celsius, showUnit = false) {
    if (celsius == null || Number.isNaN(celsius)) return "—";
    const value = state.unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
    const rounded = Math.round(value);
    return showUnit ? `${rounded}°${state.unit.toUpperCase()}` : `${rounded}`;
  }

  function formatWind(kmh, withUnit = true) {
    if (kmh == null || Number.isNaN(kmh)) return "—";
    const val = state.unit === "f" ? kmh * 0.621371 : kmh;
    const unit = state.unit === "f" ? "mph" : "km/h";
    return withUnit ? `${Math.round(val)} ${unit}` : `${Math.round(val)}`;
  }

  function formatVisibility(meters) {
    if (meters == null || Number.isNaN(meters)) return { value: "—", unit: "km" };
    if (state.unit === "f") {
      return { value: (meters / 1609.34).toFixed(1), unit: "mi" };
    }
    return { value: (meters / 1000).toFixed(1), unit: "km" };
  }

  function formatPrecip(mm) {
    if (mm == null || Number.isNaN(mm)) return "0 mm";
    if (state.unit === "f") {
      return `${(mm / 25.4).toFixed(2)} in`;
    }
    return `${Number(mm).toFixed(1)} mm`;
  }

  function degToCardinal(deg) {
    if (deg == null || Number.isNaN(deg)) return "—";
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  }

  function getAqiInfo(aqi) {
    if (aqi == null || Number.isNaN(aqi)) return { label: "N/A", color: "#94a3b8" };
    if (aqi <= 50) return { label: "Good", color: "#4ade80" };
    if (aqi <= 100) return { label: "Moderate", color: "#facc15" };
    if (aqi <= 150) return { label: "Sensitive", color: "#fb923c" };
    if (aqi <= 200) return { label: "Unhealthy", color: "#f87171" };
    if (aqi <= 300) return { label: "Very Poor", color: "#c084fc" };
    return { label: "Hazardous", color: "#f43f5e" };
  }

  function getUvInfo(uv) {
    if (uv == null || Number.isNaN(uv)) return { label: "Low", advice: "Minimal sun protection needed." };
    if (uv < 3) return { label: "Low", advice: "Safe for most outdoor activities." };
    if (uv < 6) return { label: "Moderate", advice: "Wear sunglasses and SPF 30+ sunscreen." };
    if (uv < 8) return { label: "High", advice: "Seek shade during midday hours." };
    if (uv < 11) return { label: "Very High", advice: "Limit direct sun; reapply SPF 50+." };
    return { label: "Extreme", advice: "Avoid unprotected midday exposure." };
  }

  function getPressureInfo(hpa) {
    if (hpa == null) return { label: "—", note: "Mean sea-level pressure" };
    if (hpa >= 1020) return { label: "High", note: "Often signals calm, settled skies" };
    if (hpa >= 1005) return { label: "Normal", note: "Typical balanced atmospheric pressure" };
    return { label: "Low", note: "Can bring clouds, wind, or rain" };
  }

  function cityKey(city) {
    return `${Number(city.latitude).toFixed(2)},${Number(city.longitude).toFixed(2)}`;
  }

  function isFavorite(city) {
    const key = cityKey(city);
    return state.favorites.some((fav) => cityKey(fav) === key);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseIsoDateTime(str) {
    // Format from Open-Meteo with timezone param: "YYYY-MM-DDTHH:MM"
    const [datePart, timePart = "00:00"] = str.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    return { year, month, day, hour, minute, datePart };
  }

  function formatHourLabel(isoStr, isFirst) {
    if (isFirst) return "Now";
    const { hour } = parseIsoDateTime(isoStr);
    const suffix = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    return `${h12} ${suffix}`;
  }

  function formatTimeOnly(isoStr) {
    if (!isoStr) return "—";
    const { hour, minute } = parseIsoDateTime(isoStr);
    const suffix = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    return `${h12}:${String(minute).padStart(2, "0")} ${suffix}`;
  }

  function formatWeekday(dateStr, index) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dateLabel = dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    if (index === 0) return { name: "Today", date: dateLabel };
    const name = dt.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
    return { name, date: dateLabel };
  }

  // Alerts
  function showAlert(message, type = "error", showRetry = false) {
    el.alertMessage.textContent = message;
    el.alertBanner.classList.remove("hidden", "info");
    if (type === "info") el.alertBanner.classList.add("info");
    el.retryBtn.classList.toggle("hidden", !showRetry);
  }

  function hideAlert() {
    el.alertBanner.classList.add("hidden");
  }

  // Atmospheric backdrop effects
  function updateAtmosphere(themeClass) {
    if (state.lastTheme === themeClass) return;
    state.lastTheme = themeClass;
    document.body.className = themeClass;

    // Stars (clear night)
    el.skyStars.innerHTML = "";
    if (themeClass === "theme-clear-night") {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 48; i++) {
        const s = document.createElement("span");
        s.className = "star";
        const size = (Math.random() * 2 + 1).toFixed(1);
        s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 65}%;width:${size}px;height:${size}px;--dur:${(2.5 + Math.random() * 4).toFixed(1)}s;--delay:${(Math.random() * 3).toFixed(1)}s;`;
        frag.appendChild(s);
      }
      el.skyStars.appendChild(frag);
    }

    // Soft clouds
    el.skyClouds.innerHTML = "";
    if (["theme-cloudy", "theme-rain", "theme-storm", "theme-fog", "theme-clear-day"].includes(themeClass)) {
      const count = themeClass === "theme-clear-day" ? 2 : 5;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const c = document.createElement("div");
        c.className = "cloud";
        const width = 180 + Math.random() * 220;
        c.style.cssText = `top:${8 + i * 11 + Math.random() * 6}%;width:${width}px;opacity:${themeClass === "theme-clear-day" ? 0.55 : 0.9};--dur:${46 + i * 12}s;animation-delay:-${i * 11}s;`;
        frag.appendChild(c);
      }
      el.skyClouds.appendChild(frag);
    }

    // Particles (rain / snow)
    el.skyParticles.innerHTML = "";
    if (themeClass === "theme-rain" || themeClass === "theme-storm") {
      const count = themeClass === "theme-storm" ? 55 : 36;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const d = document.createElement("span");
        d.className = "rain-drop";
        d.style.cssText = `left:${Math.random() * 105}%;--dur:${(0.65 + Math.random() * 0.5).toFixed(2)}s;--delay:-${(Math.random() * 2).toFixed(2)}s;opacity:${(0.28 + Math.random() * 0.45).toFixed(2)};`;
        frag.appendChild(d);
      }
      el.skyParticles.appendChild(frag);
    } else if (themeClass === "theme-snow") {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 40; i++) {
        const f = document.createElement("span");
        f.className = "snow-flake";
        const sz = (3 + Math.random() * 4.5).toFixed(1);
        f.style.cssText = `left:${Math.random() * 100}%;--sz:${sz}px;--dur:${(5 + Math.random() * 5).toFixed(2)}s;--delay:-${(Math.random() * 8).toFixed(2)}s;`;
        frag.appendChild(f);
      }
      el.skyParticles.appendChild(frag);
    }
  }

  // Fetch Weather + Air Quality
  async function loadCityWeather(city, { silent = false } = {}) {
    if (state.activeController) {
      state.activeController.abort();
    }
    const controller = new AbortController();
    state.activeController = controller;

    state.city = city;
    saveLastCity(city);
    renderFavorites();

    if (!silent) {
      el.loadingState.classList.remove("hidden");
      el.dashboard.classList.add("hidden");
    }
    el.refreshBtn.classList.add("spinning");
    hideAlert();

    const weatherParams = new URLSearchParams({
      latitude: city.latitude,
      longitude: city.longitude,
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
      hourly:
        "temperature_2m,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,visibility,uv_index,is_day",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
      timezone: "auto",
      forecast_days: "7",
    });

    const aqiParams = new URLSearchParams({
      latitude: city.latitude,
      longitude: city.longitude,
      current: "us_aqi,pm2_5,pm10",
      timezone: "auto",
    });

    try {
      const [weatherRes, aqiRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`, { signal: controller.signal }),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${aqiParams}`, { signal: controller.signal }).catch(
          () => null
        ),
      ]);

      if (!weatherRes.ok) {
        throw new Error(`Forecast service returned status ${weatherRes.status}.`);
      }

      const weatherData = await weatherRes.json();
      let aqiData = null;
      if (aqiRes && aqiRes.ok) {
        aqiData = await aqiRes.json();
      }

      if (controller.signal.aborted) return;

      state.weather = weatherData;
      state.airQuality = aqiData;
      state.activeHourIndex = 0;

      // Keep accurate timezone from response
      if (weatherData.timezone) {
        state.city = { ...state.city, timezone: weatherData.timezone };
        saveLastCity(state.city);
      }

      el.loadingState.classList.add("hidden");
      el.dashboard.classList.remove("hidden");
      renderAll();
    } catch (err) {
      if (err.name === "AbortError") return;
      el.loadingState.classList.add("hidden");
      if (state.weather) {
        el.dashboard.classList.remove("hidden");
      }
      showAlert(
        `Could not load live forecast for ${city.name}. Check your internet connection and try again.`,
        "error",
        true
      );
      console.error("SkyCast fetch error:", err);
    } finally {
      el.refreshBtn.classList.remove("spinning");
    }
  }

  // Find current hour index inside hourly array matching current.time
  function getCurrentHourOffset() {
    const { current, hourly } = state.weather;
    if (!hourly?.time?.length) return 0;
    const currentPrefix = (current.time || "").slice(0, 13);
    const exact = hourly.time.findIndex((t) => t.slice(0, 13) === currentPrefix);
    return exact >= 0 ? exact : 0;
  }

  // Render everything
  function renderAll() {
    if (!state.weather) return;
    renderHero();
    renderHourly();
    renderDaily();
    renderDetails();
    renderFavorites();
  }

  function renderHero() {
    const { current, daily, hourly } = state.weather;
    const meta = getWeatherMeta(current.weather_code, current.is_day);
    updateAtmosphere(meta.themeClass);

    el.cityName.textContent = state.city.name;
    const parts = [state.city.admin1, state.city.country].filter(Boolean);
    el.regionMeta.textContent = parts.length
      ? `${parts.join(", ")} · ${Number(state.city.latitude).toFixed(2)}°, ${Number(state.city.longitude).toFixed(2)}°`
      : `${Number(state.city.latitude).toFixed(2)}°, ${Number(state.city.longitude).toFixed(2)}°`;

    const saved = isFavorite(state.city);
    el.favoriteToggleBtn.classList.toggle("saved", saved);
    el.favoriteToggleBtn.setAttribute("aria-pressed", String(saved));
    el.favoriteToggleBtn.setAttribute("aria-label", saved ? "Remove city from favorites" : "Save city to favorites");

    // Local time display
    try {
      const tz = state.weather.timezone || state.city.timezone || "UTC";
      const localFmt = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: tz,
      });
      el.localTime.textContent = localFmt.format(new Date());
    } catch {
      el.localTime.textContent = current.time?.replace("T", " ") || "—";
    }
    el.updatedAt.textContent = `Updated ${formatTimeOnly(current.time)}`;

    el.currentIcon.innerHTML = getWeatherIconSvg(meta.icon, current.is_day);
    el.currentTemp.textContent = formatTemp(current.temperature_2m);
    el.currentUnit.textContent = `°${state.unit.toUpperCase()}`;
    el.currentCondition.textContent = meta.label;
    el.feelsLike.textContent = formatTemp(current.apparent_temperature, true);
    el.tempHigh.textContent = formatTemp(daily.temperature_2m_max[0], true);
    el.tempLow.textContent = formatTemp(daily.temperature_2m_min[0], true);

    const hIdx = getCurrentHourOffset();
    const precipNow = hourly.precipitation_probability?.[hIdx] ?? daily.precipitation_probability_max?.[0] ?? 0;
    el.currentPrecipChance.textContent = `${Math.round(precipNow)}%`;

    el.quickWind.textContent = formatWind(current.wind_speed_10m);
    el.quickWindDir.textContent = `${degToCardinal(current.wind_direction_10m)} (${Math.round(
      current.wind_direction_10m || 0
    )}°)`;
    el.quickHumidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
    el.quickDewPoint.textContent = `Dew ${formatTemp(hourly.dew_point_2m?.[hIdx], true)}`;

    const aqi = state.airQuality?.current?.us_aqi;
    const aqiInfo = getAqiInfo(aqi);
    el.quickAqi.textContent = aqi != null ? Math.round(aqi) : "—";
    el.quickAqiLabel.textContent = aqiInfo.label;

    const uvNow = hourly.uv_index?.[hIdx] ?? 0;
    const uvInfo = getUvInfo(uvNow);
    el.quickUv.textContent = Number(uvNow).toFixed(1);
    el.quickUvLabel.textContent = uvInfo.label;
  }

  function renderHourly() {
    const { hourly } = state.weather;
    const startIdx = getCurrentHourOffset();
    const slice = [];

    for (let i = 0; i < 24; i++) {
      const idx = startIdx + i;
      if (!hourly.time[idx]) break;
      slice.push({
        offset: i,
        time: hourly.time[idx],
        label: formatHourLabel(hourly.time[idx], i === 0),
        temp: hourly.temperature_2m[idx],
        precipProb: hourly.precipitation_probability[idx] ?? 0,
        precip: hourly.precipitation[idx] ?? 0,
        wind: hourly.wind_speed_10m[idx] ?? 0,
        code: hourly.weather_code[idx],
        isDay: hourly.is_day?.[idx] ?? 1,
      });
    }

    state.hourlySlice = slice;

    // Insight summary
    if (slice.length) {
      const maxProb = Math.max(...slice.map((h) => h.precipProb));
      const peakTemp = Math.max(...slice.map((h) => h.temp));
      const lowTemp = Math.min(...slice.map((h) => h.temp));
      if (state.chartMetric === "temp") {
        el.hourlyInsight.textContent = `Range next 24h: ${formatTemp(lowTemp, true)} to ${formatTemp(peakTemp, true)}`;
      } else if (state.chartMetric === "precip") {
        el.hourlyInsight.textContent =
          maxProb >= 20
            ? `Peak rain chance reaches ${Math.round(maxProb)}% in the next 24 hours`
            : `Low chance of rain (max ${Math.round(maxProb)}%) over the next 24 hours`;
      } else {
        const peakWind = Math.max(...slice.map((h) => h.wind));
        el.hourlyInsight.textContent = `Peak wind speed up to ${formatWind(peakWind)} over the next 24 hours`;
      }
    }

    renderHourlyChart(slice);

    // Strip pills
    el.hourlyStrip.innerHTML = slice
      .map((item) => {
        const meta = getWeatherMeta(item.code, item.isDay);
        let subText = `${Math.round(item.precipProb)}%`;
        if (state.chartMetric === "wind") subText = formatWind(item.wind);
        else if (state.chartMetric === "temp" && item.precipProb < 10) subText = `${Math.round(item.precipProb)}%`;
        return `<button type="button" class="hour-pill ${item.offset === state.activeHourIndex ? "active" : ""}" data-index="${
          item.offset
        }" role="listitem" aria-label="${item.label}: ${formatTemp(item.temp, true)}, ${meta.label}">
          <span class="hour-time">${escapeHtml(item.label)}</span>
          <span class="hour-icon" aria-hidden="true">${getWeatherIconSvg(meta.icon, item.isDay)}</span>
          <span class="hour-temp">${formatTemp(item.temp, true)}</span>
          <span class="hour-sub">${escapeHtml(subText)}</span>
        </button>`;
      })
      .join("");

    el.hourlyStrip.querySelectorAll(".hour-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        highlightHour(idx);
      });
    });
  }

  function renderHourlyChart(slice) {
    if (!slice.length) return;
    const W = 960;
    const H = 200;
    const padX = 28;
    const padTop = 32;
    const padBottom = 34;
    const plotW = W - padX * 2;
    const plotH = H - padTop - padBottom;

    const metric = state.chartMetric;
    const values = slice.map((item) => {
      if (metric === "precip") return item.precipProb;
      if (metric === "wind") return state.unit === "f" ? item.wind * 0.621371 : item.wind;
      return state.unit === "f" ? (item.temp * 9) / 5 + 32 : item.temp;
    });

    let minV = Math.min(...values);
    let maxV = Math.max(...values);
    if (metric === "precip") {
      minV = 0;
      maxV = Math.max(100, maxV);
    } else if (maxV - minV < 4) {
      minV -= 2;
      maxV += 2;
    } else {
      const margin = (maxV - minV) * 0.16;
      minV -= margin;
      maxV += margin;
    }

    const strokeColor = metric === "precip" ? "#38bdf8" : metric === "wind" ? "#a5f3fc" : "#fde047";
    const fillId = "chartAreaGrad";

    const pts = values.map((val, i) => ({
      x: padX + (i / Math.max(1, values.length - 1)) * plotW,
      y: padTop + plotH - ((val - minV) / (maxV - minV || 1)) * plotH,
      val,
      item: slice[i],
    }));

    // Smooth path using quadratic midpoint curves
    let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midX = (prev.x + curr.x) / 2;
      linePath += ` C ${midX.toFixed(1)} ${prev.y.toFixed(1)}, ${midX.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(
        1
      )} ${curr.y.toFixed(1)}`;
    }
    const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${pts[0].x.toFixed(
      1
    )} ${(padTop + plotH).toFixed(1)} Z`;

    const labels = pts
      .filter((_, i) => i % 3 === 0 || i === pts.length - 1)
      .map((p) => {
        const displayVal =
          metric === "precip"
            ? `${Math.round(p.val)}%`
            : metric === "wind"
            ? `${Math.round(p.val)}`
            : `${Math.round(p.val)}°`;
        return `
          <text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">${displayVal}</text>
          <text x="${p.x.toFixed(1)}" y="${H - 10}" fill="rgba(226,232,240,0.72)" font-size="11.5" font-weight="600" text-anchor="middle">${escapeHtml(
          p.item.label
        )}</text>
        `;
      })
      .join("");

    const activePt = pts[state.activeHourIndex] || pts[0];

    el.hourlyChart.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el.hourlyChart.innerHTML = `
      <defs>
        <linearGradient id="${fillId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${padTop + plotH}" x2="${W - padX}" y2="${padTop + plotH}" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
      <path d="${areaPath}" fill="url(#${fillId})"/>
      <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${labels}
      <line id="chartGuide" x1="${activePt.x.toFixed(1)}" y1="${padTop}" x2="${activePt.x.toFixed(1)}" y2="${
      padTop + plotH
    }" stroke="rgba(255,255,255,0.35)" stroke-dasharray="4 4"/>
      <circle id="chartDot" cx="${activePt.x.toFixed(1)}" cy="${activePt.y.toFixed(1)}" r="6" fill="#fff" stroke="${strokeColor}" stroke-width="3"/>
      ${pts
        .map(
          (p, i) =>
            `<rect class="chart-hit" data-idx="${i}" x="${(p.x - plotW / (pts.length * 2)).toFixed(1)}" y="0" width="${(
              plotW / pts.length
            ).toFixed(1)}" height="${H}" fill="transparent" style="cursor:pointer"/>`
        )
        .join("")}
    `;

    el.hourlyChart.querySelectorAll(".chart-hit").forEach((rect) => {
      rect.addEventListener("mouseenter", () => highlightHour(Number(rect.dataset.idx), true));
      rect.addEventListener("click", () => highlightHour(Number(rect.dataset.idx), true));
    });

    el.hourlyChartWrap.onmouseleave = () => {
      el.chartTooltip.classList.add("hidden");
    };
  }

  function highlightHour(idx, showTip = false) {
    if (!state.hourlySlice[idx]) return;
    state.activeHourIndex = idx;
    el.hourlyStrip.querySelectorAll(".hour-pill").forEach((pill) => {
      pill.classList.toggle("active", Number(pill.dataset.index) === idx);
    });

    const item = state.hourlySlice[idx];
    renderHourlyChart(state.hourlySlice);

    if (showTip) {
      const meta = getWeatherMeta(item.code, item.isDay);
      const pct = (idx / Math.max(1, state.hourlySlice.length - 1)) * 100;
      const clampedPct = Math.min(88, Math.max(12, pct));
      let detail = formatTemp(item.temp, true);
      if (state.chartMetric === "precip") detail = `${Math.round(item.precipProb)}% (${formatPrecip(item.precip)})`;
      if (state.chartMetric === "wind") detail = formatWind(item.wind);
      el.chartTooltip.textContent = `${item.label} · ${detail} · ${meta.label}`;
      el.chartTooltip.style.left = `${clampedPct}%`;
      el.chartTooltip.classList.remove("hidden");
    }
  }

  function renderDaily() {
    const { daily } = state.weather;
    const minAll = Math.min(...daily.temperature_2m_min);
    const maxAll = Math.max(...daily.temperature_2m_max);
    const span = maxAll - minAll || 1;

    el.dailyList.innerHTML = daily.time
      .map((dateStr, i) => {
        const { name, date } = formatWeekday(dateStr, i);
        const meta = getWeatherMeta(daily.weather_code[i], 1);
        const low = daily.temperature_2m_min[i];
        const high = daily.temperature_2m_max[i];
        const leftPct = ((low - minAll) / span) * 100;
        const widthPct = Math.max(10, ((high - low) / span) * 100);
        const rainProb = daily.precipitation_probability_max[i] ?? 0;

        return `<article class="day-item ${i === 0 ? "expanded" : ""}" data-day="${i}">
          <button type="button" class="day-row" aria-expanded="${i === 0}">
            <span class="day-name">${escapeHtml(name)}<span class="day-date">${escapeHtml(date)}</span></span>
            <span class="day-icon" aria-hidden="true">${getWeatherIconSvg(meta.icon, 1)}</span>
            <span class="day-rain">${rainProb > 0 ? `💧 ${Math.round(rainProb)}%` : "—"}</span>
            <span class="temp-range-track" aria-hidden="true">
              <span class="temp-range-fill" style="left:${leftPct.toFixed(1)}%;width:${Math.min(
          100 - leftPct,
          widthPct
        ).toFixed(1)}%"></span>
            </span>
            <span class="day-temps">
              <span class="day-low">${formatTemp(low)}°</span>
              <span class="day-high">${formatTemp(high)}°</span>
            </span>
          </button>
          <div class="day-details">
            <div class="dd-item">Condition<strong>${escapeHtml(meta.label)}</strong></div>
            <div class="dd-item">Precipitation<strong>${formatPrecip(daily.precipitation_sum[i])}</strong></div>
            <div class="dd-item">UV Max<strong>${Number(daily.uv_index_max[i] ?? 0).toFixed(1)} (${
          getUvInfo(daily.uv_index_max[i]).label
        })</strong></div>
            <div class="dd-item">Max Wind<strong>${formatWind(daily.wind_speed_10m_max[i])}</strong></div>
            <div class="dd-item">Sunrise<strong>${formatTimeOnly(daily.sunrise[i])}</strong></div>
            <div class="dd-item">Sunset<strong>${formatTimeOnly(daily.sunset[i])}</strong></div>
          </div>
        </article>`;
      })
      .join("");

    el.dailyList.querySelectorAll(".day-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".day-item");
        const expanded = card.classList.toggle("expanded");
        btn.setAttribute("aria-expanded", String(expanded));
      });
    });
  }

  function renderDetails() {
    const { current, daily, hourly } = state.weather;
    const hIdx = getCurrentHourOffset();

    // Sunrise & Sunset Arc
    const sr = daily.sunrise?.[0];
    const ss = daily.sunset?.[0];
    el.sunriseTime.textContent = formatTimeOnly(sr);
    el.sunsetTime.textContent = formatTimeOnly(ss);
    renderSunArc(sr, ss, current.time);

    // Air Quality
    const aqi = state.airQuality?.current?.us_aqi;
    const pm25 = state.airQuality?.current?.pm2_5;
    const pm10 = state.airQuality?.current?.pm10;
    const aqiInfo = getAqiInfo(aqi);
    el.aqiBadge.textContent = aqiInfo.label;
    el.aqiValue.textContent = aqi != null ? Math.round(aqi) : "—";
    el.aqiBar.style.width = aqi != null ? `${Math.min(100, Math.max(4, (aqi / 300) * 100))}%` : "0%";
    el.aqiDetail.textContent =
      pm25 != null || pm10 != null
        ? `PM2.5: ${pm25 != null ? pm25.toFixed(1) : "—"} µg/m³ · PM10: ${pm10 != null ? pm10.toFixed(1) : "—"} µg/m³`
        : "Air quality sensors unavailable for this location.";

    // UV Index
    const uv = hourly.uv_index?.[hIdx] ?? 0;
    const uvInfo = getUvInfo(uv);
    el.uvBadge.textContent = uvInfo.label;
    el.uvValue.textContent = Number(uv).toFixed(1);
    el.uvBar.style.width = `${Math.min(100, Math.max(4, (uv / 11) * 100))}%`;
    el.uvAdvice.textContent = uvInfo.advice;

    // Wind & Compass
    const windDeg = current.wind_direction_10m ?? 0;
    el.windCardinal.textContent = `${degToCardinal(windDeg)} ${Math.round(windDeg)}°`;
    el.windSpeed.textContent = formatWind(current.wind_speed_10m, false);
    el.windUnit.textContent = state.unit === "f" ? "mph" : "km/h";
    el.windGust.textContent = `Gusts up to ${formatWind(current.wind_gusts_10m ?? current.wind_speed_10m)}`;
    el.compassArrow.style.transform = `rotate(${windDeg}deg)`;

    // Pressure
    const pressure = current.pressure_msl;
    const pInfo = getPressureInfo(pressure);
    el.pressureBadge.textContent = pInfo.label;
    el.pressureValue.textContent = pressure != null ? Math.round(pressure) : "—";
    el.pressureNote.textContent = pInfo.note;

    // Visibility & Cloud cover
    const visMeters = hourly.visibility?.[hIdx];
    const vis = formatVisibility(visMeters);
    el.visibilityValue.textContent = vis.value;
    el.visibilityUnit.textContent = vis.unit;
    const km = visMeters != null ? visMeters / 1000 : null;
    el.visibilityBadge.textContent = km == null ? "—" : km >= 10 ? "Clear" : km >= 5 ? "Good" : km >= 2 ? "Hazy" : "Low";
    el.cloudCoverNote.textContent = `Cloud cover: ${Math.round(current.cloud_cover ?? 0)}%`;
  }

  function renderSunArc(srIso, ssIso, nowIso) {
    if (!srIso || !ssIso || !nowIso) {
      el.daylightDuration.textContent = "—";
      return;
    }
    const toMins = (iso) => {
      const { hour, minute } = parseIsoDateTime(iso);
      return hour * 60 + minute;
    };
    const srM = toMins(srIso);
    const ssM = toMins(ssIso);
    const nowM = toMins(nowIso);
    const dur = Math.max(1, ssM - srM);
    const hrs = Math.floor(dur / 60);
    const mins = dur % 60;
    el.daylightDuration.textContent = `${hrs}h ${mins}m`;

    const progress = Math.min(1, Math.max(0, (nowM - srM) / dur));
    const isDaylight = nowM >= srM && nowM <= ssM;

    // Semicircle from (20, 100) to (220, 100), center (120, 100), radius 100
    const cx = 120;
    const cy = 100;
    const r = 88;
    const angle = Math.PI - progress * Math.PI;
    const sunX = cx + r * Math.cos(angle);
    const sunY = cy - r * Math.sin(angle);

    el.sunArcSvg.innerHTML = `
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="3" stroke-dasharray="5 5"/>
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${sunX.toFixed(1)} ${sunY.toFixed(1)}" fill="none" stroke="${
      isDaylight ? "#fde047" : "#94a3b8"
    }" stroke-width="4" stroke-linecap="round"/>
      <line x1="12" y1="${cy}" x2="228" y2="${cy}" stroke="rgba(255,255,255,0.25)" stroke-width="1.5"/>
      ${
        isDaylight
          ? `<circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="12" fill="#fde047" opacity="0.28"/>
             <circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="6.5" fill="#fde047" stroke="#fff" stroke-width="1.5"/>`
          : `<circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="5" fill="#94a3b8"/>`
      }
    `;
  }

  // Favorites rendering
  function renderFavorites() {
    const activeKey = cityKey(state.city);
    if (!state.favorites.length) {
      el.favoritesList.innerHTML = `<span class="sr-sub">Star any city to pin it here</span>`;
      return;
    }
    el.favoritesList.innerHTML = state.favorites
      .map((city, idx) => {
        const isActive = cityKey(city) === activeKey;
        return `<div class="fav-chip ${isActive ? "active" : ""}" data-fav-idx="${idx}">
          <button type="button" class="fav-select" data-fav-idx="${idx}" style="border:none;background:transparent;padding:0;font-weight:inherit;">
            ${escapeHtml(city.name)}
          </button>
          <span class="fav-remove" role="button" tabindex="0" aria-label="Remove ${escapeHtml(
            city.name
          )}" data-remove-idx="${idx}">×</span>
        </div>`;
      })
      .join("");

    el.favoritesList.querySelectorAll(".fav-select").forEach((btn) => {
      btn.addEventListener("click", () => {
        const city = state.favorites[Number(btn.dataset.favIdx)];
        if (city) loadCityWeather(city);
      });
    });

    el.favoritesList.querySelectorAll(".fav-remove").forEach((btn) => {
      const remove = (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.removeIdx);
        state.favorites.splice(idx, 1);
        saveFavorites();
        renderFavorites();
        if (state.weather) renderHero();
      };
      btn.addEventListener("click", remove);
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") remove(e);
      });
    });
  }

  function toggleFavoriteCurrent() {
    const key = cityKey(state.city);
    const existingIdx = state.favorites.findIndex((f) => cityKey(f) === key);
    if (existingIdx >= 0) {
      state.favorites.splice(existingIdx, 1);
    } else {
      state.favorites.unshift({
        name: state.city.name,
        admin1: state.city.admin1 || "",
        country: state.city.country || "",
        country_code: state.city.country_code || "",
        latitude: state.city.latitude,
        longitude: state.city.longitude,
        timezone: state.city.timezone || "auto",
      });
      if (state.favorites.length > 8) state.favorites.pop();
    }
    saveFavorites();
    renderFavorites();
    renderHero();
  }

  // City Search Autocomplete
  async function searchCities(query) {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      closeSearchResults();
      return [];
    }
    try {
      const params = new URLSearchParams({
        name: trimmed,
        count: "6",
        language: "en",
        format: "json",
      });
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
      if (!res.ok) throw new Error("Geocoding failed");
      const data = await res.json();
      const results = data.results || [];
      state.searchResults = results;
      state.highlightedResult = -1;
      renderSearchResults(results);
      return results;
    } catch {
      el.searchResults.innerHTML = `<li class="search-empty">Unable to reach city search right now.</li>`;
      el.searchResults.classList.remove("hidden");
      el.searchInput.setAttribute("aria-expanded", "true");
      return [];
    }
  }

  function renderSearchResults(results) {
    if (!results.length) {
      el.searchResults.innerHTML = `<li class="search-empty">No matching cities found. Try another spelling.</li>`;
      el.searchResults.classList.remove("hidden");
      el.searchInput.setAttribute("aria-expanded", "true");
      return;
    }

    el.searchResults.innerHTML = results
      .map((r, idx) => {
        const sub = [r.admin1, r.country].filter(Boolean).join(", ");
        return `<li role="option" aria-selected="${idx === state.highlightedResult}">
          <button type="button" class="search-result-item ${idx === state.highlightedResult ? "active" : ""}" data-result-idx="${idx}">
            <div>
              <div class="sr-main">${escapeHtml(r.name)}</div>
              <div class="sr-sub">${escapeHtml(sub || r.country_code || "")}</div>
            </div>
            <span class="sr-coords">${Number(r.latitude).toFixed(1)}°, ${Number(r.longitude).toFixed(1)}°</span>
          </button>
        </li>`;
      })
      .join("");

    el.searchResults.classList.remove("hidden");
    el.searchInput.setAttribute("aria-expanded", "true");

    el.searchResults.querySelectorAll(".search-result-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectSearchResult(Number(btn.dataset.resultIdx));
      });
    });
  }

  function selectSearchResult(idx) {
    const r = state.searchResults[idx];
    if (!r) return;
    el.searchInput.value = "";
    el.clearSearchBtn.classList.add("hidden");
    closeSearchResults();
    loadCityWeather({
      name: r.name,
      admin1: r.admin1 || "",
      country: r.country || "",
      country_code: r.country_code || "",
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone || "auto",
    });
  }

  function closeSearchResults() {
    el.searchResults.classList.add("hidden");
    el.searchInput.setAttribute("aria-expanded", "false");
    state.highlightedResult = -1;
  }

  // Geolocation
  function handleLocate() {
    if (!navigator.geolocation) {
      showAlert("Geolocation is not supported by this browser. Search for a city instead.", "info");
      return;
    }
    el.locateBtn.disabled = true;
    showAlert("Detecting your current location...", "info");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let cityObj = {
          name: "My Location",
          admin1: "",
          country: "",
          country_code: "",
          latitude,
          longitude,
          timezone: "auto",
        };
        try {
          const rev = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          if (rev.ok) {
            const info = await rev.json();
            cityObj.name = info.city || info.locality || info.principalSubdivision || "My Location";
            cityObj.admin1 = info.principalSubdivision || "";
            cityObj.country = info.countryName || "";
          }
        } catch {
          // keep fallback label
        }
        el.locateBtn.disabled = false;
        hideAlert();
        loadCityWeather(cityObj);
      },
      (err) => {
        el.locateBtn.disabled = false;
        if (err.code === err.PERMISSION_DENIED) {
          showAlert("Location permission was denied. You can search for any city above.", "info");
        } else {
          showAlert("Unable to determine your location right now. Please search for a city.", "info");
        }
      },
      { timeout: 10000 }
    );
  }

  // Unit toggle
  function setUnit(unit) {
    if (state.unit === unit) return;
    state.unit = unit;
    try {
      localStorage.setItem(STORAGE_KEYS.unit, unit);
    } catch {
      // ignore
    }
    syncUnitButtons();
    if (state.weather) renderAll();
  }

  function syncUnitButtons() {
    el.unitC.classList.toggle("active", state.unit === "c");
    el.unitC.setAttribute("aria-pressed", String(state.unit === "c"));
    el.unitF.classList.toggle("active", state.unit === "f");
    el.unitF.setAttribute("aria-pressed", String(state.unit === "f"));
  }

  // Event Wiring
  function bindEvents() {
    el.unitC.addEventListener("click", () => setUnit("c"));
    el.unitF.addEventListener("click", () => setUnit("f"));
    el.refreshBtn.addEventListener("click", () => loadCityWeather(state.city, { silent: true }));
    el.locateBtn.addEventListener("click", handleLocate);
    el.favoriteToggleBtn.addEventListener("click", toggleFavoriteCurrent);
    el.retryBtn.addEventListener("click", () => loadCityWeather(state.city));
    el.dismissAlertBtn.addEventListener("click", hideAlert);

    el.clearSearchBtn.addEventListener("click", () => {
      el.searchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
      closeSearchResults();
      el.searchInput.focus();
    });

    el.searchInput.addEventListener("input", () => {
      const val = el.searchInput.value;
      el.clearSearchBtn.classList.toggle("hidden", !val.length);
      clearTimeout(state.searchTimer);
      if (val.trim().length < 2) {
        closeSearchResults();
        return;
      }
      state.searchTimer = setTimeout(() => searchCities(val), 260);
    });

    el.searchInput.addEventListener("keydown", (e) => {
      if (el.searchResults.classList.contains("hidden")) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.highlightedResult = Math.min(state.searchResults.length - 1, state.highlightedResult + 1);
        renderSearchResults(state.searchResults);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.highlightedResult = Math.max(0, state.highlightedResult - 1);
        renderSearchResults(state.searchResults);
      } else if (e.key === "Enter" && state.highlightedResult >= 0) {
        e.preventDefault();
        selectSearchResult(state.highlightedResult);
      } else if (e.key === "Escape") {
        closeSearchResults();
      }
    });

    el.searchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.highlightedResult >= 0 && state.searchResults[state.highlightedResult]) {
        selectSearchResult(state.highlightedResult);
        return;
      }
      const results = await searchCities(el.searchInput.value);
      if (results.length > 0) {
        selectSearchResult(0);
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrap")) {
        closeSearchResults();
      }
    });

    document.querySelectorAll(".chart-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.chartMetric = btn.dataset.metric;
        document.querySelectorAll(".chart-tabs .tab-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        el.chartTooltip.classList.add("hidden");
        if (state.weather) renderHourly();
      });
    });
  }

  // Init
  function init() {
    syncUnitButtons();
    bindEvents();
    renderFavorites();
    loadCityWeather(state.city);
  }

  init();
})();
