from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from database import Base

def utcnow(): return datetime.now(timezone.utc)

class Handoff(Base):
    __tablename__ = "handoffs"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    ticket_id: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(180))
    source_department: Mapped[str] = mapped_column(String(30), index=True)
    target_department: Mapped[str] = mapped_column(String(30), index=True)
    urgency: Mapped[str] = mapped_column(String(20), default="MODERATE", index=True)
    status: Mapped[str] = mapped_column(String(30), default="OPEN", index=True)
    sla_hours: Mapped[float] = mapped_column(Float, default=24)
    notes: Mapped[str] = mapped_column(Text, default="")
    executive_summary: Mapped[str] = mapped_column(Text, default="")
    missing_information: Mapped[list] = mapped_column(JSON, default=list)
    blockers: Mapped[list] = mapped_column(JSON, default=list)
    routed_checklists: Mapped[list] = mapped_column(JSON, default=list)
    estimated_hours_saved: Mapped[float] = mapped_column(Float, default=0)
    escalated: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
