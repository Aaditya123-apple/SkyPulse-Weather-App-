/**
 * SkyPulse Weather Application
 * Real-time weather dashboard with Open-Meteo API and modern dark mode UI
 */

// Application State
const state = {
  unit: localStorage.getItem('skypulse_unit') || 'celsius', // 'celsius' | 'fahrenheit'
  city: localStorage.getItem('skypulse_last_city') || 'Mumbai',
  country: 'India',
  lat: 19.07,
  lon: 72.88,
  weatherData: null,
  isLoading: false
};

// Weather Condition Interpreter (WMO Weather Code Standard)
const WMO_CODES = {
  0: { label: 'Clear Sky', icon: 'clear-day', nightIcon: 'clear-night' },
  1: { label: 'Mainly Clear', icon: 'partly-cloudy-day', nightIcon: 'partly-cloudy-night' },
  2: { label: 'Partly Cloudy', icon: 'partly-cloudy-day', nightIcon: 'partly-cloudy-night' },
  3: { label: 'Overcast', icon: 'cloudy', nightIcon: 'cloudy' },
  45: { label: 'Foggy', icon: 'fog', nightIcon: 'fog' },
  48: { label: 'Depositing Rime Fog', icon: 'fog', nightIcon: 'fog' },
  51: { label: 'Light Drizzle', icon: 'drizzle', nightIcon: 'drizzle' },
  53: { label: 'Moderate Drizzle', icon: 'drizzle', nightIcon: 'drizzle' },
  55: { label: 'Dense Drizzle', icon: 'drizzle', nightIcon: 'drizzle' },
  56: { label: 'Light Freezing Drizzle', icon: 'sleet', nightIcon: 'sleet' },
  57: { label: 'Dense Freezing Drizzle', icon: 'sleet', nightIcon: 'sleet' },
  61: { label: 'Slight Rain', icon: 'rain', nightIcon: 'rain' },
  63: { label: 'Moderate Rain', icon: 'rain', nightIcon: 'rain' },
  65: { label: 'Heavy Rain', icon: 'heavy-rain', nightIcon: 'heavy-rain' },
  66: { label: 'Light Freezing Rain', icon: 'sleet', nightIcon: 'sleet' },
  67: { label: 'Heavy Freezing Rain', icon: 'sleet', nightIcon: 'sleet' },
  71: { label: 'Slight Snowfall', icon: 'snow', nightIcon: 'snow' },
  73: { label: 'Moderate Snowfall', icon: 'snow', nightIcon: 'snow' },
  75: { label: 'Heavy Snowfall', icon: 'snow', nightIcon: 'snow' },
  77: { label: 'Snow Grains', icon: 'snow', nightIcon: 'snow' },
  80: { label: 'Slight Rain Showers', icon: 'rain-shower', nightIcon: 'rain-shower' },
  81: { label: 'Moderate Rain Showers', icon: 'rain-shower', nightIcon: 'rain-shower' },
  82: { label: 'Violent Rain Showers', icon: 'heavy-rain', nightIcon: 'heavy-rain' },
  85: { label: 'Slight Snow Showers', icon: 'snow', nightIcon: 'snow' },
  86: { label: 'Heavy Snow Showers', icon: 'snow', nightIcon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'thunderstorm', nightIcon: 'thunderstorm' },
  96: { label: 'Thunderstorm with Slight Hail', icon: 'thunderstorm-hail', nightIcon: 'thunderstorm-hail' },
  99: { label: 'Thunderstorm with Heavy Hail', icon: 'thunderstorm-hail', nightIcon: 'thunderstorm-hail' }
};

