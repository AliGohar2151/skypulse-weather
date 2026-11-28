/**
 * Atmosphere Weather Dashboard
 * Architecture: Modular Vanilla JavaScript (ES6+)
 * Author: Ali Gohar
 */

'use strict';

// ============================================================================
// Configuration & Constants
// ============================================================================
const CONFIG = {
    DEFAULT_API_KEY: '23008f292c22ab5609c21fe9abbb56e6',
    BASE_URL: 'https://api.openweathermap.org/data/2.5',
    STORAGE_KEYS: {
        API_KEY: 'atmosphere_custom_api_key',
        RECENT_SEARCHES: 'atmosphere_recent_searches',
        UNIT: 'atmosphere_preferred_unit'
    },
    DEFAULT_CITY: 'London',
    MAX_RECENT_SEARCHES: 6
};

// ============================================================================
// Application State
// ============================================================================
const state = {
    unit: localStorage.getItem(CONFIG.STORAGE_KEYS.UNIT) || 'metric', // 'metric' (°C) | 'imperial' (°F)
    currentCity: null,
    currentCoords: null,
    weatherData: null,
    forecastData: null,
    recentSearches: JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.RECENT_SEARCHES)) || ['London', 'Tokyo', 'New York', 'Paris'],
    customApiKey: localStorage.getItem(CONFIG.STORAGE_KEYS.API_KEY) || null,
    isLoading: false
};

