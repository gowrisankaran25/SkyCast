# SkyCast — Weather Dashboard

Responsive weather dashboard built with HTML5, CSS3 and vanilla JavaScript. Uses Fetch API, `async/await`, and Open-Meteo JSON endpoints.

## Features
- Search any supported city; quick-search Chennai, London, Tokyo and New York.
- Current temperature, feels-like temperature, humidity, wind speed/direction, precipitation and UV index.
- Weather descriptions/icons, sunrise/sunset and next six hourly forecast slots.
- Handles invalid cities, HTTP/API errors and network failures.
- Dynamically renders nested `current`, `hourly` and `daily` JSON data.
- Responsive design, accessible form labels, keyboard focus and live status announcements.
- No API key or package installation required.

## Structure
```text
skycast_weather_dashboard/
├── index.html
├── README.md
└── assets/
    ├── app.js
    └── styles.css
```

## Run
1. Extract the ZIP and open the folder in VS Code.
2. Open `index.html` with VS Code Live Server (recommended) or another local static server.
3. Search a city. Internet access is required.
4. Try an invalid city and disconnect the network to test error handling.

## Deploy to GitHub Pages
For the first deployment, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The included workflow deploys the site automatically whenever changes are pushed to `main`, or when manually triggered from the Actions tab. The deployed site is available at `https://gowrisankaran25.github.io/SkyCast/` after the first successful workflow run.

## API endpoints
- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast

The city search resolves a place name into latitude/longitude. The forecast request then retrieves nested current, hourly and daily weather objects. Review Open-Meteo documentation and terms before deployment:
- https://open-meteo.com/en/docs
- https://open-meteo.com/en/docs/geocoding-api

Weather data are model-based estimates and can differ from local weather-station observations. Open-Meteo's free hosted API is intended for non-commercial use.
