# DITS Client Fielding

Prospecting tool for **DEWOLFE IT SERVICES LLC** to find small and medium businesses near Salem, OR that may need the managed IT services you actively deliver.

## Active service scope

Prospect scoring and outreach copy are aligned to the current managed-service offering:

- Office 365 Administration
- Domain Management
- IT Advisory
- Website Emergency Assistance (72-hour break/fix SLA)
- Server Management
- IT Security Administration
- D.I.T.S. Ticketing Portal
- Helpdesk / Field Services
- Weekly Onsite Maintenance (conference rooms & security cameras)

## What it does

- Scans OpenStreetMap for businesses in the Salem / Mid-Willamette Valley area
- Filters by target industries (Financial, Healthcare, Manufacturing, Professional Services, Education, Non-Profits)
- Scores each prospect for fit against the active service scope above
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
