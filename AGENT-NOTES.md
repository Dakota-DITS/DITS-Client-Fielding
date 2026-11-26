# DITS Client Fielding — notes for agents

Read this first. Repo: `Dakota-DITS/DITS-Client-Fielding`, branch `main`.

## What it is

Internal prospecting UI for DEWOLFE IT SERVICES: map and list of Salem / Mid-Willamette Valley SMBs, scored for likely IT-support fit. README has install and run commands.

## Layout and hosts

- Vite app; production build is static files in `dist/`.
- Known live host: CT 213 (`client-fielding`, 10.0.0.213), frontend historically served from `/opt/DITS-Client-Fielding/dist` (port 20001). Confirm the live path before editing it.
- Overpass (OpenStreetMap) needs no API key. If Overpass is down, the app falls back to a sample set.

## Deploy

There is no confirmed auto-pull on CT 213 from this notes pass. Still do not push, restart, or deploy without Dakota's go. Build with `npm run build` and serve `dist/`; do not assume a push to `main` is safe until auto-deploy is checked on the live host.

## Cheap checks

- Local: `npm run dev` or `npm run preview`, then curl the dev/preview port for HTTP 200.
- Live (from the LAN): curl the CT 213 front end once the listen address is confirmed; prefer curl over screenshots unless the change is visual.

## Don't

- Push or deploy without Dakota's go.
- Treat sample/fallback businesses as verified contacts; always verify details before outreach.
- Change DNS, tunnels, or firewall rules.