// Rich Vector Weather SVG Icons
function getWeatherSVG(iconType, isLarge = false) {
  const sizeClass = isLarge ? 'icon-svg-lg' : 'icon-svg-sm';
  
  switch (iconType) {
    case 'clear-day':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fef08a" />
              <stop offset="60%" stop-color="#f59e0b" />
              <stop offset="100%" stop-color="#d97706" />
            </radialGradient>
            <filter id="sunGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g filter="url(#sunGlow)">
            <circle cx="50" cy="50" r="22" fill="url(#sunGrad)" />
            <!-- Sun Rays -->
            <path d="M50 12 L50 20 M50 80 L50 88 M12 50 L20 50 M80 50 L88 50 M23 23 L29 29 M71 71 L77 77 M23 77 L29 71 M71 29 L77 23" 
                  stroke="#fbbf24" stroke-width="4" stroke-linecap="round" />
          </g>
        </svg>
      `;

    case 'clear-night':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="moonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#93c5fd" />
              <stop offset="100%" stop-color="#3b82f6" />
            </linearGradient>
            <filter id="moonGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g filter="url(#moonGlow)">
            <path d="M56 22 A 28 28 0 1 0 78 64 A 22 22 0 1 1 56 22 Z" fill="url(#moonGrad)" />
            <circle cx="68" cy="28" r="2" fill="#e0f2fe" opacity="0.9" />
            <circle cx="34" cy="22" r="1.5" fill="#e0f2fe" opacity="0.7" />
            <circle cx="76" cy="44" r="2" fill="#e0f2fe" opacity="0.8" />
          </g>
        </svg>
      `;

    case 'partly-cloudy-day':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#e2e8f0" />
              <stop offset="100%" stop-color="#64748b" />
            </linearGradient>
            <radialGradient id="sunPartGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fef08a" />
              <stop offset="100%" stop-color="#f59e0b" />
            </radialGradient>
          </defs>
          <circle cx="62" cy="38" r="17" fill="url(#sunPartGrad)" />
          <path d="M30 68 H 72 A 14 14 0 0 0 72 40 A 18 18 0 0 0 40 38 A 12 12 0 0 0 30 68 Z" fill="url(#cloudGrad)" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.3))" />
        </svg>
      `;

    case 'partly-cloudy-night':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="cloudDarkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#cbd5e1" />
              <stop offset="100%" stop-color="#475569" />
            </linearGradient>
            <linearGradient id="moonPartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#93c5fd" />
              <stop offset="100%" stop-color="#38bdf8" />
            </linearGradient>
          </defs>
          <path d="M52 28 A 18 18 0 1 0 68 56 A 14 14 0 1 1 52 28 Z" fill="url(#moonPartGrad)" />
          <path d="M30 70 H 72 A 14 14 0 0 0 72 42 A 18 18 0 0 0 40 40 A 12 12 0 0 0 30 70 Z" fill="url(#cloudDarkGrad)" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.3))" />
        </svg>
      `;

    case 'cloudy':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="overcastGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#cbd5e1" />
              <stop offset="100%" stop-color="#475569" />
            </linearGradient>
          </defs>
          <path d="M26 68 H 74 A 16 16 0 0 0 74 36 A 22 22 0 0 0 36 34 A 15 15 0 0 0 26 68 Z" fill="url(#overcastGrad)" filter="drop-shadow(0 6px 10px rgba(0,0,0,0.4))" />
        </svg>
      `;

    case 'rain':
    case 'rain-shower':
    case 'drizzle':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="rainCloud" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#94a3b8" />
              <stop offset="100%" stop-color="#334155" />
            </linearGradient>
          </defs>
          <path d="M28 58 H 72 A 14 14 0 0 0 72 30 A 18 18 0 0 0 38 28 A 13 13 0 0 0 28 58 Z" fill="url(#rainCloud)" />
          <!-- Drops -->
          <line x1="38" y1="66" x2="33" y2="76" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
          <line x1="52" y1="66" x2="47" y2="76" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
          <line x1="66" y1="66" x2="61" y2="76" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
        </svg>
      `;

    case 'heavy-rain':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="heavyRainCloud" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#64748b" />
              <stop offset="100%" stop-color="#1e293b" />
            </linearGradient>
          </defs>
          <path d="M28 56 H 72 A 14 14 0 0 0 72 28 A 18 18 0 0 0 38 26 A 13 13 0 0 0 28 56 Z" fill="url(#heavyRainCloud)" />
          <!-- Heavy Drops -->
          <line x1="34" y1="64" x2="28" y2="78" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" />
          <line x1="48" y1="64" x2="42" y2="78" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" />
          <line x1="62" y1="64" x2="56" y2="78" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" />
        </svg>
      `;

    case 'thunderstorm':
    case 'thunderstorm-hail':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="stormCloud" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#475569" />
              <stop offset="100%" stop-color="#0f172a" />
            </linearGradient>
          </defs>
          <path d="M28 54 H 72 A 14 14 0 0 0 72 26 A 18 18 0 0 0 38 24 A 13 13 0 0 0 28 54 Z" fill="url(#stormCloud)" />
          <!-- Lightning Bolt -->
          <polygon points="50,56 42,70 48,70 44,84 58,68 51,68" fill="#fbbf24" filter="drop-shadow(0 0 6px #f59e0b)" />
        </svg>
      `;

    case 'snow':
    case 'sleet':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <defs>
            <linearGradient id="snowCloud" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#cbd5e1" />
              <stop offset="100%" stop-color="#64748b" />
            </linearGradient>
          </defs>
          <path d="M28 56 H 72 A 14 14 0 0 0 72 28 A 18 18 0 0 0 38 26 A 13 13 0 0 0 28 56 Z" fill="url(#snowCloud)" />
          <!-- Snow Flakes -->
          <circle cx="36" cy="68" r="2.5" fill="#f8fafc" />
          <circle cx="50" cy="74" r="2.5" fill="#f8fafc" />
          <circle cx="64" cy="68" r="2.5" fill="#f8fafc" />
        </svg>
      `;

    case 'fog':
      return `
        <svg viewBox="0 0 100 100" class="${sizeClass}">
          <line x1="25" y1="36" x2="75" y2="36" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" opacity="0.6" />
          <line x1="20" y1="46" x2="80" y2="46" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" opacity="0.9" />
          <line x1="28" y1="56" x2="72" y2="56" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" opacity="0.7" />
          <line x1="32" y1="66" x2="68" y2="66" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" opacity="0.5" />
        </svg>
      `;

    default:
      return getWeatherSVG('clear-day', isLarge);
  }
}

// Helper: Convert Celsius to Fahrenheit
function cToF(celsius) {
  return (celsius * 9) / 5 + 32;
}

// Format temperature value based on current unit
function formatTemp(tempC, round = true) {
  if (tempC === null || tempC === undefined) return '--';
  const val = state.unit === 'fahrenheit' ? cToF(tempC) : tempC;
  return round ? Math.round(val) : val.toFixed(1);
}

// Convert wind direction degrees to Compass direction (N, NE, E, etc.)
function getWindDirectionText(degrees) {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return `${directions[index]} (${Math.round(degrees)}°)`;
}

// Fallback Mock Telemetry in case of network constraint or offline usage
const FEATURED = [
  { name: 'Mumbai', country: 'India', lat: 19.07, lon: 72.88 },
  { name: 'Delhi', country: 'India', lat: 28.65, lon: 77.23 }
];

function sampleForecast(city, temp, humidity) {
  return {
    ...city,
    current: {
      temperature_2m: temp, relative_humidity_2m: humidity, apparent_temperature: temp + 2,
      is_day: 1, precipitation: 0, weather_code: 2, surface_pressure: 1012,
      wind_speed_10m: 12, wind_direction_10m: 225, uv_index: 5
    },
    daily: {
      time: Array.from({ length: 5 }, (_, i) => new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)),
      weather_code: [2, 1, 3, 2, 0],
      temperature_2m_max: [2, 3, 1, 2, 3].map(offset => temp + offset),
      temperature_2m_min: [5, 4, 6, 5, 4].map(offset => temp - offset),
      precipitation_probability_max: [10, 5, 20, 10, 0]
    }
  };
}

const FALLBACK_DATA = {
  Mumbai: sampleForecast(FEATURED[0], 30, 74),
  Delhi: sampleForecast(FEATURED[1], 25, 45),
  'London': {
    country: 'United Kingdom',
    lat: 51.5072,
    lon: -0.1276,
    current: {
      temperature_2m: 18.4,
      relative_humidity_2m: 68,
      apparent_temperature: 17.2,
      is_day: 1,
      precipitation: 0.0,
      weather_code: 2,
      surface_pressure: 1016.4,
      wind_speed_10m: 14.2,
      wind_direction_10m: 45,
      uv_index: 4.2
    },
    daily: {
      time: ['2026-08-31', '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04'],
      weather_code: [2, 1, 61, 3, 0],
      temperature_2m_max: [21.5, 22.8, 19.4, 20.1, 23.0],
      temperature_2m_min: [12.2, 13.5, 14.1, 11.8, 12.5],
      precipitation_probability_max: [10, 5, 65, 20, 0]
    }
  },
  'Tokyo': {
    country: 'Japan',
    lat: 35.6895,
    lon: 139.6917,
    current: {
      temperature_2m: 27.2,
      relative_humidity_2m: 74,
      apparent_temperature: 29.8,
      is_day: 0,
      precipitation: 0.0,
      weather_code: 0,
      surface_pressure: 1012.0,
      wind_speed_10m: 9.6,
      wind_direction_10m: 160,
      uv_index: 0.0
    },
    daily: {
      time: ['2026-08-31', '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04'],
      weather_code: [0, 1, 2, 80, 0],
      temperature_2m_max: [30.1, 31.4, 29.2, 28.0, 31.0],
      temperature_2m_min: [22.4, 23.1, 23.8, 22.0, 23.5],
      precipitation_probability_max: [0, 10, 25, 60, 5]
    }
  },
  'New York': {
    country: 'United States',
    lat: 40.7128,
    lon: -74.0060,
    current: {
      temperature_2m: 23.1,
      relative_humidity_2m: 55,
      apparent_temperature: 23.6,
      is_day: 1,
      precipitation: 0.0,
      weather_code: 1,
      surface_pressure: 1018.2,
      wind_speed_10m: 16.5,
      wind_direction_10m: 280,
      uv_index: 6.8
    },
    daily: {
      time: ['2026-08-31', '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04'],
      weather_code: [1, 0, 0, 2, 61],
      temperature_2m_max: [26.0, 27.5, 28.2, 25.4, 22.0],
      temperature_2m_min: [16.8, 17.5, 18.0, 17.2, 15.0],
      precipitation_probability_max: [5, 0, 0, 15, 70]
    }
  },
  'Paris': {
    country: 'France',
    lat: 48.8566,
    lon: 2.3522,
    current: {
      temperature_2m: 21.0,
      relative_humidity_2m: 62,
      apparent_temperature: 20.8,
      is_day: 1,
      precipitation: 0.0,
      weather_code: 1,
      surface_pressure: 1017.0,
      wind_speed_10m: 11.0,
      wind_direction_10m: 70,
      uv_index: 5.1
    },
    daily: {
      time: ['2026-08-31', '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04'],
      weather_code: [1, 2, 0, 0, 2],
      temperature_2m_max: [24.0, 25.2, 26.5, 27.0, 24.8],
      temperature_2m_min: [13.5, 14.0, 15.2, 16.0, 14.5],
      precipitation_probability_max: [10, 20, 0, 0, 15]
    }
  },
  'Sydney': {
    country: 'Australia',
    lat: -33.8688,
    lon: 151.2093,
    current: {
      temperature_2m: 16.5,
      relative_humidity_2m: 70,
      apparent_temperature: 15.8,
      is_day: 0,
      precipitation: 0.2,
      weather_code: 61,
      surface_pressure: 1022.5,
      wind_speed_10m: 18.2,
      wind_direction_10m: 190,
      uv_index: 0.0
    },
    daily: {
      time: ['2026-08-31', '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04'],
      weather_code: [61, 80, 1, 0, 0],
      temperature_2m_max: [18.0, 17.5, 19.2, 21.0, 22.5],
      temperature_2m_min: [11.0, 10.5, 9.8, 10.2, 11.5],
      precipitation_probability_max: [75, 60, 20, 5, 0]
    }
  },
  'Dubai': {
    country: 'United Arab Emirates',
    lat: 25.2048,
    lon: 55.2708,
    current: {
      temperature_2m: 38.5,
      relative_humidity_2m: 48,
      apparent_temperature: 44.2,
      is_day: 1,
      precipitation: 0.0,
      weather_code: 0,
      surface_pressure: 1005.0,
      wind_speed_10m: 15.0,
      wind_direction_10m: 310,
      uv_index: 9.8
    },
    daily: {
      time: ['2026-08-31', '2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04'],
      weather_code: [0, 0, 0, 0, 0],
      temperature_2m_max: [41.0, 42.5, 41.8, 40.5, 41.2],
      temperature_2m_min: [31.0, 32.0, 31.5, 30.5, 31.0],
      precipitation_probability_max: [0, 0, 0, 0, 0]
    }
  }
};

// Geocoding API Search
async function findPlaces(cityName, count, signal) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=${count}&language=en&format=json`;
  
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding server responded with status ${response.status}`);
  }
  
  const data = await response.json();
  return (data.results || []).filter(r => r.name && Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
    .map(r => ({
      name: r.name, region: r.admin1 || r.admin2 || '', country: r.country || '',
      lat: r.latitude, lon: r.longitude, timezone: r.timezone || 'auto'
    }));
}

async function fetchCityCoordinates(cityName) {
  const [place] = await findPlaces(cityName, 1);
  if (!place) throw new Error('No geographic match found for "' + cityName + '".');
  return place;
}

// Weather Forecast API Fetch
async function fetchWeatherData(lat, lon, timezone = 'auto') {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=${encodeURIComponent(timezone)}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather telemetry server responded with status ${response.status}`);
  }
  
  return await response.json();
}

