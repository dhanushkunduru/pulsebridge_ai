import os, re
import httpx
from dotenv import load_dotenv

load_dotenv()

def analyze(title: str, notes: str, source: str, target: str, sla_hours: float):
    text = f"{title}. {notes}"
    lower = text.lower()
    missing = []
    for label, patterns in {
        "Owner": [r"\b(owner|assigned to|responsible)\b"],
        "Deadline or SLA commitment": [r"\b(by |deadline|due |sla|within \d+)\b"],
        "Success criteria": [r"\b(acceptance|success criteria|definition of done|complete when)\b"],
        "Dependencies and access": [r"\b(access|dependency|credential|permission|cidr|api key)\b"],
    }.items():
        if not any(re.search(p, lower) for p in patterns): missing.append(label)
    blockers = []
    blocker_terms = [("Waiting on", "waiting on|awaiting|pending|blocked|missing|requires approval"), ("Risk flagged", "risk|issue|failed|delay|breach|mismatch")]
    for label, pattern in blocker_terms:
        found = re.search(r"[^.!?]*\b(?:" + pattern + r")\b[^.!?]*", text, re.I)
        if found:
            blockers.append({"title": (found.group(0).strip()[:100] or label), "detail": found.group(0).strip(), "severity": "HIGH" if sla_hours <= 8 else "MODERATE", "active": True})
    if not blockers: blockers = []
    summary = f"{title}: {source} is routing work to {target}. " + (notes.strip()[:450] if notes.strip() else "No handoff notes were provided.")
    tasks = [
        {"id": "source-review", "department": source, "text": f"Confirm handoff details and resolve {missing[0].lower() if missing else 'open questions'}", "done": False},
        {"id": "target-accept", "department": target, "text": f"Review requirements and accept ownership from {source}", "done": False},
        {"id": "validation", "department": target, "text": "Validate completion against the agreed success criteria", "done": False},
    ]
    result = {"executive_summary": summary, "missing_information": missing, "blockers": blockers, "routed_checklists": tasks, "estimated_hours_saved": round(1.5 + min(len(notes) / 500, 8), 1), "analyzer": "heuristic"}
    key = os.getenv("LLM_API_KEY")
    if key:
        try:
            response = httpx.post(os.getenv("LLM_BASE_URL", "https://api.openai.com/v1").rstrip("/") + "/chat/completions", headers={"Authorization": f"Bearer {key}"}, json={"model": os.getenv("LLM_MODEL", "gpt-4o-mini"), "messages": [{"role": "system", "content": "Improve the executive_summary only. Return concise plain text."}, {"role": "user", "content": f"Title: {title}\nNotes: {notes}\nSummary: {summary}"}], "temperature": 0.2}, timeout=12)
            response.raise_for_status()
            result["executive_summary"] = response.json()["choices"][0]["message"]["content"].strip()
            result["analyzer"] = "llm"
        except Exception:
            pass
    return result
