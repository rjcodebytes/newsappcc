# NewsApp — India (Tailwind + NewsData)

Simple modern HTML/CSS/JS news app using Tailwind (via CDN) and the NewsData.io API.

Usage
- Open `index.html` in a browser.
- Obtain an API key from https://newsdata.io/
- Paste the API key into the input at the top and click `Save`.
- Click `Top News` to load the latest headlines for India, or search terms and click `Search`.

Notes
- The app stores the API key in `localStorage` for convenience.
- The app uses the endpoint `https://newsdata.io/api/1/news?apikey={API_KEY}&country=in`.
- This is a static frontend app — no build step required. Just open `index.html`.

Development
- Files:
  - `index.html` — main UI
  - `src/main.js` — client logic

If you want to run a local static server (recommended for some browsers), you can use Python:

```
python -m http.server 5173
```

Then open `http://localhost:5173`.