// ============================================================================
// SVG Weather Icons Registry (Clean, Scalable Vector Visuals)
// ============================================================================
const ICONS = {
    sun: `<svg viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="14" fill="#F59E0B" />
        <g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">
            <line x1="32" y1="6" x2="32" y2="12" />
            <line x1="32" y1="52" x2="32" y2="58" />
            <line x1="6" y1="32" x2="12" y2="32" />
            <line x1="52" y1="32" x2="58" y2="32" />
            <line x1="13.6" y1="13.6" x2="17.8" y2="17.8" />
            <line x1="46.2" y1="46.2" x2="50.4" y2="50.4" />
            <line x1="13.6" y1="50.4" x2="17.8" y2="46.2" />
            <line x1="46.2" y1="17.8" x2="50.4" y2="13.6" />
        </g>
    </svg>`,

    moon: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M44 38A18 18 0 1 1 26 20a14 14 0 0 0 18 18z" fill="#A78BFA" />
        <circle cx="44" cy="18" r="1.5" fill="#E2E8F0" />
        <circle cx="50" cy="28" r="1" fill="#E2E8F0" />
    </svg>`,

    cloudSun: `<svg viewBox="0 0 64 64" fill="none">
        <circle cx="24" cy="24" r="10" fill="#F59E0B" />
        <path d="M46 44H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 28 8 8 0 0 1 46 44z" fill="#94A3B8" />
        <path d="M46 44H22a9 9 0 0 1-1.2-17.9A13 13 0 0 1 44.7 29 7 7 0 0 1 46 44z" fill="#CBD5E1" opacity="0.9" />
    </svg>`,

    cloudMoon: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M34 22A12 12 0 1 1 22 10a9.5 9.5 0 0 0 12 12z" fill="#A78BFA" />
        <path d="M46 44H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 28 8 8 0 0 1 46 44z" fill="#64748B" />
        <path d="M46 44H22a9 9 0 0 1-1.2-17.9A13 13 0 0 1 44.7 29 7 7 0 0 1 46 44z" fill="#94A3B8" opacity="0.9" />
    </svg>`,

    cloud: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M46 44H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 28 8 8 0 0 1 46 44z" fill="#94A3B8" />
        <path d="M46 42H22a8.5 8.5 0 0 1-1.1-16.9A12.5 12.5 0 0 1 44.8 29 6.5 6.5 0 0 1 46 42z" fill="#E2E8F0" />
    </svg>`,

    rain: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M46 36H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 20 8 8 0 0 1 46 36z" fill="#64748B" />
        <line x1="22" y1="42" x2="18" y2="52" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" />
        <line x1="32" y1="42" x2="28" y2="52" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" />
        <line x1="42" y1="42" x2="38" y2="52" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" />
    </svg>`,

    heavyRain: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M46 34H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 18 8 8 0 0 1 46 34z" fill="#475569" />
        <line x1="20" y1="40" x2="16" y2="54" stroke="#0EA5E9" stroke-width="3.5" stroke-linecap="round" />
        <line x1="30" y1="40" x2="26" y2="54" stroke="#0EA5E9" stroke-width="3.5" stroke-linecap="round" />
        <line x1="40" y1="40" x2="36" y2="54" stroke="#0EA5E9" stroke-width="3.5" stroke-linecap="round" />
    </svg>`,

    drizzle: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M46 36H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 20 8 8 0 0 1 46 36z" fill="#94A3B8" />
        <line x1="24" y1="44" x2="22" y2="48" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round" />
        <line x1="34" y1="44" x2="32" y2="48" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round" />
        <line x1="44" y1="44" x2="42" y2="48" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round" />
    </svg>`,

    thunderstorm: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M46 32H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 16 8 8 0 0 1 46 32z" fill="#334155" />
        <polygon points="34,32 26,44 32,44 28,56 42,42 35,42" fill="#FACC15" />
    </svg>`,

    snow: `<svg viewBox="0 0 64 64" fill="none">
        <path d="M46 34H20a10 10 0 0 1-1.3-19.9A14 14 0 0 1 44.5 18 8 8 0 0 1 46 34z" fill="#94A3B8" />
        <g stroke="#BAE6FD" stroke-width="2.5" stroke-linecap="round">
            <line x1="22" y1="42" x2="22" y2="50" /><line x1="18" y1="46" x2="26" y2="46" />
            <line x1="32" y1="44" x2="32" y2="52" /><line x1="28" y1="48" x2="36" y2="48" />
            <line x1="42" y1="42" x2="42" y2="50" /><line x1="38" y1="46" x2="46" y2="46" />
        </g>
    </svg>`,

    mist: `<svg viewBox="0 0 64 64" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round">
        <line x1="14" y1="24" x2="50" y2="24" />
        <line x1="18" y1="32" x2="46" y2="32" />
        <line x1="12" y1="40" x2="52" y2="40" />
        <line x1="20" y1="48" x2="44" y2="48" />
    </svg>`
};

// ============================================================================
// DOM Elements Selection
// ============================================================================
const DOM = {
    body: document.body,
    searchInput: document.getElementById('search-input'),
    searchBtn: document.getElementById('btn-search'),
    clearSearchBtn: document.getElementById('btn-clear-search'),
    recentChips: document.getElementById('recent-chips'),
    clearHistoryBtn: document.getElementById('btn-clear-history'),
    btnCelsius: document.getElementById('btn-celsius'),
    btnFahrenheit: document.getElementById('btn-fahrenheit'),
    btnGeo: document.getElementById('btn-geolocation'),
    btnSettings: document.getElementById('btn-settings'),
    
    // Dashboard Components
    dashboardContent: document.getElementById('dashboard-content'),
    loadingSkeleton: document.getElementById('loading-skeleton'),
    cityName: document.getElementById('city-name'),
    countryBadge: document.getElementById('country-badge'),
    currentDate: document.getElementById('current-date'),
    lastUpdated: document.getElementById('last-updated'),
    weatherIconContainer: document.getElementById('weather-icon-container'),
    currentTemp: document.getElementById('current-temp'),
    tempUnitSymbol: document.getElementById('temp-unit-symbol'),
    weatherDescription: document.getElementById('weather-description'),
    tempMax: document.getElementById('temp-max'),
    tempMin: document.getElementById('temp-min'),
    feelsLike: document.getElementById('feels-like'),
    
    // Telemetry Elements
    humidityVal: document.getElementById('humidity-val'),
    humidityBar: document.getElementById('humidity-bar'),
    humidityStatus: document.getElementById('humidity-status'),
    windVal: document.getElementById('wind-val'),
    windArrow: document.getElementById('wind-arrow'),
    windDirText: document.getElementById('wind-dir-text'),
    pressureVal: document.getElementById('pressure-val'),
    pressureStatus: document.getElementById('pressure-status'),
    visibilityVal: document.getElementById('visibility-val'),
    visibilityStatus: document.getElementById('visibility-status'),
    sunriseVal: document.getElementById('sunrise-val'),
    sunsetVal: document.getElementById('sunset-val'),
    
    // Forecast Containers
    hourlySlider: document.getElementById('hourly-slider'),
    dailyGrid: document.getElementById('daily-grid'),
    
    // Modal & Toast
    settingsModal: document.getElementById('settings-modal'),
    customApiKeyInput: document.getElementById('custom-api-key-input'),
    apiStatus: document.getElementById('api-status'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    btnSaveKey: document.getElementById('btn-save-key'),
    btnResetKey: document.getElementById('btn-reset-key'),
    toast: document.getElementById('toast')
};

// ============================================================================
// API Helper & Fallback Service
// ============================================================================
function getActiveApiKey() {
    return state.customApiKey && state.customApiKey.trim() !== '' ? state.customApiKey.trim() : CONFIG.DEFAULT_API_KEY;
}

/**
 * Fetch from OpenWeatherMap API with automatic error detection
 */
async function fetchWeatherApi(endpoint, params) {
    const apiKey = getActiveApiKey();
    const queryParams = new URLSearchParams({
        ...params,
        units: state.unit,
        appid: apiKey
    });

    const url = `${CONFIG.BASE_URL}/${endpoint}?${queryParams.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
        let errMessage = 'City not found or weather service unavailable.';
        if (response.status === 401) {
            errMessage = 'Invalid API Key. Please verify your OpenWeatherMap key in Settings.';
        } else if (response.status === 429) {
            errMessage = 'API rate limit reached. Switching to demo preview.';
        }
        throw new Error(errMessage);
    }

    return await response.json();
}

