# PulseBridge AI

PulseBridge AI is a local cross-department handoff and blocker router. It uses FastAPI, SQLAlchemy, and SQLite for persistent workflow state, with a React + Vite interface styled as a spatial glass command console. The analyzer works immediately without credentials and can optionally use an OpenAI-compatible chat completions endpoint to refine executive summaries.

## Requirements

- Python 3.10 or newer
- Node.js 18 or newer and npm

## Start the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The SQLite database is created at `backend/pulsebridge.db`. On first startup, five realistic demo handoffs are seeded automatically. To enable optional LLM summary refinement, copy `.env.example` to `.env` and set `LLM_API_KEY`; set `LLM_BASE_URL` and `LLM_MODEL` for another OpenAI-compatible endpoint. The deterministic analyzer remains the fallback when LLM configuration is absent or unavailable.

## Start the frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). `VITE_API_URL` can override the API base URL; its default is `http://localhost:8000/api/v1`.

## Build

```powershell
cd frontend
npm run build
```

## Deploy with GitHub, Render, and Vercel

The repository includes a Render Blueprint at `render.yaml` and Vercel SPA configuration at `frontend/vercel.json`.

1. Push this workspace to a GitHub repository.
2. In Render, create a Blueprint from that repository and apply `render.yaml`. The backend uses a persistent disk mounted at `/var/data` so SQLite data survives service restarts and deploys. The `starter` web service and persistent disk require a Render plan with disk support.
3. Copy the deployed Render service URL. In the Render service environment, set `CORS_ORIGINS` to that app's Vercel URL (for example `https://pulsebridge-ai.vercel.app`) plus any local origin needed for development. Set `LLM_API_KEY` only if you want optional LLM summary refinement.
4. Import the same GitHub repository in Vercel and set the project Root Directory to `frontend`. The build command is `npm run build` and the output directory is `dist`.
5. Add `VITE_API_URL` in Vercel with the Render API URL ending in `/api/v1`, then redeploy the frontend.

The Vercel site and Render API are deployed separately. Configure their real URLs in the environment variables after each service is created; do not commit credentials or `.env` files.

## API

- `GET /api/v1/health`
- `POST /api/v1/seed-demo`
- `GET /api/v1/handoffs?department=&status=&urgency=&search=`
- `POST /api/v1/handoffs`
- `POST /api/v1/handoffs/{id}/analyze`
- `PATCH /api/v1/handoffs/{id}`
- `GET /api/v1/summary`

Interactive API documentation is available at `http://localhost:8000/docs`.
