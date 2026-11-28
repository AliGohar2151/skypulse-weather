# Atmosphere • Weather Intelligence Dashboard ⛅

An upgraded, responsive, real-time weather dashboard built with modern Vanilla JavaScript, CSS variables, and OpenWeatherMap APIs. Features dynamic weather-adaptive glassmorphism, 24-hour hourly projections, 5-day forecasts, geolocation support, and customizable API settings.

[![Live Demo](https://img.shields.io/badge/Demo-Live%20Preview-brightgreen)](https://aligohar2151.github.io/PRODIGY_WD_05/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## ✨ Features

- **Dynamic Weather-Adaptive Themes**: The UI background gradients and ambient lighting automatically adapt to current weather conditions (Clear Day/Night, Rain, Thunderstorm, Snow, Clouds, Mist/Fog).
- **24-Hour Hourly Forecast**: Interactive horizontal slider displaying 3-hour interval temperature and precipitation probability.
- **5-Day Outlook**: Daily temperature range indicators (min/max), weather condition descriptions, and vector iconography.
- **Comprehensive Telemetry Bento**:
  - Humidity meter with comfort level analysis.
  - Dynamic Wind gauge with compass direction degrees and rotation indicator.
  - Atmospheric pressure tracking (standard, low/stormy, high/fair).
  - Visibility range (km or miles).
  - Solar Schedule showing exact local Sunrise & Sunset times.
- **Geolocation Support**: Instant "Locate Me" button to retrieve weather for your current GPS coordinates via the HTML5 Geolocation API.
- **Instant Unit Toggle**: Switch seamlessly between Metric (°C, km/h, km) and Imperial (°F, mph, mi) with persistent preference storage.
- **Recent Searches**: Quick-access chips of your recent cities stored locally in `localStorage`.
- **API Key & Settings Modal**: Run using the built-in default key, or plug in your own custom OpenWeatherMap API key with instant validation.
- **Graceful Offline / Demo Mode**: Built-in mock data fallback to ensure the app never crashes even if the network is offline or API limits are reached.
- **Zero Build Tooling**: 100% vanilla HTML5, CSS3, and ES6 JavaScript. Instant hosting with GitHub Pages.

---

## 🛠️ Technologies Used

- **HTML5**: Semantic tags, accessible ARIA attributes, SVG iconography.
- **CSS3**: Custom properties (CSS variables), glassmorphism (`backdrop-filter`), Bento grid, responsive media queries, CSS keyframe animations.
- **JavaScript (ES6+)**: Async/await, Fetch API, DOM manipulation, Geolocation API, Web Storage API (`localStorage`).
- **OpenWeatherMap API**: Current Weather Data & 5-Day / 3-Hour Forecast.

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/AliGohar2151/PRODIGY_WD_05.git
cd PRODIGY_WD_05
```

### 2. Run locally
Since there are no build steps or dependencies:
- Simply double-click `index.html` to open in any web browser, or
- Use a local dev server (e.g. Python, VS Code Live Server, or `npx serve`):
```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

---

## 🔑 Custom API Key (Optional)

The application includes a working default API key for instant out-of-the-box usage. 

To use your own OpenWeatherMap API key:
1. Obtain a free key from [OpenWeatherMap](https://openweathermap.org/api).
2. Click the ⚙️ **Settings** button in the top right of the dashboard.
3. Paste your 32-character key and click **Save Key**. The app will validate and save it to your browser's `localStorage`.

---

## 🗂️ Project Structure

```
PRODIGY_WD_05/
├── index.html        # Semantic dashboard structure & modals
├── style.css         # Adaptive themes, glassmorphism, responsive grid
├── script.js         # API integration, state management, renderers
├── images/           # Legacy asset directory
└── README.md         # Documentation
```

---

## 👤 Author

Developed by **[Ali Gohar](https://github.com/AliGohar2151)**
