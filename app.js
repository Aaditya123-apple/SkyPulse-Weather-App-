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
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index&timeformat=unixtime&past_days=1&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,precipitation,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=${encodeURIComponent(timezone)}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather telemetry server responded with status ${response.status}`);
  }
  
  const data = await response.json();
  // A local midday anchor keeps calendar dates stable across offset changes.
  const today = localStamp(data, data.current.time).slice(0,10);
  const dates = data.daily.time.map(t => localStamp(data,t + 43200).slice(0,10));
  const start = dates.findIndex(day => day > today);
  const index = dates.indexOf(today);
  data.today = Object.fromEntries(Object.entries(data.daily).map(([key,values])=>[key,values[index]]));
  data.daily.time = dates;
  for (const key of Object.keys(data.daily)) {
    data.daily[key] = start < 0 ? [] : data.daily[key].slice(start,start + 5);
  }
  return data;
}

// Main Weather Fetch Coordinator
let latestRequest = 0;
async function loadWeather(cityName, selected) {
  const request = ++latestRequest;
  sceneController?.abort();

  showLoading(true);
  hideError();

  try {
    let geo;
    let weather, scene;

    try {
      // 1. Resolve City Coordinates
      geo = selected || FEATURED.find(city => city.name.toLowerCase() === cityName.trim().toLowerCase())
        || await fetchCityCoordinates(cityName);
      if (request !== latestRequest) return;
      scene = prepareScene(geo, request);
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
    resetHours(weather);

    localStorage.setItem('skypulse_last_city', state.city);
    localStorage.setItem('skypulse_place', JSON.stringify(geo));

    // Render Dashboard
    renderDashboard();
    updateActiveCityChip(state.city);
    illustrate(weather.current);
    showScene(scene || prepareScene(geo, request), request, geo);

  } catch (err) {
    if (request !== latestRequest) return;
    sceneController?.abort();
    showError('Unable to Load Weather', err.message || 'Please verify the city name and try again.');
  } finally {
    if (request === latestRequest) showLoading(false);
  }
}

// Render Complete UI Dashboard
function renderDashboard(scrubbing = false) {
  if (!state.weatherData || !state.weatherData.current) return;

  const current = preview || state.weatherData.current;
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
  const today = state.weatherData.today;
  const degree = n => Number.isFinite(n) ? formatTemp(n)+'°' : '—';
  byId('highLowTemp').textContent = degree(today?.temperature_2m_max)+' / '+degree(today?.temperature_2m_min);

  // 4. Hero Visual Icon
  document.getElementById('weatherVisual').innerHTML = getWeatherSVG(iconKey, true);

  paintTime(state.weatherData,current);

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
  const chance = today?.precipitation_probability_max;
  byId('precipProb').textContent = Number.isFinite(chance) ? chance+'% chance today' : '—';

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
  if (!scrubbing) renderForecast(daily);
  document.getElementById('relativeWeather').textContent = relativeWeather({...state.weatherData,current});
  if (!scrubbing) renderComparison();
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
    
    let dayName = state.weatherData.demo && i === 0 ? 'Today' : daysOfWeek[dateObj.getDay()];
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
function setupPlaces(input, chooseCity = loadWeather) {
  const root = input.closest('.place-search');
  const panel = root.querySelector('.place-panel');
  const list = root.querySelector('[role=listbox]');
  const hint = panel.lastElementChild;
  const status = root.querySelector('.place-announcement');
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
    chooseCity(place.name, place);
  }

  function display(results, message) {
    matches = results;
    hint.textContent = message;
    status.textContent = message || results.length + ' places available. Use arrow keys and Enter to select.';
    results.forEach((place, index) => {
      const option = document.createElement('div');
      option.id = list.id + '-place-' + index;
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
  return (await response.json()).query?.pages || [];
}

async function cityPhoto(geo, signal) {
  const name = ({'New York City':'New York','New Delhi':'Delhi'})[geo.name] || geo.name;
  const near = (lat, lon, limit) => Math.hypot(lat - geo.lat,
    (lon - geo.lon) * Math.cos(geo.lat * Math.PI / 180)) < limit;
  const preset = FALLBACK_DATA[name];
  if (Object.hasOwn(scenes, name) && near(preset.lat, preset.lon, .24)) return scenes[name];

  // Require both a matching article title and a nearby primary coordinate.
  if (!geo.name || /[|#:\n]/.test(geo.name + geo.region + geo.country)) return;
  const titles = [geo.name, geo.name.replace(/[’']+$/, ''), ...[geo.region, geo.country].filter(Boolean).map(s => geo.name + ', ' + s)];
  const pages = await wikiPages('en.wikipedia', {
    redirects:1, titles: [...new Set(titles)].join('|'), prop:'coordinates|pageimages', piprop:'name', pilicense:'free'
  }, signal);
  const page = pages.find(p => p.coordinates?.some(c => near(c.lat,c.lon,.08)) &&
    /\.jpe?g$/i.test(p.pageimage) && !/flag|logo|map_|coat_of_arms|portrait/i.test(p.pageimage));
  const fields = {iiprop:'url|size|extmetadata', iiurlwidth:1280,
    iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl|Attribution'};
  if (page) {
    const [file] = await wikiPages('commons.wikimedia', {
      ...fields, titles:'File:' + page.pageimage, prop:'imageinfo'
    }, signal);
    const exact = licensedPhoto(file);
    if (exact) return exact;
  }
  // One bounded Commons query. Only accept geotagged views, never a name alone.
  const files = await wikiPages('commons.wikimedia', {
    ...fields, generator:'geosearch', ggscoord:geo.lat + '|' + geo.lon,
    ggsnamespace:6, ggsradius:2000, ggslimit:10, prop:'coordinates|imageinfo'
  }, signal);
  for (const file of files) {
    const point = file.coordinates?.find(c => near(c.lat,c.lon,.018));
    if (!point || !/\.jpe?g$/i.test(file.title) ||
        !/skyline|panorama|cityscape|landscape|aerial view|waterfront|harbour|mountain view|village view|view of the town|riverfront|seafront|townscape|city centre|city center/i.test(file.title)) continue;
    const photo = licensedPhoto(file);
    if (photo) return [...photo, 'Nearby photo (' + point.lat.toFixed(5) + ', ' + point.lon.toFixed(5) + ') · '];
  }
}

function licensedPhoto(file) {
  const info = file?.imageinfo?.[0];
  if (!info?.extmetadata?.LicenseShortName || !info.extmetadata.LicenseUrl ||
      !(info.extmetadata.Attribution || info.extmetadata.Artist)) return;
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

// Retain only verified results in this tab. Keep decoded image memory bounded.
const photoCache = new Map();
const imageCache = new Map();
function remember(cache, key, value, limit) {
  cache.delete(key);
  cache.set(key, value);
  if (cache.size > limit) cache.delete(cache.keys().next().value);
}

let sceneController;
async function prepareScene(geo, request) {
  sceneController = new AbortController();
  const {signal} = sceneController;
  try {
    const key = JSON.stringify([geo.lat, geo.lon, geo.name, geo.region, geo.country]);
    const photo = photoCache.get(key) || await cityPhoto(geo, signal);
    if (!photo || signal.aborted || request !== latestRequest) return;
    const url = photo[1];
    if (!/^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\//.test(url)) return;
    const compact = innerWidth <= 740 || navigator.connection?.saveData;
    const src = compact ? url.replace('/1280px-', '/960px-') : url;
    const image = imageCache.get(src) || new Image();
    if (!image.src) {
      image.alt = '';
      image.id = 'city-scene';
      image.referrerPolicy = 'no-referrer';
      image.decoding = 'async';
      image.src = src;
    }
    const cancel = () => { if (!image.complete) image.removeAttribute('src'); };
    signal.addEventListener('abort', cancel, {once:true});
    try {
      try {
        await image.decode();
      } catch {
        if (signal.aborted || src === url) return;
        image.src = url;
        await image.decode();
      }
    } finally {
      signal.removeEventListener('abort', cancel);
    }
    if (signal.aborted || request !== latestRequest) return;
    remember(photoCache, key, photo, 24);
    remember(imageCache, src, image, 4);
    return {image, photo};
  } catch { /* Missing scenery never blocks weather. */ }
}

// Only called after the forecast for this request has rendered.
async function showScene(pending, request, geo) {
  const terrain = new AbortController();
  const cancel = () => terrain.abort();
  const signal = sceneController.signal;
  signal.addEventListener('abort', cancel, {once:true});
  // Give cached and fast photos priority. A slow Commons request cannot
  // indefinitely postpone geographic coverage.
  let timer;
  const deadline = new Promise(resolve => { timer = setTimeout(resolve, 900); });
  const first = await Promise.race([pending, deadline]);
  clearTimeout(timer);
  if (request !== latestRequest) return;
  if (!first) showTerrain(geo, request, terrain.signal);
  const ready = await pending;
  if (ready) cancel();
  if (!ready || request !== latestRequest) return;
  const {image, photo:[title, , artist, license, terms]} = ready;
  const credit = document.querySelector('.app-footer .photo-credit');
  const link = (label, href) => {
    const a = document.createElement('a');
    a.textContent = label;
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  };
  document.getElementById('weather-art')?.remove();
  document.getElementById('regional-terrain')?.remove();
  credit.replaceChildren(ready.photo[5] || '', link(title,'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(title)),
    ' by ' + artist + ' · ', link(license,terms), ' · cropped to fit');
  document.body.prepend(image);
}


// NASA GIBS WMS 1.1.1, EPSG:4326 BBOX order west,south,east,north.
// One regional image, or two pieces when crossing the antimeridian.
async function showTerrain({lat, lon}, request, signal) {
  if (![lat,lon].every(Number.isFinite) || Math.abs(lat)>90 || Math.abs(lon)>180) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'regional-terrain';
  canvas.setAttribute('aria-hidden','true');
  const portrait = innerWidth < innerHeight;
  const w = canvas.width = portrait ? 560 : 1024;
  const h = canvas.height = portrait ? 840 : 640;
  const halfHeight = h / 360;
  const halfWidth = w / (360 * Math.max(.1, Math.cos(lat*Math.PI/180)));
  const south = Math.max(-90,lat-halfHeight), north = Math.min(90,lat+halfHeight);
  const west = lon-halfWidth, east = lon+halfWidth;
  const y = Math.round((lat+halfHeight-north)*180);
  const height = Math.round((north-south)*180);
  const ctx = canvas.getContext('2d');
  // Preserve the exact center even at a pole. Leave out-of-grid pixels dark.
  const parts = west < -180 ? [[west+360,180],[-180,east]] :
    east > 180 ? [[west,180],[-180,east-360]] : [[west,east]];
  let x = 0;
  try {
    await Promise.all(parts.map(async ([left,right], i) => {
      const offset = x;
      const width = i === parts.length-1 ? w-x : Math.round(w*(right-left)/(2*halfWidth));
      x += width;
      if (!width) return;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      const stop = () => img.removeAttribute('src');
      signal.addEventListener('abort',stop,{once:true});
      try {
        img.src = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&SRS=EPSG:4326&FORMAT=image/jpeg' +
          '&WIDTH=' + width + '&HEIGHT=' + height + '&BBOX=' +
          [left,south,right,north].map(n=>n.toFixed(7)).join(',');
        await img.decode();
        ctx.drawImage(img,offset,y,width,height);
      } finally {
        signal.removeEventListener('abort',stop);
      }
    }));
    if (signal.aborted || request !== latestRequest) return;
    const source = document.createElement('a');
    source.href = 'https://nasa-gibs.github.io/gibs-api-docs/#data-use-guidance-and-acknowledgements';
    source.textContent = 'NASA GIBS · Blue Marble';
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.title = "We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS).";
    document.getElementById('weather-art')?.remove();
    document.querySelector('.photo-credit').replaceChildren(
      'Regional satellite imagery and shaded relief · centered at ' +
      lat.toFixed(4) + ', ' + lon.toFixed(4) + ' · ', source, ' · archival imagery');
    document.body.prepend(canvas);
  } catch { /* Keep the labeled illustration if the map service fails. */ }
}

// Original landscape drawn in place, independent of photos or network access.
function illustrate(current) {
  const day = !!current.is_day;
  const wet = current.weather_code >= 51;
  const sky = !day ? ['#090e2e','#33458a','#b179a9'] :
    wet ? ['#15283e','#618499','#dbbcae'] : ['#0c3963','#57bbe6','#ffbf80'];
  const marks = Array.from({length:90}, (_,i) => {
    const x = (i*173)%1200, y = (i*97)% (wet ? 700 : 330);
    return wet ? '<path d="M'+x+' '+y+'l-7 19" stroke="#cef4ff" opacity=".38"/>' :
      day ? '' : '<circle cx="'+x+'" cy="'+y+'" r="'+(i%3+1)/2+'" fill="white"/>';
  }).join('');
  const art = document.createElement('div');
  art.id = 'weather-art';
  art.setAttribute('aria-hidden','true');
  art.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="horizonSky" x2="0" y2="1">
        <stop stop-color="${sky[0]}"/><stop offset=".43" stop-color="${sky[1]}"/>
        <stop offset=".66" stop-color="${sky[2]}"/><stop offset="1" stop-color="#093b60"/>
      </linearGradient>
      <radialGradient id="sunGlow"><stop stop-color="#fff5bc" stop-opacity=".78"/><stop offset="1" stop-color="#ffd4a2" stop-opacity="0"/></radialGradient>
      <path id="firTree" d="M0 0l-9 23h5l-12 22h7l-15 25h48L9 45h7L4 23h5Z"/>
    </defs>
    <rect width="1200" height="800" fill="url(#horizonSky)"/>
    <g opacity="${wet ? .28 : 1}"><circle cx="708" cy="174" r="175" fill="url(#sunGlow)"/>
    <circle cx="708" cy="174" r="${day ? 54 : 36}" fill="${day ? '#fff3be' : '#e5faff'}"/></g>
    <path fill="#d3ecff" opacity="${wet ? .48 : .26}" d="M0 145Q85 61 181 133Q259 98 322 173Q444 159 594 210L0 189ZM1200 115Q1090 80 1020 166Q884 135 832 214L643 238L1200 229Z"/>
    <path fill="#546c91" d="M0 320L215 212L368 367L514 242L610 342L768 279L872 363L1055 180L1200 310V515H0Z"/>
    <path fill="#d6ebf3" d="M427 317L514 242L579 310L530 283L507 311L491 288ZM935 300L1055 180L1140 256L1064 222L1030 269L1022 244Z"/>
    <path fill="#245378" d="M0 243L230 418L367 324L605 490L868 337L994 383L1200 279V521H0Z"/>
    <path fill="#123850" d="M0 372Q374 398 547 532L0 564ZM1200 348Q850 401 692 521L1200 578Z"/>
    <path stroke="#fff0c5" opacity=".58" stroke-width="3" d="M657 536h93m-118 13h74m-41 13h133m-184 22h99m-44 26h107m-184 24h158"/>
    <g fill="#071f33"><path d="M0 510Q435 559 694 800H0ZM1200 537Q887 549 539 800H1200Z"/>
    ${Array.from({length:72},(_,i)=>'<use href="#firTree" transform="translate('+(i%2 ? 1200 : 0)+' 0) scale('+(i%2 ? -1 : 1)+' 1) translate('+Math.floor(i/2)*17+' '+(445+i*3-(i*47)%79)+') scale(2.2)"/>').join('')}</g>
    ${marks}
  </svg>`;
  document.getElementById('regional-terrain')?.remove();
  document.getElementById('city-scene')?.remove();
  document.getElementById('weather-art')?.remove();
  document.body.prepend(art);
  document.querySelector('.photo-credit').textContent = 'Weather illustration';
}

