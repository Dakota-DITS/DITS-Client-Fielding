# DITS Client Fielding

Prospecting tool for **DEWOLFE IT SERVICES LLC** to find small and medium businesses near Salem, OR that may need IT support.

Aligned with the company mission on [dewolfeitservices.com](https://dewolfeitservices.com): champions for the “little guy,” serving SMBs and non-profits with practical IT Risk Management, telecom, domain management, advisory, and website development.

## What it does

- Scans OpenStreetMap for businesses in the Salem / Mid-Willamette Valley area
- Filters by DEWOLFE target industries (Financial, Healthcare, Manufacturing, Professional Services, Education, Non-Profits)
- Shows a short description of each business alongside the fit signals
- Scores each prospect for likely IT-support fit (missing website, compliance-heavy verticals, proximity, reachability)
- Shows results on a map with save + CSV export for outreach

## Develop

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Deploy on a local server

Build once and serve the static `dist/` folder with any web server:

```bash
npm run serve   # builds, then serves on http://<host>:4173 (all interfaces)
```

Or run it as a self-contained container (nginx serving the build on port 80):

```bash
docker build -t dits-client-fielding .
docker run -d --name dits -p 8080:80 dits-client-fielding   # http://localhost:8080
```

The app serves from the site root. To host under a sub-path, set `base` in `vite.config.ts` before building.

## Notes

- Live business locations come from OpenStreetMap via the Overpass API (no API key required).
- If Overpass is unavailable, the app falls back to a small sample set so the workflow remains usable.
- Always verify contact details before outreach.
