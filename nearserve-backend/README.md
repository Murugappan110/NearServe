# NearServe backend

## Local development

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env` and set `MONGODB_URI`, `JWT_SECRET`, and `HF_TOKEN`.
3. Set `CLIENT_URL` to the frontend origin, then run `npm run dev`.

The MongoDB URI must point to the existing `nearserve` database. The health endpoint is `GET /api/health`; it returns HTTP 503 when MongoDB is disconnected.

## Hugging Face assistant

`POST /api/ai/assistant` uses Hugging Face Inference Providers. Configure `HF_TOKEN` and, if needed, `HF_MODEL` in the backend environment. Keep the token server-side; never add it to frontend environment variables.

## Render

- Root directory: `nearserve-backend`
- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Health-check path: `/api/health`

Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `HF_TOKEN` in Render. Render supplies `PORT`; set `NODE_ENV=production`. `HF_MODEL` is optional and defaults to the existing Llama 3.2 3B Instruct model.
