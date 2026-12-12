from sqlalchemy.orm import Session
from models import Handoff
from analyzer import analyze

DEMOS = [
 ("Helios Global Enterprise SOC-2 Rollout", "Sales", "Engineering", "CRITICAL", 8, "Enterprise MSA signed ($420K ARR) with a 48-hour VPC provisioning SLA. Engineering is waiting on final region CIDR blocks from Sales before Operations can trigger Terraform clusters."),
 ("Northstar GPU Capacity Expansion", "Engineering", "Operations", "HIGH", 12, "P4d.24xlarge quota increase is pending with AWS. Operations owner is assigned to confirm the regional capacity and rollout deadline is today."),
 ("Q4 Billing Entity Cutover", "Finance", "Engineering", "HIGH", 24, "DE-VAT tax ID mismatch between ERP and signed order form blocks billing cutover. Finance owner assigned; success criteria is a validated invoice preview."),
 ("Security Pod Onboarding", "HR", "Engineering", "MODERATE", 48, "Production bastion access requires VP Engineering approval. HR has confirmed the start date and acceptance criteria for laptop and account provisioning."),
 ("Customer Success Launch Bridge", "Sales", "Operations", "LOW", 72, "Launch date and owner confirmed. Operations will provision the shared customer workspace and validate access before kickoff."),
]

def seed_demo(db: Session):
    if db.query(Handoff).count(): return 0
    for i, (title, source, target, urgency, sla, notes) in enumerate(DEMOS, 1):
        data = analyze(title, notes, source, target, sla)
        db.add(Handoff(ticket_id=f"PB-{4090+i}", title=title, source_department=source, target_department=target, urgency=urgency, status="BLOCKED" if data["blockers"] else "OPEN", sla_hours=sla, notes=notes, **{k: data[k] for k in ("executive_summary", "missing_information", "blockers", "routed_checklists", "estimated_hours_saved")}))
    db.commit()
    return len(DEMOS)