function setupScene() {
  const credit = document.createElement('p');
  credit.className = 'photo-credit';
  document.querySelector('.app-footer').append(credit);
  const style = document.createElement('style');
  style.textContent = `
    #weather-art {position:fixed;inset:0;pointer-events:none;filter:brightness(.45);opacity:.9}
    #regional-terrain {position:fixed;inset:0;width:100%;height:100%;object-fit:cover;
      pointer-events:none;filter:brightness(.58) saturate(1.15)}
    #city-scene {position:fixed; inset:0; width:100%; height:100%; object-fit:cover;
      pointer-events:none; filter:brightness(.42) saturate(.9); opacity:.85}
    @media(prefers-reduced-motion:no-preference){#city-scene{animation:scene-in .18s ease-out}}
    @keyframes scene-in{from{opacity:.38}}
    .photo-credit{color:#eee;font-size:.8rem;overflow-wrap:anywhere}
    .photo-credit a{color:#b7eaff;text-decoration:underline}
    .photo-credit:empty{display:none}
  `;
  document.head.append(style);
}


function localStamp(weather, seconds) {
  const fmt = new Intl.DateTimeFormat('sv-SE', {timeZone:weather.timezone,
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  return fmt.format(seconds * 1000);
}

function relativeWeather(weather) {
  if (!weather?.hourly || weather.demo) return '';
  const now = weather.current.time;
  const today = localStamp(weather, now);
  const yesterday = new Date(Date.parse(today.slice(0,10) + 'T00:00Z') - 86400000).toISOString().slice(0,10);
  const hours = weather.hourly.time;
  const current = hours.findLastIndex(t => t <= now);
  if (current < 0 || localStamp(weather,hours[current]).slice(0,13) !== today.slice(0,13)) return '';
  const previous = hours.findLastIndex(t => Math.abs(t-now+86400)<10800 && localStamp(weather,t).slice(0,13) === yesterday + today.slice(10,13));
  const temps = weather.hourly.temperature_2m;
  if (![temps[current],temps[previous]].every(Number.isFinite)) return '';
  const delta = temps[current] - temps[previous];
  const f = state.unit === 'fahrenheit';
  const amount = Math.round(Math.abs(delta) * (f ? 1.8 : 1) * 10) / 10;
  if (!amount) return 'Same temperature as yesterday at this time';
  return (delta > 0 ? '+' : '−') + amount + (f ? '°F' : '°C') +
    (delta > 0 ? ' warmer' : ' cooler') + ' than yesterday at this time';
}

let otherCity, compareRequest = 0;
function renderComparison() {
  const box = document.querySelector('#cityPair');
  box.replaceChildren();
  if (!otherCity || !state.weatherData) return;
  for (const [name, weather] of [[ [state.city,state.region,state.country].filter(Boolean).join(', '),state.weatherData],
      [otherCity.name,otherCity.weather]]) {
    const card = document.createElement('article');
    const line = (tag, value) => {
      const el = document.createElement(tag);
      el.textContent = value;
      card.append(el);
    };
    line('h3', name);
    if (weather.demo) {
      line('p','Offline sample · live comparison unavailable');
    } else {
      const c = weather.current;
      const temp = t => Number.isFinite(t) ? formatTemp(t) + (state.unit === 'fahrenheit' ? '°F' : '°C') : '—';
      line('p','Live · ' + localStamp(weather,c.time) + ' local');
      line('strong',temp(c.temperature_2m) + ' · ' + (WMO_CODES[c.weather_code]?.label || '—'));
      line('p','Feels like ' + temp(c.apparent_temperature));
      if (Number.isFinite(c.relative_humidity_2m)) line('p','Humidity ' + c.relative_humidity_2m + '%');
      if (Number.isFinite(c.precipitation)) line('p','Precipitation ' + c.precipitation + ' mm');
      line('small',relativeWeather(weather));
    }
    box.append(card);
  }
}

function setupComparison() {
  const delta = document.createElement('p');
  delta.id = 'relativeWeather';
  document.querySelector('.temp-condition-row').after(delta);
  const area = document.createElement('section');
  area.id = 'comparison';
  area.innerHTML = `
    <style>
      #relativeWeather:not(:empty){margin:12px 0;color:#a9f3df;font-weight:700;font-size:1.05rem}
      #comparison{position:relative;z-index:5}
      #comparison button{border:1px solid #8fd8ff66;background:#112336;border-radius:24px;color:white;padding:10px 18px;cursor:pointer;font:inherit}
      #comparison button:hover{background:#1a405c}
      #compareBody{margin-top:12px}
      #comparison form{padding-left:16px;background:#0b1728}
      #comparison input{width:100%;color:white}
      #compareMessage,#compareHint:not(:empty){padding:10px;color:#d6eeff}
      #compareMessage:empty{display:none}
      #cityPair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
      #cityPair article{padding:20px;background:#091523ed;color:#dceafa;border:1px solid #ffffff26;border-radius:18px;overflow-wrap:anywhere;margin-top:12px}
      #cityPair strong{display:block;font-size:1.35rem;color:white;margin:10px 0}
      #cityPair small{color:#a9f3df}
      @media(max-width:620px){#cityPair{grid-template-columns:1fr}}
    </style>
    <button id="compareToggle" aria-controls="compareBody" aria-expanded="false">Compare cities</button>
    <div id="compareBody" hidden>
      <div class="place-search">
        <form class="search-box">
          <input id="secondCity" role="combobox" aria-label="Second city" aria-expanded="false" aria-autocomplete="list" aria-controls="secondPlaces" autocomplete="off" placeholder="Search a second city">
          <button>Compare</button>
        </form>
        <div class="place-panel" hidden>
          <div id="secondPlaces" role="listbox" aria-label="Second city matches"></div>
          <div id="compareHint"></div>
        </div>
        <div class="place-announcement" role="status"></div>
      </div>
      <p id="compareMessage" role="status"></p>
      <div id="cityPair" aria-live="polite"></div>
    </div>`;
  document.querySelector('.search-section').after(area);
  const input = area.querySelector('input');
  const message = area.querySelector('#compareMessage');
  const toggle = area.querySelector('#compareToggle');
  const body = area.querySelector('#compareBody');
  const close = setupPlaces(input, compare);
  toggle.onclick = () => {
    body.hidden = !body.hidden;
    toggle.setAttribute('aria-expanded',String(!body.hidden));
    toggle.textContent = body.hidden ? 'Compare cities' : 'Close comparison';
    if (!body.hidden) return input.focus();
    ++compareRequest;
    close();
    input.value = message.textContent = '';
    otherCity = null;
    renderComparison();
  };
  area.querySelector('form').onsubmit = e => {
    e.preventDefault();
    close();
    if (input.value.trim()) compare(input.value.trim());
  };
  async function compare(query, selected) {
    const token = ++compareRequest;
    otherCity = null;
    renderComparison();
    message.textContent = 'Loading comparison…';
    try {
      const geo = selected || await fetchCityCoordinates(query);
      if (token !== compareRequest) return;
      const weather = await fetchWeatherData(geo.lat,geo.lon,geo.timezone);
      if (token !== compareRequest) return;
      otherCity = {name:[geo.name,geo.region,geo.country].filter(Boolean).join(', '),weather};
      message.textContent = '';
      renderComparison();
    } catch {
      if (token === compareRequest) message.textContent = 'Could not load that city. Try another search.';
    }
  }
}


const byId = id => document.getElementById(id);
let preview = null, hours = [], light;
function setupTime() {
  const panel = document.createElement('section');
  panel.id = 'timeline';
  panel.innerHTML = `
    <style>
      #timeline{grid-column:1/-1;border-radius:22px;padding:16px 20px;color:white;border:1px solid #ffffff30;background:#0c1b32ed}
      #timeline header,#timeline footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      #timeline header label{font-weight:800;font-size:1.04rem}
      #timeReadout{font-size:.89rem;color:#c8ebff;margin-right:auto}
      #timeline button{font:inherit;font-weight:700;font-size:.84rem;cursor:pointer;min-height:42px;padding:0 16px;border-radius:25px;border:1px solid #ffffff44;background:#ffffff0e;color:white}
      #timeline #story{background:#b6f4ec;color:#08243a}
      #timeline button:disabled{opacity:.55;cursor:default}
      #hour{appearance:none;width:100%;display:block;height:42px;margin:3px 0;background:linear-gradient(90deg,#635aae,#ef9396 25%,#ffdc8a 34%,#73deff 50%,#ffc174 68%,#cb739c 79%,#6052ad) center/100% 8px no-repeat;cursor:pointer}
      #hour::-webkit-slider-thumb{appearance:none;width:23px;height:23px;border-radius:50%;background:white;border:4px solid #234264;box-shadow:0 0 0 2px white}
      #timeline footer{justify-content:space-between;color:#c4d4ea;font-size:.78rem}
      #timeline :focus-visible{outline:3px solid #80eaff;outline-offset:3px}
      #skyLight::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#14144033,#fe7e502e);opacity:var(--sunset)}
      #skyLight{position:fixed;inset:0;pointer-events:none;z-index:0}
      .app-container :is(.hero-card,.metric-card,.forecast-card,#timeline){box-shadow:var(--cast),inset 0 1px 0 var(--rim);background-image:linear-gradient(var(--angle),var(--wash),transparent 85%)}
      @media(prefers-reduced-motion:no-preference){
        .app-container :is(.hero-card,.metric-card,.forecast-card,#timeline){transition:box-shadow .26s,transform .2s}
        #skyLight::after{transition:opacity .35s}
        #skyLight>div{transition:transform .32s ease-out,background-color .3s}
      }
      @media(max-width:620px){#timeline{padding:14px}#timeReadout{flex-basis:100%}#timeline #story{margin-left:auto}}
    </style>
    <header><label for="hour">Time travel</label><span id="timeReadout"></span>
    <button id="nowButton">Now</button><button id="story">↓ Story PNG</button></header>
    <input type="range" id="hour" min="0" step="1" aria-describedby="timeReadout">
    <footer><span id="firstHour"></span><span id="sunHours"></span><span id="lastHour"></span></footer>
    <div role="status" id="storyStatus"></div>`;
  byId('weatherDashboard').prepend(panel);
  const sky = document.createElement('div');
  sky.id = 'skyLight';
  sky.innerHTML = '<div style="width:48vmin;height:48vmin;border-radius:50%;mask-image:radial-gradient(black 5%,transparent 70%)"></div>';
  document.querySelector('.app-container').before(sky);
  byId('hour').oninput = e => { preview = hours[+e.target.value]; renderDashboard(true); };
  byId('nowButton').onclick = () => { preview = null; renderDashboard(true); };
  byId('story').onclick = saveStory;
}

function resetHours(w) {
  preview = null;
  hours = [];
  byId('storyStatus').textContent = '';
  if (!w.demo && w.hourly?.time) {
    const date = localStamp(w,w.current.time).slice(0,10);
    const fields = 'temperature_2m apparent_temperature weather_code is_day relative_humidity_2m wind_speed_10m wind_direction_10m precipitation surface_pressure uv_index'.split(' ');
    w.hourly.time.forEach((time,i) => {
      if (Math.abs(time-w.current.time)>90000 || localStamp(w,time).slice(0,10)!==date) return;
      if (!fields.every(k=>Number.isFinite(w.hourly[k]?.[i]))) return;
      hours.push(Object.fromEntries(['time',...fields].map(k=>[k,w.hourly[k][i]])));
    });
  }
  const range = byId('hour');
  range.max = Math.max(0,hours.length-1);
  range.disabled = hours.length < 2;
  byId('firstHour').textContent = hours.length ? localStamp(w,hours[0].time).slice(-5) : '';
  byId('lastHour').textContent = hours.length ? localStamp(w,hours.at(-1).time).slice(-5) : '';
}

function paintTime(w,c) {
  const range = byId('hour');
  const stamp = w.demo ? 'Offline sample' : localStamp(w,c.time);
  const mode = w.demo ? '' : preview ? 'Hourly preview · ' : 'Live · ';
  if (!preview) range.value = Math.max(0,hours.findLastIndex(h=>h.time<=c.time));
  byId('nowButton').disabled = !preview;
  byId('timeReadout').textContent = mode + stamp + (w.demo ? '' : ' local');
  byId('localTimeDisplay').textContent = mode + stamp;
  range.setAttribute('aria-valuetext',mode + stamp + ', ' + byId('currentTemp').textContent + byId('tempUnitDisplay').textContent + ', ' + byId('weatherCondition').textContent);
  const {sunrise:r,sunset:s} = w.today || {};
  const normal = Number.isFinite(r) && s>r && s-r<86400;
  byId('sunHours').textContent = range.disabled ? 'Hourly preview unavailable' : normal ?
    '↑ ' + localStamp(w,r).slice(-5) + '   ↓ ' + localStamp(w,s).slice(-5) : 'Local hours';
  const hour = w.demo ? (c.is_day ? 12 : 0) : +stamp.slice(11,13) + +stamp.slice(14)/60;
  const phase = normal ? (c.time-r)/(s-r) : (hour-6)/12;
  const arc = Math.sin(Math.PI*Math.max(0,Math.min(1,phase)));
  const day = !!c.is_day;
  const warmth = day ? (1-arc)**2 : 0;
  const x = 10 + 80*(day ? Math.min(1,Math.max(0,phase)) : Math.min(1,((hour+6)%24)/12));
  const y = day ? 52-43*arc : 13+Math.abs(hour-12);
  const tint = day ? (warmth>.22 ? '#ffa269' : '#61cdff') : '#7674e8';
  light = {day,warmth,x,tint};
  const sky = byId('skyLight');
  sky.style.setProperty('--sunset',warmth);
  sky.style.background = day ? 'linear-gradient(175deg,rgba(32,128,208,.20),rgba(255,145,68,'+(.025+.28*warmth)+'))' :
    'linear-gradient(165deg,#060e3980,#53259030)';
  sky.firstChild.style.transform = 'translate(calc('+x+'vw - 24vmin),calc('+y+'vh - 24vmin))';
  sky.firstChild.style.backgroundColor = day ? '#ffdd9059' : '#c6cfff39';
  const root = document.documentElement.style;
  root.setProperty('--cast',(50-x)*.55+'px '+(8+arc*13)+'px 38px #0008');
  root.setProperty('--angle',(70+x)+'deg');
  root.setProperty('--rim',tint+'77');
  root.setProperty('--wash',tint+(day?'26':'1e'));
}

function saveStory() {
  const w = state.weatherData, c = preview || w.current;
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1920;
  const g = canvas.getContext('2d');
  const {day,warmth,x} = light;
  const sky = g.createLinearGradient(0,0,0,1680);
  const colors = !day ? ['#070f32','#483a94','#db85ad'] :
    warmth>.22 ? ['#321943','#c34b68','#ffc067'] : ['#082952','#1175af','#8ce7df'];
  colors.forEach((color,i)=>sky.addColorStop(i*.5,color));
  g.fillStyle=sky; g.fillRect(0,0,1080,1920);
  const disc = (cx,cy,r,color) => {
    g.fillStyle=color; g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.fill();
  };
  if (!day) for(let i=1;i<126;i++) disc(i*307%1080,i*i*37%1360,1+i%3,'#ffffff88');
  const ox = 250+x*5.8;
  for(let i=5;i>0;i--) disc(ox,1190,208+i*55,'#fff3ce13');
  disc(ox,1190,208,day?'#fff4c2':'#eeeaff');
  for(let k=0;k<6;k++){
    g.beginPath(); g.moveTo(0,1920);
    for(let j=0;j<=1080;j+=4)g.lineTo(j,1270+k*79+92*Math.sin(j/238+k*2)+24*Math.cos(j/81+k));
    g.lineTo(1080,1920);g.closePath();
    g.fillStyle=['#182c5559','#16294e77','#162949aa','#112544cc','#0c1d3aed','#07172e'][k];
    g.fill();g.strokeStyle='#ffffff44';g.lineWidth=2;g.stroke();
  }
  function type(str,size,y,weight=700,color='#fff',left=80,width=920){
    g.fillStyle=color; g.font=weight+' '+size+'px Arial, sans-serif';
    g.fillText(str,left,y,width);
  }
  type('SkyPulse',45,202);
  type(w.demo?'SAMPLE':preview?'HOURLY PREVIEW':'LIVE WEATHER',26,200,700,'#fff',730,270);
  g.fillStyle='#ffffff66';g.fillRect(80,242,920,2);
  type(state.city,112,399);
  type([state.region,state.country].filter(Boolean).join('  /  '),38,465,400);
  type(byId('currentTemp').textContent+byId('tempUnitDisplay').textContent,274,780);
  type(byId('weatherCondition').textContent,62,886);
  type(w.demo?'Offline sample':localStamp(w,c.time)+'   /   LOCAL TIME',34,960,400);
  type('FEELS LIKE',26,1655,700,'#9ddcd9');
  type(byId('feelsLikeTemp').textContent,58,1726);
  type('HUMIDITY',26,1655,700,'#9ddcd9',590);
  type(byId('humidityValue').textContent+'%',58,1726,700,'#fff',590);
  type(w.demo?'Illustrative sample data':'Weather data by Open-Meteo · CC BY 4.0',24,1804,400,'#bcd1e1');
  canvas.toBlob(blob=>{
    if (!blob) { byId('storyStatus').textContent='PNG unavailable. Try again.'; return; }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='SkyPulse-Story.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  },'image/png');
}

function initApp() {
  setupTime();
  setupComparison();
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
