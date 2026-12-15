# NearServe web

## Local development

1. Install dependencies with `npm ci`.
2. Optionally copy `.env.example` to `.env.local` and set `VITE_API_URL` to your backend API URL. In Vite development mode, the default is `http://localhost:5000/api`.
3. Run `npm run dev`.

`VITE_GOOGLE_MAPS_API_KEY` is optional; without it the app uses its interactive map preview. Any `VITE_` variable is included in the browser bundle, so only use a browser-restricted Maps key there.

## Vercel

- Root directory: `nearserve-web`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL`, set to the deployed backend URL. The app adds `/api` when it is omitted.

`vercel.json` rewrites nested React Router routes to the SPA entry point.
