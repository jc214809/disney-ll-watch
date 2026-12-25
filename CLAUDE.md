# disney-ll-watch

Static dashboard for Walt Disney World Individual Lightning Lane (ILL) availability, plus a scheduled updater that sends Pushover alerts. Hosted on GitHub Pages (`main` branch root).

## Commands
- Serve locally: `python3 -m http.server 8743 --directory .` → http://localhost:8743 (or VS Code "Serve + Open in Chrome")
- Tests: `pip install -r requirements-dev.txt && python3 -m pytest -q tests`, plus `node --test tests/*.test.js` (pass the files; the bare directory form fails)
- Run updater locally: `python3 scripts/update.py` (writes `data.json` + `state.json` in repo root — do not commit them to main, and do not gitignore them: CI `git add`s them for the data branch; Pushover skipped without `PUSHOVER_APP_TOKEN`/`PUSHOVER_USER_KEY`)
- Deploy worker (WebSocket mode only): `cd worker && wrangler deploy`

## File map
- `index.html` — whole frontend (inline JS/CSS). Today tab = live; other tabs = `data.json` from the `data` branch.
- `schedule-data.js` — pure park-time date and future-date grouping rules for `index.html` (browser global `ScheduleData`, tested by Node).
- `config.json` — trip dates, parks, watched rides, alert toggles. **Update trip dates for each trip** or the updater has nothing to fetch.
- `scripts/update.py` — pulls ThemeParks schedule API, diffs against `state.json`, sends Pushover alerts, writes `data.json`.
- `.github/workflows/update.yml` — `workflow_dispatch` only; triggered by external cron via the GitHub API. Pushes `data.json`/`state.json` to the orphan `data` branch (force push).
- `worker/` — Cloudflare Worker WebSocket proxy (adds `X-API-Key`). Only used when `USE_WEBSOCKET = true`.
- `itinerary.html` — Today's Itinerary page (showtimes per park from the live feed). Hides meets and shows with >2 times unless the toggle is on; party-night performances (showtime type `Special Ticketed Event`, e.g. Mickey's Very Merry Christmas Party) are always shown and tagged "Party". `Operating` entries (meets, roaming shows like Merry Menagerie) display as a start–end window.
- `icons/apple-touch-icon.png` — iOS Home Screen icon (180px, no alpha), linked from every HTML page. `icons/*.svg` are the park icons.
- `itinerary-filter.js` — pure visibility and time-label rules for the itinerary page (browser global `ItineraryFilter`, also `require`-able by Node tests).
- `tests/test_update.py` — pytest suite for `scripts/update.py` (network and Pushover mocked).

## Key patterns / gotchas
- `USE_WEBSOCKET` (index.html) defaults to `false`: Today refreshes by polling the keyless REST endpoint every 60s (5 requests/poll/tab, paused when tab hidden). No ThemeParks API key is available, so don't enable WebSocket mode unless one is set on the Worker.
- Status line `#ws-status` shows polling freshness/failures; `seedToday()` returns the failure count.
- Alerts fire only on state changes versus `state.json`; first run (no state) sends nothing.
- `data` branch is force-pushed by CI — never commit to it by hand.
- "Today" is the park's date (Eastern), never UTC. A failed schedule fetch for a park-month keeps its old `state.json` entries so alerts aren't lost.
- Future tabs are capped at 6 days ahead.
- JS tests exist only for `itinerary-filter.js` and `schedule-data.js`; other frontend changes must be checked in a browser.
- Known nit: `scripts/update.py` uses deprecated `datetime.utcnow()`.
