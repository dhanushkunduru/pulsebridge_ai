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

## Deploy with GitHub and Render

The repository includes a Render Blueprint at `render.yaml` that deploys the FastAPI backend and React frontend from the same GitHub repository. The frontend's API URL and the backend's allowed CORS origin are linked automatically by the Blueprint.

1. Push this workspace to a GitHub repository.
2. In Render, create a Blueprint from that repository and apply `render.yaml`.
3. Open the deployed `pulsebridge-ui` static site URL. The backend health endpoint is available at `/api/v1/health` on the `pulsebridge-api` service.

Both services use Render's free tier. Free web services sleep after 15 minutes without traffic and can take about a minute to wake. Their filesystems are ephemeral, so SQLite data can be lost when the backend sleeps, restarts, or redeploys. This setup is for demos and evaluation, not durable production data. For persistence, use a paid backend plan with a persistent disk or move the database to a managed PostgreSQL service.

The deterministic analyzer works without secrets. To enable optional LLM summary refinement, add `LLM_API_KEY` to the backend service's Render environment; do not commit credentials or `.env` files.

## API

- `GET /api/v1/health`
- `POST /api/v1/seed-demo`
- `GET /api/v1/handoffs?department=&status=&urgency=&search=`
- `POST /api/v1/handoffs`
- `POST /api/v1/handoffs/{id}/analyze`
- `PATCH /api/v1/handoffs/{id}`
- `GET /api/v1/summary`

Interactive API documentation is available at `http://localhost:8000/docs`.