// ============================================================================
// Weather Condition & Theme Mapping
// ============================================================================
/**
 * Determines theme code and vector icon based on weather id and icon code
 */
function resolveWeatherMeta(id, iconCode) {
    const isNight = iconCode ? iconCode.includes('n') : false;

    // 2xx: Thunderstorm
    if (id >= 200 && id < 300) {
        return { theme: 'thunderstorm', icon: ICONS.thunderstorm };
    }
    // 3xx: Drizzle
    if (id >= 300 && id < 400) {
        return { theme: 'drizzle', icon: ICONS.drizzle };
    }
    // 5xx: Rain
    if (id >= 500 && id < 600) {
        const icon = id >= 502 ? ICONS.heavyRain : ICONS.rain;
        return { theme: 'rain', icon };
    }
    // 6xx: Snow
    if (id >= 600 && id < 700) {
        return { theme: 'snow', icon: ICONS.snow };
    }
    // 7xx: Atmosphere (Mist, Smoke, Haze, Dust, Fog, Sand, Ash, Squall, Tornado)
    if (id >= 700 && id < 800) {
        return { theme: 'mist', icon: ICONS.mist };
    }
    // 800: Clear
    if (id === 800) {
        return {
            theme: isNight ? 'clear-night' : 'clear-day',
            icon: isNight ? ICONS.moon : ICONS.sun
        };
    }
    // 801-802: Few / Scattered Clouds
    if (id === 801 || id === 802) {
        return {
            theme: isNight ? 'clouds-night' : 'clouds-day',
            icon: isNight ? ICONS.cloudMoon : ICONS.cloudSun
        };
    }
    // 803-804: Broken / Overcast Clouds
    if (id >= 803) {
        return {
            theme: isNight ? 'clouds-night' : 'clouds-day',
            icon: ICONS.cloud
        };
    }

    return {
        theme: isNight ? 'clear-night' : 'clear-day',
        icon: isNight ? ICONS.moon : ICONS.sun
    };
}