// Main Weather Fetch Coordinator
let latestRequest = 0;
async function loadWeather(cityName, selected) {
  const request = ++latestRequest;
  sceneController?.abort();
  document.getElementById('city-scene')?.remove();
  document.querySelector('.photo-credit')?.replaceChildren();
  showLoading(true);
  hideError();

  try {
    let geo;
    let weather;

    try {
      // 1. Resolve City Coordinates
      geo = selected || FEATURED.find(city => city.name.toLowerCase() === cityName.trim().toLowerCase())
        || await fetchCityCoordinates(cityName);
      // 2. Fetch Live Weather Data
      weather = await fetchWeatherData(geo.lat, geo.lon, geo.timezone);
    } catch (networkErr) {
      console.warn('Network API fetch encountered an issue. Checking offline demo telemetry:', networkErr);
      
      // Fallback search match
      const matchedKey = Object.keys(FALLBACK_DATA).find(
        k => k.toLowerCase() === cityName.trim().toLowerCase()
      );

      const sample = FALLBACK_DATA[matchedKey];
      if (sample && (!geo || (Math.abs(geo.lat - sample.lat) < 0.3 && Math.abs(geo.lon - sample.lon) < 0.3))) {
        const item = FALLBACK_DATA[matchedKey];
        geo = geo || { name: matchedKey, country: item.country, lat: item.lat, lon: item.lon };
        weather = { demo: true, current: item.current, daily: item.daily };
      } else {
        throw networkErr; // Rethrow to show clean error UI
      }
    }

    if (request !== latestRequest) return;
    // Update state
    state.city = geo.name;
    state.country = geo.country;
    state.region = geo.region;
    state.lat = geo.lat;
    state.lon = geo.lon;
    state.weatherData = weather;

    localStorage.setItem('skypulse_last_city', state.city);
    localStorage.setItem('skypulse_place', JSON.stringify(geo));

    // Render Dashboard
    renderDashboard();
    updateActiveCityChip(state.city);
    showScene(geo, request);

  } catch (err) {
    if (request !== latestRequest) return;
    showError('Unable to Load Weather', err.message || 'Please verify the city name and try again.');
  } finally {
    if (request === latestRequest) showLoading(false);
  }
}

