# SkyCast Weather Forecast App

A modern, responsive weather forecast web app powered by live global data from [Open-Meteo](https://open-meteo.com/) — no API key required.

## Live Demo

- **GitHub Pages:** https://hj6424958.github.io/skycast-weather-app/
- **Repository:** https://github.com/hj6424958/skycast-weather-app

## Features

- **Live City Search & Autocomplete:** Debounced global search with keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).
- **Geolocation Support:** One-click current location lookup with reverse geocoding.
- **Current Weather Overview:** Temperature, condition icon, feels like, high/low, precipitation chance, local time, humidity, dew point, wind, AQI, and UV index.
- **Interactive 24-Hour Forecast:** Smooth SVG chart and scrollable hourly strip with switchable **Temp**, **Rain**, and **Wind** tabs.
- **7-Day Outlook:** Temperature range bars and expandable cards showing sunrise, sunset, UV max, precipitation totals, and peak wind speed.
- **Detailed Conditions:** Daylight arc, US Air Quality Index (with PM2.5/PM10), UV advice, wind compass & gusts, pressure trend, visibility, and cloud cover.
- **Unit Toggle (°C / °F):** Instantly converts temperature, wind speed (`km/h` ↔ `mph`), precipitation (`mm` ↔ `in`), and visibility (`km` ↔ `mi`).
- **Saved Cities:** Pin/unpin favorite cities stored locally in `localStorage`.
- **Dynamic Atmospheric Themes:** Animated gradients, stars, drifting clouds, rain streaks, snow particles, and lightning effects driven by live weather codes and day/night state.

## Tech Stack

- Semantic **HTML5**
- Modern **CSS3** (glassmorphism, CSS Grid/Flexbox, responsive layout, keyframe animations)
- Vanilla **JavaScript (ES6+)** with inline SVG charts & icons
- **Open-Meteo** Forecast, Geocoding & Air Quality APIs
- **GitHub Actions** → **GitHub Pages** automated deployment

## Project Structure

```text
skycast-weather-app/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── .gitignore
├── .nojekyll
├── app.js
├── favicon.svg
├── index.html
├── README.md
└── styles.css
```

## Updating the Website

After editing any file locally, commit and push to the `main` branch. GitHub Actions automatically redeploys the updated site to GitHub Pages within ~1 minute.

```bash
git add .
git commit -m "Describe your update"
git push origin main
```

You can also trigger a manual redeploy anytime from the repository's **Actions → Deploy SkyCast to GitHub Pages → Run workflow** button.
