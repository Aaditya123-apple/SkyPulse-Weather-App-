# SkyPulse 🌦️ | Modern Dark-Mode Weather Dashboard

A sleek, responsive, obsidian dark-mode weather web application built with vanilla HTML5, CSS3, and modern JavaScript. Powered by the open [Open-Meteo API](https://open-meteo.com/) — **no API keys required**.

---

## ✨ Features

- **🌙 Dark-Mode UI**: Deep midnight palette with glowing ambient lighting, glassmorphic cards (`backdrop-filter: blur()`), and smooth micro-interactions.
- **⚡ Real-time Telemetry**: Instant worldwide city search and weather resolution.
- **🌡️ Unit Toggle**: Switch seamlessly between **°C** and **°F** across current conditions and forecasts.
- **📊 Detailed Metrics**:
  - **Humidity** (%) with animated fill bar and comfort levels.
  - **Wind Speed & Direction** (`km/h` or `mph`) with 16-point compass heading.
  - **UV Index** with color-coded severity badges (*Low*, *Moderate*, *High*, *Very High*).
  - **Precipitation** (`mm`) and rain probability.
  - **Surface Pressure** (`hPa`).
  - **Sun Cycle** (Real-time daylight vs night-time solar status).
- **📅 5-Day Extended Forecast**: Daily cards displaying date, weather conditions, and min/max temperatures.
- **🚀 Zero Dependencies**: 100% pure HTML, CSS, and vanilla JS with inline vector weather SVGs.
- **💾 Local Storage**: Remembers your preferred temperature unit and last searched city.
- **🛡️ Offline Fallback**: Built-in mock data for instant demoing even without internet access.

---

## 📁 Project Structure

```text
├── index.html       # Application markup & layout
├── style.css        # Dark-mode theme, glassmorphism, responsive grid
├── app.js           # Open-Meteo API client, WMO interpreter & UI state
├── .gitignore       # Git ignore rules
└── README.md        # Documentation
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/weather-app.git
cd weather-app
```

### 2. Run locally
You can simply open `index.html` in any web browser, or serve it using Python:

```bash
# Python 3
python -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

---

## 🌐 Deploy to GitHub Pages (Free Hosting)

1. Go to your repository **Settings** on GitHub.
2. In the left sidebar, click **Pages**.
3. Under **Branch**, select `main` (or `master`) and folder `/ (root)`.
4. Click **Save**. Your weather app will be live on the web in seconds at `https://YOUR_USERNAME.github.io/weather-app/`!

---

## 📄 License

This project is licensed under the MIT License.
