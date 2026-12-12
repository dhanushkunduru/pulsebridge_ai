# Spec Builder Answers: PulseBridge AI

Each block below defines the specification for **PulseBridge AI** so your coding assistant can build the full-stack application (`backend/` and `frontend/`) cleanly.

The project uses a zero-key deterministic heuristic analyzer out of the box and supports optional LLM API synthesis when a key is configured in `.env`. The interactive 3D spatial background, cursor-reactive parallax, Sketchfab embed option, and SQLite persistence work immediately on startup.

## How to use
1. Paste this specification into `SPECS.md` inside your `PulseBridge AI` folder in VS Code.
2. Give `SPECS.md` to Codex in VS Code, for example: `"Build this project exactly as specified in SPECS.md and inspect the files in AppllicationSpecificationBuilder-main/ and stitch_pulsebridge_spatial_handoff_dashboard/."`
3. Start the backend and frontend servers using the instructions in `README.md`.
4. Verify all flows against Section 10 (Acceptance criteria and test examples).

---

## 1. Project name and overview

**Project name:** PulseBridge AI

**Short overview:**
PulseBridge AI is a full-stack Enterprise AI cross-department handoff and blocker router built with a React + Vite + Tailwind CSS frontend and a Python FastAPI + SQLAlchemy + SQLite backend.

- **Layer 1 — Handoff ingestion & AI synthesis:** users create cross-department handoffs with source and target departments (`Sales`, `Engineering`, `Operations`, `Finance`, `HR`), SLA hours, and raw notes/updates. An analysis engine synthesizes an executive summary, flags missing information and active blockers, estimates hours saved, and generates department-routed action checklists.
- **Layer 2 — Blocker routing & spatial command console:** users inspect handoffs in a filterable feed, examine a Cross-Department Blocker Matrix heatmap, review departmental analytics, escalate blockers, dispatch tasks, and toggle checklist items with live persistence in SQLite (`backend/pulsebridge.db`).

The app is designed for immediate end-to-end demoability in a zero-key mode using a deterministic heuristic analyzer, while also supporting an LLM API key when configured in `backend/.env`. It features a dark spatial glassmorphic UI inspired by the Stitch export (`stitch_pulsebridge_spatial_handoff_dashboard`), complete with cursor-reactive 3D parallax, an interactive node router, and Sketchfab 3D embed support.

---

## 2. Problem statement

**Pain points**
- Organizations frequently suffer from fragmented data, disconnected workflows, repetitive manual tasks, and slow collaboration across departments.
- Critical handoff details—such as SLA commitments, security/compliance requirements, billing cutovers, and onboarding steps—get buried across chat threads, tickets, and unstructured notes.
- Teams lack a single live view showing which department handoffs are blocked, what information is missing before work can proceed, and which source-to-target corridors have the highest friction.

**Desired outcome**
- In a few clicks, a user can load realistic cross-department demo scenarios or submit raw handoff notes, see a clear executive summary, spot missing info and blockers, check off routed department tasks, and explore corridor friction in the Blocker Matrix.
- The full application runs cleanly locally without external OAuth, vector databases, or mandatory paid API keys.

**Non-goals**
- External enterprise SSO/OAuth authentication, live third-party HRIS/ERP/CRM writebacks, real payment processing, or heavy external vector database infrastructure.

---

## 3. Target users and user tasks

**1. Team lead / operations or engineering coordinator (primary)**
- Load or refresh demo handoff scenarios (`Load Demo Data`) or create a new handoff (`+ New Handoff`).
- Filter handoffs by department, status, urgency, or search query.
- Inspect the AI executive summary, missing information items, and active blockers for a selected handoff.
- Toggle routed checklist items by department, trigger `Re-Analyze with AI`, `Escalate Blocker`, or `Dispatch Tasks`, and verify changes persist across reloads.
- Inspect the Cross-Department Blocker Matrix heatmap and Analytics view.

**2. Demo presenter / reviewer**
- Run the complete interactive demo live with zero external API keys configured.
- Showcase cursor-reactive 3D spatial depth, the node router, blocker escalation, checklist completion updates, and SQLite persistence.

**3. Developer**
- Install dependencies for `backend/` and `frontend/`, configure optional environment variables in `backend/.env`, run the backend and frontend servers, and verify zero build or runtime errors.

---

## 4. Core features

**Must-have**
1. **F1 — Health check:** `GET /api/v1/health` returns backend readiness and AI configuration status.
2. **F2 — Idempotent demo seeding:** `POST /api/v1/seed-demo` (and automatic startup seeding when empty) seeds realistic cross-department handoffs without creating duplicates on repeated calls.
3. **F3 — Handoff listing & filtering:** `GET /api/v1/handoffs` supports filtering by `department`, `status`, `urgency`, and `search`.
4. **F4 — Handoff creation & analysis:** `POST /api/v1/handoffs` validates payload, runs AI/heuristic synthesis, persists to SQLite (`backend/pulsebridge.db`), and returns `201 Created`.
5. **F5 — Re-analysis:** `POST /api/v1/handoffs/{id}/analyze` re-runs synthesis on stored/updated notes and updates summary, missing info, blockers, checklists, and hours saved.
6. **F6 — State updates & checklist persistence:** `PATCH /api/v1/handoffs/{id}` updates `status`, escalates blockers, or updates `routed_checklists` completion states in SQLite.
7. **F7 — Summary & matrix telemetry:** `GET /api/v1/summary` returns KPI aggregates (`open_handoffs`, `active_blockers`, `critical_escalations`, `estimated_hours_saved`), corridor friction matrix counts, and department breakdowns.
8. **F8 — Spatial 3D & glassmorphic UI:** React + Vite + Tailwind CSS + Framer Motion UI matching `stitch_pulsebridge_spatial_handoff_dashboard` with cursor-reactive 3D background/parallax, interactive node routing, and optional Sketchfab 3D embed.

---

## 5. Inputs and data sources

**A. Workspace file structure**
```text
PulseBridge AI/
├── SPECS.md
├── AppllicationSpecificationBuilder-main/
│   ├── Answers.html
│   ├── Builder.html
│   └── Guidelines.html
├── stitch_pulsebridge_spatial_handoff_dashboard/
│   └── stitch_pulsebridge_spatial_handoff_dashboard.zip
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   ├── analyzer.py
│   ├── seed.py
│   ├── requirements.txt
│   ├── .env.example
│   └── pulsebridge.db
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── components/
│   │   │   ├── SpatialCanvas3D.jsx
│   │   │   ├── TopNav.jsx
│   │   │   ├── KpiRow.jsx
│   │   │   ├── HandoffFeed.jsx
│   │   │   ├── HandoffInspector.jsx
│   │   │   ├── BlockerMatrix.jsx
│   │   │   ├── AnalyticsView.jsx
│   │   │   └── NewHandoffModal.jsx
│   │   └── services/
│   │       └── api.js
└── README.md