/**
 * Apply dynamic theme attribute to body
 */
function applyTheme(themeName) {
    DOM.body.setAttribute('data-weather', themeName);
}

// ============================================================================
// Data Processors & Formatting Helpers
// ============================================================================
function formatTime(timestamp, timezoneOffsetSec = 0) {
    // OpenWeatherMap timestamp is in UTC (seconds)
    const localMs = (timestamp + timezoneOffsetSec) * 1000;
    const date = new Date(localMs);
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes} ${ampm}`;
}

function formatDate(timestamp, timezoneOffsetSec = 0) {
    const localMs = (timestamp + timezoneOffsetSec) * 1000;
    const date = new Date(localMs);
    const options = { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' };
    return date.toLocaleDateString('en-US', options);
}

function degreesToCompass(deg) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round((deg % 360) / 22.5);
    return directions[index % 16];
}

// ============================================================================
// Rendering Functions
// ============================================================================
function showLoading(show) {
    state.isLoading = show;
    DOM.loadingSkeleton.style.display = show ? 'flex' : 'none';
    DOM.dashboardContent.style.opacity = show ? '0.2' : '1';
    DOM.dashboardContent.style.pointerEvents = show ? 'none' : 'auto';
}

/**
 * Render Current Weather Hero & Telemetry
 */
function renderCurrentWeather(data) {
    const weather = data.weather[0];
    const { theme, icon } = resolveWeatherMeta(weather.id, weather.icon);
    applyTheme(theme);

    // City & Date
    DOM.cityName.textContent = data.name;
    DOM.countryBadge.textContent = data.sys?.country || '—';
    DOM.currentDate.textContent = formatDate(data.dt, data.timezone);
    DOM.lastUpdated.textContent = `Updated: ${formatTime(Math.floor(Date.now() / 1000), 0)}`;

    // Icon & Temperature
    DOM.weatherIconContainer.innerHTML = icon;
    DOM.currentTemp.textContent = `${Math.round(data.main.temp)}°`;
    DOM.tempUnitSymbol.textContent = state.unit === 'metric' ? 'C' : 'F';
    DOM.weatherDescription.textContent = weather.description;

    DOM.tempMax.textContent = `${Math.round(data.main.temp_max)}°`;
    DOM.tempMin.textContent = `${Math.round(data.main.temp_min)}°`;
    DOM.feelsLike.textContent = `Feels like ${Math.round(data.main.feels_like)}°`;

    // Humidity
    const humidity = data.main.humidity;
    DOM.humidityVal.textContent = `${humidity}%`;
    DOM.humidityBar.style.width = `${Math.min(100, Math.max(5, humidity))}%`;
    if (humidity < 40) {
        DOM.humidityStatus.textContent = 'Dry air';
    } else if (humidity <= 70) {
        DOM.humidityStatus.textContent = 'Optimal comfort';
    } else {
        DOM.humidityStatus.textContent = 'High humidity';
    }

    // Wind
    const windSpeed = data.wind.speed;
    const speedUnit = state.unit === 'metric' ? 'km/h' : 'mph';
    const displaySpeed = state.unit === 'metric' ? Math.round(windSpeed * 3.6) : Math.round(windSpeed);
    DOM.windVal.textContent = `${displaySpeed} ${speedUnit}`;

    const windDeg = data.wind.deg || 0;
    DOM.windArrow.style.transform = `rotate(${windDeg}deg)`;
    DOM.windDirText.textContent = `Direction: ${degreesToCompass(windDeg)} (${windDeg}°)`;

    // Pressure
    const pressure = data.main.pressure;
    DOM.pressureVal.textContent = `${pressure} hPa`;
    if (pressure > 1015) {
        DOM.pressureStatus.textContent = 'High pressure (Fair)';
    } else if (pressure < 1005) {
        DOM.pressureStatus.textContent = 'Low pressure (Stormy)';
    } else {
        DOM.pressureStatus.textContent = 'Standard atmospheric';
    }

    // Visibility
    const visibilityKm = (data.visibility / 1000).toFixed(1);
    if (state.unit === 'metric') {
        DOM.visibilityVal.textContent = `${visibilityKm} km`;
    } else {
        const miles = (data.visibility / 1609.34).toFixed(1);
        DOM.visibilityVal.textContent = `${miles} mi`;
    }
    DOM.visibilityStatus.textContent = data.visibility >= 9000 ? 'Clear view' : 'Reduced visibility';

    // Sunrise / Sunset
    if (data.sys?.sunrise && data.sys?.sunset) {
        DOM.sunriseVal.textContent = formatTime(data.sys.sunrise, data.timezone);
        DOM.sunsetVal.textContent = formatTime(data.sys.sunset, data.timezone);
    }
}

/**
 * Render 24-Hour Hourly Forecast
 */
function renderHourlyForecast(forecastList, timezoneOffset = 0) {
    DOM.hourlySlider.innerHTML = '';
    // Take first 8 items (OpenWeather 3-hour chunks -> 24 hours)
    const hourlyItems = forecastList.slice(0, 8);

    hourlyItems.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'hourly-card';

        const timeLabel = index === 0 ? 'Now' : formatTime(item.dt, timezoneOffset);
        const weather = item.weather[0];
        const { icon } = resolveWeatherMeta(weather.id, weather.icon);
        const temp = `${Math.round(item.main.temp)}°`;
        const rainChance = Math.round((item.pop || 0) * 100);

        card.innerHTML = `
            <span class="hourly-time">${timeLabel}</span>
            <div class="hourly-icon">${icon}</div>
            <span class="hourly-temp">${temp}</span>
            ${rainChance > 10 ? `<span class="hourly-rain">${rainChance}% rain</span>` : `<span class="hourly-rain" style="opacity:0">—</span>`}
        `;

        DOM.hourlySlider.appendChild(card);
    });
}

/**
 * Render 5-Day Extended Forecast
 */
function renderDailyForecast(forecastList, timezoneOffset = 0) {
    DOM.dailyGrid.innerHTML = '';

    // Group 3-hour forecasts by day
    const dayBuckets = {};

    forecastList.forEach(item => {
        const localMs = (item.dt + timezoneOffset) * 1000;
        const dateKey = new Date(localMs).toISOString().split('T')[0];

        if (!dayBuckets[dateKey]) {
            dayBuckets[dateKey] = [];
        }
        dayBuckets[dateKey].push(item);
    });

    // Extract next 5 days
    const dayKeys = Object.keys(dayBuckets).slice(0, 5);

    dayKeys.forEach((key, index) => {
        const items = dayBuckets[key];
        let minTemp = Infinity;
        let maxTemp = -Infinity;
        // Midday item for representative icon (e.g. around 12:00 or closest)
        let representativeItem = items[Math.floor(items.length / 2)] || items[0];

        items.forEach(it => {
            if (it.main.temp_min < minTemp) minTemp = it.main.temp_min;
            if (it.main.temp_max > maxTemp) maxTemp = it.main.temp_max;
        });

        const localDate = new Date((representativeItem.dt + timezoneOffset) * 1000);
        const dayName = index === 0 ? 'Today' : localDate.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
        const dateStr = localDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

        const weather = representativeItem.weather[0];
        const { icon } = resolveWeatherMeta(weather.id, '01d');

        const card = document.createElement('div');
        card.className = 'daily-card';
        card.innerHTML = `
            <span class="daily-day">${dayName}</span>
            <span class="daily-date">${dateStr}</span>
            <div class="daily-icon">${icon}</div>
            <span class="daily-desc">${weather.description}</span>
            <div class="daily-temps">
                <span class="daily-high">${Math.round(maxTemp)}°</span>
                <span class="dot-divider">/</span>
                <span class="daily-low">${Math.round(minTemp)}°</span>
            </div>
            <div class="temp-indicator-bar"></div>
        `;

        DOM.dailyGrid.appendChild(card);
    });
}

/**
 * Render Recent Searches Chips
 */
function renderRecentSearches() {
    DOM.recentChips.innerHTML = '';
    state.recentSearches.forEach(city => {
        const chip = document.createElement('button');
        chip.className = 'recent-chip';
        chip.textContent = city;
        chip.addEventListener('click', () => {
            DOM.searchInput.value = city;
            loadWeatherByCity(city);
        });
        DOM.recentChips.appendChild(chip);
    });
}

function addToRecentSearches(cityName) {
    if (!cityName) return;
    const cleanCity = cityName.trim();
    // Move to front, remove duplicates
    state.recentSearches = [cleanCity, ...state.recentSearches.filter(c => c.toLowerCase() !== cleanCity.toLowerCase())].slice(0, CONFIG.MAX_RECENT_SEARCHES);
    localStorage.setItem(CONFIG.STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(state.recentSearches));
    renderRecentSearches();
}

// ============================================================================
// Core Fetching & Synchronization Logic
// ============================================================================
async function loadWeatherByCity(city) {
    if (!city || city.trim() === '') return;
    showLoading(true);

    try {
        const [weather, forecast] = await Promise.all([
            fetchWeatherApi('weather', { q: city.trim() }),
            fetchWeatherApi('forecast', { q: city.trim() })
        ]);

        state.weatherData = weather;
        state.forecastData = forecast;
        state.currentCity = weather.name;
        state.currentCoords = { lat: weather.coord.lat, lon: weather.coord.lon };

        renderCurrentWeather(weather);
        renderHourlyForecast(forecast.list, weather.timezone);
        renderDailyForecast(forecast.list, weather.timezone);
        addToRecentSearches(weather.name);
    } catch (error) {
        console.warn('Weather fetch error:', error);
        showToast(error.message, true);
        fallbackToMockData(city);
    } finally {
        showLoading(false);
    }
}

async function loadWeatherByCoords(lat, lon) {
    showLoading(true);

    try {
        const [weather, forecast] = await Promise.all([
            fetchWeatherApi('weather', { lat, lon }),
            fetchWeatherApi('forecast', { lat, lon })
        ]);

        state.weatherData = weather;
        state.forecastData = forecast;
        state.currentCity = weather.name;
        state.currentCoords = { lat, lon };

        renderCurrentWeather(weather);
        renderHourlyForecast(forecast.list, weather.timezone);
        renderDailyForecast(forecast.list, weather.timezone);
        addToRecentSearches(weather.name);
        showToast(`Loaded weather for ${weather.name}`);
    } catch (error) {
        console.warn('Coordinates fetch error:', error);
        showToast(error.message, true);
        fallbackToMockData('Your Location');
    } finally {
        showLoading(false);
    }
}

// ============================================================================
// Fallback / Demo Mock Data Generator
// ============================================================================
function fallbackToMockData(cityName = 'London') {
    showToast('Displaying simulated weather preview.', false);

    const isFahrenheit = state.unit === 'imperial';
    const baseTemp = isFahrenheit ? 62 : 17;

    const mockWeather = {
        name: cityName,
        dt: Math.floor(Date.now() / 1000),
        timezone: 0,
        sys: {
            country: 'DEMO',
            sunrise: Math.floor(Date.now() / 1000) - 14400,
            sunset: Math.floor(Date.now() / 1000) + 14400
        },
        weather: [{ id: 801, main: 'Clouds', description: 'scattered clouds', icon: '02d' }],
        main: {
            temp: baseTemp,
            feels_like: baseTemp - 1,
            temp_min: baseTemp - 4,
            temp_max: baseTemp + 3,
            pressure: 1016,
            humidity: 62
        },
        wind: { speed: isFahrenheit ? 9 : 4.5, deg: 230 },
        visibility: 10000
    };

    // Generate 40 3-hour mock forecast entries
    const mockList = [];
    const nowSec = Math.floor(Date.now() / 1000);
    for (let i = 0; i < 40; i++) {
        mockList.push({
            dt: nowSec + (i * 3 * 3600),
            main: {
                temp: baseTemp + Math.sin(i / 2) * 5,
                temp_min: baseTemp + Math.sin(i / 2) * 5 - 2,
                temp_max: baseTemp + Math.sin(i / 2) * 5 + 2
            },
            weather: [{ id: 800 + (i % 3), main: 'Clouds', description: 'pleasant conditions', icon: '02d' }],
            pop: (i % 4) * 0.2
        });
    }

    state.weatherData = mockWeather;
    state.forecastData = { list: mockList };

    renderCurrentWeather(mockWeather);
    renderHourlyForecast(mockList, 0);
    renderDailyForecast(mockList, 0);
}

// ============================================================================
// Toast Notification Utility
// ============================================================================
let toastTimeout = null;

function showToast(message, isError = false) {
    clearTimeout(toastTimeout);
    const toast = DOM.toast;
    const toastIcon = toast.querySelector('.toast-icon');
    const toastMsg = toast.querySelector('.toast-message');

    toastIcon.textContent = isError ? '⚠️' : 'ℹ️';
    toastMsg.textContent = message;

    if (isError) {
        toast.classList.add('error');
    } else {
        toast.classList.remove('error');
    }

    toast.classList.add('show');
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 4500);
}

DOM.toast.querySelector('.toast-close').addEventListener('click', () => {
    DOM.toast.classList.remove('show');
});

// ============================================================================
// Unit Toggle Handlers
// ============================================================================
function setTemperatureUnit(unit) {
    if (state.unit === unit) return;
    state.unit = unit;
    localStorage.setItem(CONFIG.STORAGE_KEYS.UNIT, unit);

    if (unit === 'metric') {
        DOM.btnCelsius.classList.add('active');
        DOM.btnFahrenheit.classList.remove('active');
    } else {
        DOM.btnFahrenheit.classList.add('active');
        DOM.btnCelsius.classList.remove('active');
    }

    // Refresh weather with new unit
    if (state.currentCoords) {
        loadWeatherByCoords(state.currentCoords.lat, state.currentCoords.lon);
    } else if (state.currentCity) {
        loadWeatherByCity(state.currentCity);
    }
}

DOM.btnCelsius.addEventListener('click', () => setTemperatureUnit('metric'));
DOM.btnFahrenheit.addEventListener('click', () => setTemperatureUnit('imperial'));

// ============================================================================
// Geolocation Handler
// ============================================================================
DOM.btnGeo.addEventListener('click', () => {
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser.', true);
        return;
    }

    showToast('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
            loadWeatherByCoords(latitude, longitude);
        },
        error => {
            console.warn('Geolocation error:', error);
            let msg = 'Unable to access your location.';
            if (error.code === error.PERMISSION_DENIED) {
                msg = 'Location permission was denied.';
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                msg = 'Location information is unavailable.';
            } else if (error.code === error.TIMEOUT) {
                msg = 'Location request timed out.';
            }
            showToast(msg, true);
        },
        { timeout: 10000, enableHighAccuracy: false }
    );
});

// ============================================================================
// Search Input Handlers
// ============================================================================
function handleSearch() {
    const query = DOM.searchInput.value.trim();
    if (!query) {
        DOM.searchInput.focus();
        return;
    }
    loadWeatherByCity(query);
}

DOM.searchBtn.addEventListener('click', handleSearch);

DOM.searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleSearch();
    }
});

DOM.searchInput.addEventListener('input', () => {
    DOM.clearSearchBtn.style.display = DOM.searchInput.value ? 'block' : 'none';
});

DOM.clearSearchBtn.addEventListener('click', () => {
    DOM.searchInput.value = '';
    DOM.clearSearchBtn.style.display = 'none';
    DOM.searchInput.focus();
});

DOM.clearHistoryBtn.addEventListener('click', () => {
    state.recentSearches = [];
    localStorage.removeItem(CONFIG.STORAGE_KEYS.RECENT_SEARCHES);
    renderRecentSearches();
    showToast('Search history cleared.');
});

// ============================================================================
// Settings & API Key Modal Handlers
// ============================================================================
function openSettingsModal() {
    DOM.customApiKeyInput.value = state.customApiKey || '';
    DOM.apiStatus.className = 'api-status';
    DOM.apiStatus.style.display = 'none';
    DOM.settingsModal.style.display = 'flex';
}

function closeSettingsModal() {
    DOM.settingsModal.style.display = 'none';
}

DOM.btnSettings.addEventListener('click', openSettingsModal);
DOM.btnCloseModal.addEventListener('click', closeSettingsModal);

DOM.settingsModal.addEventListener('click', e => {
    if (e.target === DOM.settingsModal) {
        closeSettingsModal();
    }
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && DOM.settingsModal.style.display === 'flex') {
        closeSettingsModal();
    }
});

DOM.btnSaveKey.addEventListener('click', async () => {
    const key = DOM.customApiKeyInput.value.trim();
    if (!key) {
        DOM.apiStatus.textContent = 'Please enter a valid key or click Reset to Default.';
        DOM.apiStatus.className = 'api-status error';
        return;
    }

    DOM.apiStatus.textContent = 'Validating API key...';
    DOM.apiStatus.className = 'api-status';
    DOM.apiStatus.style.display = 'block';

    try {
        const testUrl = `${CONFIG.BASE_URL}/weather?q=London&appid=${key}`;
        const res = await fetch(testUrl);
        if (!res.ok) throw new Error('Invalid OpenWeatherMap API key.');

        state.customApiKey = key;
        localStorage.setItem(CONFIG.STORAGE_KEYS.API_KEY, key);
        DOM.apiStatus.textContent = 'API key saved and verified successfully!';
        DOM.apiStatus.className = 'api-status success';

        setTimeout(() => {
            closeSettingsModal();
            if (state.currentCity) loadWeatherByCity(state.currentCity);
        }, 1200);
    } catch (err) {
        DOM.apiStatus.textContent = err.message || 'Verification failed.';
        DOM.apiStatus.className = 'api-status error';
    }
});

DOM.btnResetKey.addEventListener('click', () => {
    state.customApiKey = null;
    localStorage.removeItem(CONFIG.STORAGE_KEYS.API_KEY);
    DOM.customApiKeyInput.value = '';
    DOM.apiStatus.textContent = 'Restored default built-in API key.';
    DOM.apiStatus.className = 'api-status success';
    setTimeout(() => {
        closeSettingsModal();
        if (state.currentCity) loadWeatherByCity(state.currentCity);
    }, 1000);
});

// ============================================================================
// Application Initialization
// ============================================================================
function init() {
    // Set initial unit toggle state
    if (state.unit === 'imperial') {
        DOM.btnFahrenheit.classList.add('active');
        DOM.btnCelsius.classList.remove('active');
    } else {
        DOM.btnCelsius.classList.add('active');
        DOM.btnFahrenheit.classList.remove('active');
    }

    // Render recent search chips
    renderRecentSearches();

    // Initial Weather Load
    const defaultSearch = state.recentSearches[0] || CONFIG.DEFAULT_CITY;
    DOM.searchInput.value = defaultSearch;
    loadWeatherByCity(defaultSearch);
}

// Kickstart on DOM ready
document.addEventListener('DOMContentLoaded', init);