// Render Complete UI Dashboard
function renderDashboard() {
  if (!state.weatherData || !state.weatherData.current) return;

  const current = state.weatherData.current;
  const daily = state.weatherData.daily;
  const isDay = current.is_day === 1;
  const code = current.weather_code || 0;
  const condition = WMO_CODES[code] || { label: 'Clear Sky', icon: 'clear-day', nightIcon: 'clear-night' };
  const iconKey = isDay ? condition.icon : (condition.nightIcon || condition.icon);

  // 1. Location & Badges
  document.getElementById('cityName').textContent = state.city;
  document.getElementById('countryName').textContent = [state.region, state.country].filter(Boolean).join(', ') || 'Global Coordinates';
  
  const dayNightBadge = document.getElementById('dayNightBadge');
  dayNightBadge.textContent = isDay ? 'Day' : 'Night';
  dayNightBadge.style.color = isDay ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  dayNightBadge.style.borderColor = isDay ? 'rgba(245, 158, 11, 0.4)' : 'rgba(56, 189, 248, 0.4)';
  dayNightBadge.style.backgroundColor = isDay ? 'rgba(245, 158, 11, 0.15)' : 'rgba(56, 189, 248, 0.15)';

  // 2. Main Temperature Display
  const currentUnitSymbol = state.unit === 'fahrenheit' ? '°F' : '°C';
  document.getElementById('currentTemp').textContent = formatTemp(current.temperature_2m);
  document.getElementById('tempUnitDisplay').textContent = currentUnitSymbol;
  document.getElementById('weatherCondition').textContent = condition.label;
  document.getElementById('feelsLikeTemp').textContent = `${formatTemp(current.apparent_temperature)}${currentUnitSymbol}`;

  // 3. Daily High/Low for Hero Card
  if (daily && daily.temperature_2m_max && daily.temperature_2m_min) {
    const todayMax = formatTemp(daily.temperature_2m_max[0]);
    const todayMin = formatTemp(daily.temperature_2m_min[0]);
    document.getElementById('highLowTemp').textContent = `${todayMax}° / ${todayMin}°`;
  }

  // 4. Hero Visual Icon
  document.getElementById('weatherVisual').innerHTML = getWeatherSVG(iconKey, true);

  // 5. Updated Timestamp
  const now = new Date();
  document.getElementById('localTimeDisplay').textContent = state.weatherData.demo ? 'Offline demo · Sample data' : `Updated: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  // 6. Detailed Weather Metrics
  // Humidity
  const humidity = Math.round(current.relative_humidity_2m || 0);
  document.getElementById('humidityValue').textContent = humidity;
  document.getElementById('humidityBar').style.width = `${Math.min(humidity, 100)}%`;
  let humidityText = 'Comfortable range';
  if (humidity < 30) humidityText = 'Dry atmosphere';
  else if (humidity > 70) humidityText = 'High moisture / humid';
  document.getElementById('humidityDesc').textContent = humidityText;

  // Wind Speed & Unit
  const windSpeed = current.wind_speed_10m || 0;
  if (state.unit === 'fahrenheit') {
    const mph = (windSpeed * 0.621371).toFixed(1);
    document.getElementById('windValue').textContent = mph;
    document.getElementById('windUnit').textContent = 'mph';
  } else {
    document.getElementById('windValue').textContent = windSpeed.toFixed(1);
    document.getElementById('windUnit').textContent = 'km/h';
  }
  document.getElementById('windDirection').textContent = `Direction: ${getWindDirectionText(current.wind_direction_10m || 0)}`;

  // UV Index
  const uv = current.uv_index !== undefined ? current.uv_index : 0;
  document.getElementById('uvValue').textContent = Number(uv).toFixed(1);
  const uvBadge = document.getElementById('uvBadge');
  if (uv <= 2) {
    uvBadge.className = 'uv-badge badge-low';
    uvBadge.textContent = 'Low';
  } else if (uv <= 5) {
    uvBadge.className = 'uv-badge badge-moderate';
    uvBadge.textContent = 'Moderate';
  } else if (uv <= 7) {
    uvBadge.className = 'uv-badge badge-high';
    uvBadge.textContent = 'High';
  } else {
    uvBadge.className = 'uv-badge badge-very-high';
    uvBadge.textContent = 'Very High';
  }

  // Precipitation
  const precip = current.precipitation !== undefined ? current.precipitation : 0;
  document.getElementById('precipitationValue').textContent = Number(precip).toFixed(1);
  if (daily && daily.precipitation_probability_max) {
    document.getElementById('precipProb').textContent = `${daily.precipitation_probability_max[0] || 0}% chance today`;
  }

  // Pressure
  const pressure = Math.round(current.surface_pressure || 1013);
  document.getElementById('pressureValue').textContent = pressure;
  let pressureDesc = 'Normal Atmosphere';
  if (pressure > 1020) pressureDesc = 'High Pressure System';
  else if (pressure < 1005) pressureDesc = 'Low Pressure System';
  document.getElementById('pressureStatus').textContent = pressureDesc;

  // Sun Cycle
  document.getElementById('dayCycleStatus').textContent = isDay ? 'Daylight' : 'Night-time';
  document.getElementById('dayCycleDesc').textContent = isDay ? 'Sun is above horizon' : 'Sun is below horizon';

  // 7. 5-Day Forecast Grid
  renderForecast(daily);
}

// Render 5-Day Forecast Cards
function renderForecast(daily) {
  const container = document.getElementById('forecastContainer');
  container.innerHTML = '';

  if (!daily || !daily.time || daily.time.length === 0) return;

  const daysCount = Math.min(5, daily.time.length);
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < daysCount; i++) {
    const dateStr = daily.time[i];
    const dateObj = new Date(dateStr + 'T00:00:00');
    
    let dayName = i === 0 ? 'Today' : daysOfWeek[dateObj.getDay()];
    const formattedDate = `${monthNames[dateObj.getMonth()]} ${dateObj.getDate()}`;
    
    const weatherCode = daily.weather_code[i] || 0;
    const cond = WMO_CODES[weatherCode] || { label: 'Clear Sky', icon: 'clear-day' };
    const iconSVG = getWeatherSVG(cond.icon, false);

    const maxTemp = formatTemp(daily.temperature_2m_max[i]);
    const minTemp = formatTemp(daily.temperature_2m_min[i]);

    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <div class="forecast-day">${dayName}</div>
      <div class="forecast-date">${formattedDate}</div>
      <div class="forecast-icon-wrap">${iconSVG}</div>
      <div class="forecast-cond">${cond.label}</div>
      <div class="forecast-temps">
        <span class="forecast-max">${maxTemp}°</span>
        <span class="forecast-min">${minTemp}°</span>
      </div>
    `;

    container.appendChild(card);
  }
}

