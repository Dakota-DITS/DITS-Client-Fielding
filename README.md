# DITS Client Fielding

Prospecting tool for **DEWOLFE IT SERVICES LLC** to find small and medium businesses near Salem, OR that may need IT support.

Aligned with the company mission on [dewolfeitservices.com](https://dewolfeitservices.com): champions for the “little guy,” serving SMBs and non-profits with practical IT Risk Management, telecom, domain management, advisory, and website development.

## What it does

- Scans OpenStreetMap for businesses in the Salem / Mid-Willamette Valley area
- Filters by DEWOLFE target industries (Financial, Healthcare, Manufacturing, Professional Services, Education, Non-Profits)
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

## Notes

- Live business locations come from OpenStreetMap via the Overpass API (no API key required).
- If Overpass is unavailable, the app falls back to a small sample set so the workflow remains usable.
- Always verify contact details before outreach.
