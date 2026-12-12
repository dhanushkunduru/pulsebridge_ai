from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import or_
import os
from database import Base, engine, get_db
from models import Handoff
from schemas import HandoffCreate, HandoffPatch
from analyzer import analyze
from seed import seed_demo

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = next(get_db())
    try: seed_demo(db)
    finally: db.close()
    yield

app = FastAPI(title="PulseBridge AI API", version="1.0.0", lifespan=lifespan)
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["*"], allow_headers=["*"])

def serialize(h):
    out = {c.name: getattr(h, c.name) for c in Handoff.__table__.columns}
    out["created_at"] = h.created_at.isoformat() if h.created_at else None
    out["updated_at"] = h.updated_at.isoformat() if h.updated_at else None
    return out

@app.get("/api/v1/health")
def health(): return {"status": "ok", "ready": True, "ai_configured": bool(os.getenv("LLM_API_KEY")), "analyzer": "llm-with-heuristic-fallback" if os.getenv("LLM_API_KEY") else "deterministic-heuristic"}

@app.post("/api/v1/seed-demo")
def seed(db: Session = Depends(get_db)):
    created = seed_demo(db)
    return {"created": created, "total": db.query(Handoff).count(), "message": "Demo data loaded" if created else "Demo data already present"}

@app.get("/api/v1/handoffs")
def list_handoffs(department: str | None = None, status: str | None = None, urgency: str | None = None, search: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Handoff)
    if department: query = query.filter(or_(Handoff.source_department == department, Handoff.target_department == department))
    if status: query = query.filter(Handoff.status == status.upper())
    if urgency: query = query.filter(Handoff.urgency == urgency.upper())
    if search: query = query.filter(or_(Handoff.title.ilike(f"%{search}%"), Handoff.notes.ilike(f"%{search}%"), Handoff.ticket_id.ilike(f"%{search}%")))
    return [serialize(h) for h in query.order_by(Handoff.updated_at.desc()).all()]

@app.post("/api/v1/handoffs", status_code=201)
def create_handoff(payload: HandoffCreate, db: Session = Depends(get_db)):
    data = analyze(payload.title, payload.notes, payload.source_department, payload.target_department, payload.sla_hours)
    latest = db.query(Handoff).count()
    row = Handoff(ticket_id=f"PB-{4100+latest+1}", status="BLOCKED" if data["blockers"] else "OPEN", **payload.model_dump(), **{k: data[k] for k in ("executive_summary", "missing_information", "blockers", "routed_checklists", "estimated_hours_saved")})
    db.add(row); db.commit(); db.refresh(row)
    return serialize(row)

@app.post("/api/v1/handoffs/{handoff_id}/analyze")
def reanalyze(handoff_id: int, db: Session = Depends(get_db)):
    row = db.get(Handoff, handoff_id)
    if not row: raise HTTPException(404, "Handoff not found")
    data = analyze(row.title, row.notes, row.source_department, row.target_department, row.sla_hours)
    for key in ("executive_summary", "missing_information", "blockers", "routed_checklists", "estimated_hours_saved"): setattr(row, key, data[key])
    db.commit(); db.refresh(row)
    return serialize(row)

@app.patch("/api/v1/handoffs/{handoff_id}")
def update_handoff(handoff_id: int, payload: HandoffPatch, db: Session = Depends(get_db)):
    row = db.get(Handoff, handoff_id)
    if not row: raise HTTPException(404, "Handoff not found")
    for key, value in payload.model_dump(exclude_unset=True).items(): setattr(row, key, value)
    if row.escalated and row.status == "OPEN": row.status = "BLOCKED"
    db.commit(); db.refresh(row)
    return serialize(row)

@app.get("/api/v1/summary")
def summary(db: Session = Depends(get_db)):
    rows = db.query(Handoff).all()
    departments = ["Sales", "Engineering", "Operations", "Finance", "HR"]
    matrix = {source: {target: 0 for target in departments} for source in departments}
    breakdown = {dept: {"incoming": 0, "outgoing": 0, "handoffs": 0, "blockers": 0} for dept in departments}
    for h in rows:
        matrix[h.source_department][h.target_department] += sum(1 for b in h.blockers if b.get("active", True))
        breakdown[h.source_department]["outgoing"] += 1; breakdown[h.target_department]["incoming"] += 1
        breakdown[h.source_department]["handoffs"] += 1; breakdown[h.target_department]["handoffs"] += 1
        breakdown[h.source_department]["blockers"] += len(h.blockers); breakdown[h.target_department]["blockers"] += len(h.blockers)
    return {"open_handoffs": sum(h.status != "COMPLETED" for h in rows), "active_blockers": sum(sum(1 for b in h.blockers if b.get("active", True)) for h in rows), "critical_escalations": sum(h.escalated for h in rows), "estimated_hours_saved": round(sum(h.estimated_hours_saved for h in rows), 1), "matrix": matrix, "departments": breakdown, "total_handoffs": len(rows)}