// UI State Toggles & Utilities
function showLoading(isLoading) {
  state.isLoading = isLoading;
  const loader = document.getElementById('loadingIndicator');
  const dashboard = document.getElementById('weatherDashboard');
  const submitBtn = document.getElementById('searchSubmitBtn');

  if (isLoading) {
    loader.classList.remove('hidden');
    dashboard.classList.add('loading');
    submitBtn.disabled = true;
  } else {
    loader.classList.add('hidden');
    dashboard.classList.remove('loading');
    submitBtn.disabled = false;
  }
}

function showError(title, message) {
  const alertBox = document.getElementById('errorAlert');
  document.getElementById('errorTitle').textContent = title;
  document.getElementById('errorMessage').textContent = message;
  alertBox.classList.remove('hidden');
}

function hideError() {
  document.getElementById('errorAlert').classList.add('hidden');
}

function updateActiveCityChip(cityName) {
  const chips = document.querySelectorAll('.city-chip');
  chips.forEach(chip => {
    const preset = FALLBACK_DATA[chip.dataset.city];
    const nearby = preset && Math.abs(state.lat - preset.lat) < 0.3 && Math.abs(state.lon - preset.lon) < 0.3;
    const active = (nearby && (chip.dataset.city === cityName ||
      (chip.dataset.city === 'New York' && cityName === 'New York City'))) ||
      (state.country === 'India' && chip.dataset.city === 'Delhi' && cityName === 'New Delhi');
    chip.setAttribute('aria-pressed', String(active));
    if (active) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

function setUnit(newUnit) {
  if (state.unit === newUnit) return;
  state.unit = newUnit;
  localStorage.setItem('skypulse_unit', newUnit);

  document.getElementById('unitCelsius').classList.toggle('active', newUnit === 'celsius');
  document.getElementById('unitFahrenheit').classList.toggle('active', newUnit === 'fahrenheit');

  // Rerender current data immediately without refetch
  if (state.weatherData) {
    renderDashboard();
  }
}

// Event Listeners Setup
function setupPlaces(input) {
  const panel = document.querySelector('.place-panel');
  const list = document.getElementById('places');
  const hint = document.getElementById('placeHint');
  const status = document.querySelector('.place-announcement');
  let timer, request, matches = [], active = -1;

  function close() {
    clearTimeout(timer);
    request?.abort();
    matches = [];
    active = -1;
    panel.hidden = true;
    list.replaceChildren();
    hint.textContent = status.textContent = '';
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function choose(place) {
    close();
    input.value = place.name;
    loadWeather(place.name, place);
  }

  function display(results, message) {
    matches = results;
    hint.textContent = message;
    status.textContent = message || results.length + ' places available. Use arrow keys and Enter to select.';
    results.forEach((place, index) => {
      const option = document.createElement('div');
      option.id = 'place-' + index;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      const title = document.createElement('strong');
      title.textContent = place.name;
      option.append(title, ...[place.region, place.country].filter(Boolean).map(s => ', ' + s));
      option.addEventListener('mousedown', e => e.preventDefault());
      option.addEventListener('click', () => choose(place));
      list.append(option);
    });
    panel.hidden = false;
    panel.scrollTop = 0;
    input.setAttribute('aria-expanded', String(results.length > 0));
  }

  input.addEventListener('input', () => {
    close();
    const query = input.value.trim();
    if (query.length < 2) return;
    timer = setTimeout(async () => {
      request = new AbortController();
      const { signal } = request;
      try {
        const results = await findPlaces(query, 6, signal);
        if (!signal.aborted) display(results, results.length ? '' : 'No matches. Try another spelling.');
      } catch {
        if (!signal.aborted) display([], 'Suggestions unavailable. Press Enter to search.');
      }
    }, 250);
  });

  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Escape' || e.key === 'Tab') return close();
    if (!matches.length) return;
    if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choose(matches[active]);
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const count = matches.length;
    active = e.key === 'ArrowDown' ? (active + 1) % count : (active <= 0 ? count - 1 : active - 1);
    Array.from(list.children).forEach((el, i) => el.setAttribute('aria-selected', String(i === active)));
    const selected = list.children[active];
    input.setAttribute('aria-activedescendant', selected.id);
    selected.scrollIntoView({ block: 'nearest' });
  });

  document.addEventListener('pointerdown', e => {
    if (e.target !== input && !panel.contains(e.target)) close();
  });
  document.addEventListener('focusin', e => {
    if (e.target !== input && !panel.contains(e.target)) close();
  });
  return close;
}

function savedPlace() {
  try {
    const place = JSON.parse(localStorage.getItem('skypulse_place'));
    if (place?.name === state.city && Number.isFinite(place.lat) && Number.isFinite(place.lon)) return place;
  } catch { /* Older sessions may only have the city name. */ }
}


// Commons file, thumbnail, creator, license and license URL
const scenes = {
  "Sydney": [
    "Sydney opera house side view.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Sydney_opera_house_side_view.jpg/1280px-Sydney_opera_house_side_view.jpg",
    "Mfield, Matthew Field, http://www.photography.mattfield.com",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ],
  "Mumbai": [
    "Bandra-Worli Sealink 21.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Bandra-Worli_Sealink_21.jpg/1280px-Bandra-Worli_Sealink_21.jpg",
    "Devansh15",
    "CC BY-SA 4.0",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "Delhi": [
    "Delhi fort.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Delhi_fort.jpg/1280px-Delhi_fort.jpg",
    "PerSona77",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ],
  "Paris": [
    "La Tour Eiffel vue de la Tour Saint-Jacques, Paris ao\u00fbt 2014 (2).jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/La_Tour_Eiffel_vue_de_la_Tour_Saint-Jacques%2C_Paris_ao%C3%BBt_2014_%282%29.jpg/1280px-La_Tour_Eiffel_vue_de_la_Tour_Saint-Jacques%2C_Paris_ao%C3%BBt_2014_%282%29.jpg",
    "Yann Caradec from Paris, France",
    "CC BY-SA 2.0",
    "https://creativecommons.org/licenses/by-sa/2.0"
  ],
  "London": [
    "Tower Bridge at Dawn.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Tower_Bridge_at_Dawn.jpg/1280px-Tower_Bridge_at_Dawn.jpg",
    "Fuzzypiggy",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ],
  "Dubai": [
    "Dubai Marina Skyline.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Dubai_Marina_Skyline.jpg/1280px-Dubai_Marina_Skyline.jpg",
    "Norlando Pobre",
    "CC BY 2.0",
    "https://creativecommons.org/licenses/by/2.0"
  ],
  "New York": [
    "View of Empire State Building from Rockefeller Center New York City dllu (cropped).jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_%28cropped%29.jpg/1280px-View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_%28cropped%29.jpg",
    "Dllu",
    "CC BY-SA 4.0",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "Tokyo": [
    "Shibuya Crossing, Aerial.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Shibuya_Crossing%2C_Aerial.jpg/1280px-Shibuya_Crossing%2C_Aerial.jpg",
    "David Kernan",
    "CC BY 4.0",
    "https://creativecommons.org/licenses/by/4.0"
  ]
};

async function wikiPages(host, params, signal) {
  const query = new URLSearchParams({ action:'query', format:'json', formatversion:2, origin:'*', ...params });
  const response = await fetch('https://' + host + '.org/w/api.php?' + query, {signal});
  return (await response.json()).query.pages;
}

async function cityPhoto(geo, signal) {
  const name = ({'New York City':'New York','New Delhi':'Delhi'})[geo.name] || geo.name;
  const near = (lat, lon, limit) => Math.hypot(lat - geo.lat,
    (lon - geo.lon) * Math.cos(geo.lat * Math.PI / 180)) < limit;
  const preset = FALLBACK_DATA[name];
  if (Object.hasOwn(scenes, name) && near(preset.lat, preset.lon, .24)) return scenes[name];

  // Require both a matching article title and a nearby primary coordinate.
  if (!geo.name || /[|#:\n]/.test(geo.name + geo.region + geo.country)) return;
  const titles = [geo.name, ...[geo.region, geo.country].filter(Boolean).map(s => geo.name + ', ' + s)];
  const pages = await wikiPages('en.wikipedia', {
    titles: titles.join('|'), prop:'coordinates|pageimages', piprop:'name', pilicense:'free'
  }, signal);
  const page = pages.find(p => p.coordinates?.some(c => near(c.lat,c.lon,.08)) &&
    /\.jpe?g$/i.test(p.pageimage) && !/flag|logo|map_|coat_of_arms|portrait/i.test(p.pageimage));
  if (!page) return;
  const [file] = await wikiPages('commons.wikimedia', {
    titles:'File:' + page.pageimage, prop:'imageinfo', iiprop:'url|size|extmetadata',
    iiurlwidth:1280, iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl|Attribution'
  }, signal);
  const info = file.imageinfo[0];
  if (info.width < 960 || info.width < info.height * 1.2) return;
  const m = info.extmetadata;
  const license = m.LicenseShortName.value;
  if (!/^CC BY(-SA)? [1-4]\.0$|^CC BY(-SA)? 2\.5$/.test(license)) return;
  const link = 'https://creativecommons.org/licenses/' + license.slice(3).toLowerCase().replace(' ','/');
  if (m.LicenseUrl.value.replace(/^http:/,'https:').replace(/\/$/,'') !== link) return;
  const artist = (m.Attribution || m.Artist).value.replace(/<[^>]*>/g,'').replaceAll('&amp;', '&').trim();
  if (!artist || artist.length > 150 || /unknown/i.test(artist)) return;
  return [file.title.slice(5), info.thumburl, artist, license, link];
}

let sceneController;
async function showScene(geo, request) {
  sceneController?.abort();
  sceneController = new AbortController();
  const {signal} = sceneController;
  const credit = document.querySelector('.app-footer .photo-credit');
  credit.replaceChildren();
  document.getElementById('city-scene')?.remove();
  try {
    const photo = await cityPhoto(geo, signal);
    if (!photo || request !== latestRequest) return;
    const [title, url, artist, license, terms] = photo;
    if (!/^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\//.test(url)) return;
    const image = new Image();
    image.alt = '';
    image.id = 'city-scene';
    image.referrerPolicy = 'no-referrer';
    image.src = url;
    await image.decode();
    if (signal.aborted || request !== latestRequest) return;
    const link = (label, href) => {
      const a = document.createElement('a');
      a.textContent = label;
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    };
    credit.append(link(title,'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(title)),
      ' by ' + artist + ' · ', link(license,terms), ' · cropped to fit');
    document.body.prepend(image);
  } catch { /* Weather remains usable without a photograph. */ }
}

function setupScene() {
  const credit = document.createElement('p');
  credit.className = 'photo-credit';
  document.querySelector('.app-footer').append(credit);
  const style = document.createElement('style');
  style.textContent = `
    #city-scene {position:fixed; inset:0; width:100%; height:100%; object-fit:cover;
      pointer-events:none; filter:brightness(.42) saturate(.9); opacity:.85}
    @media(prefers-reduced-motion:no-preference){#city-scene{animation:scene-in .65s ease-out}}
    @keyframes scene-in{from{opacity:0}}
    .photo-credit{color:#eee;font-size:.8rem;overflow-wrap:anywhere}
    .photo-credit a{color:#b7eaff;text-decoration:underline}
    .photo-credit:empty{display:none}
  `;
  document.head.append(style);
}

function initApp() {
  setupScene();
  const searchForm = document.getElementById('searchForm');
  const cityInput = document.getElementById('cityInput');
  const clearBtn = document.getElementById('clearBtn');
  const errorDismissBtn = document.getElementById('errorDismissBtn');
  const unitCelsius = document.getElementById('unitCelsius');
  const unitFahrenheit = document.getElementById('unitFahrenheit');
  const cityChips = document.querySelectorAll('.city-chip');

  // Unit Toggle Buttons
  unitCelsius.addEventListener('click', () => setUnit('celsius'));
  unitFahrenheit.addEventListener('click', () => setUnit('fahrenheit'));

  // Initialize active button state from storage
  if (state.unit === 'fahrenheit') {
    unitCelsius.classList.remove('active');
    unitFahrenheit.classList.add('active');
  }

  const closePlaces = setupPlaces(cityInput);

  // Search Submission
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    closePlaces();
    const query = cityInput.value.trim();
    if (query) {
      loadWeather(query);
    }
  });

  // Clear Input Button
  cityInput.addEventListener('input', () => {
    clearBtn.classList.toggle('visible', cityInput.value.length > 0);
  });

  clearBtn.addEventListener('click', () => {
    closePlaces();
    cityInput.value = '';
    clearBtn.classList.remove('visible');
    cityInput.focus();
  });

  // Dismiss Error Alert
  errorDismissBtn.addEventListener('click', hideError);

  // Quick Preset City Chips
  cityChips.forEach(chip => {
    chip.addEventListener('click', () => {
      closePlaces();
      const city = chip.dataset.city;
      cityInput.value = city;
      clearBtn.classList.add('visible');
      loadWeather(city);
    });
  });

  // Initial Weather Load
  loadWeather(state.city, savedPlace());
}

// Run application on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
