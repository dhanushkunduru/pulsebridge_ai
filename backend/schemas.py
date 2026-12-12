from typing import Literal
from pydantic import BaseModel, Field, ConfigDict

Department = Literal["Sales", "Engineering", "Operations", "Finance", "HR"]
Urgency = Literal["LOW", "MODERATE", "HIGH", "CRITICAL"]
Status = Literal["OPEN", "IN_PROGRESS", "BLOCKED", "COMPLETED"]

class HandoffCreate(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    source_department: Department
    target_department: Department
    sla_hours: float = Field(default=24, gt=0, le=8760)
    notes: str = Field(min_length=3, max_length=12000)
    urgency: Urgency = "MODERATE"

class HandoffPatch(BaseModel):
    status: Status | None = None
    escalated: bool | None = None
    notes: str | None = Field(default=None, max_length=12000)
    routed_checklists: list[dict] | None = None

class HandoffOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    ticket_id: str
    title: str
    source_department: str
    target_department: str
    urgency: str
    status: str
    sla_hours: float
    notes: str
    executive_summary: str
    missing_information: list
    blockers: list
    routed_checklists: list
    estimated_hours_saved: float
    escalated: bool
    created_at: str
    updated_at: str
