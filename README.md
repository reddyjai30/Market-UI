# Market Intelligence Frontend (React + Vite)

This frontend is integrated with the Python backend (`/api/v1`) and follows the full async flow:

1. Product idea input (`/`)
2. Job progress with polling (`/jobs/:jobId/progress`)
3. Results workspace with tabs (`/jobs/:jobId/results`)
4. Backend/source controls (`/settings`)

## API base URL

Set in `.env`:

```bash
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Optional auth headers (if backend enforces auth):

```bash
VITE_INTERNAL_API_KEY=
VITE_BEARER_TOKEN=
```

## Run

```bash
npm install
npm run dev
```

## Notes

- UI supports job create, progress polling, retries, and evidence-linked outputs.
- Competitor table supports filters, detail drawer, and CSV export.
- Social tab supports source chips + sort and renders thumbnails when available.
- Insights and Trends tabs are wired to backend outputs.
