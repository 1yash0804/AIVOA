import io
import os
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pypdf import PdfReader

from database import Base, engine, get_db, check_db_connection
from models import RCAInvestigation, RCAAuditLog
from schemas import (
    TextIngestRequest,
    CopilotChatRequest,
    FocusedAIRequest,
    CAPAGenerateRequest,
    RCAInvestigationCreateOrUpdate,
    RCAInvestigationResponse,
    RootCauseVerificationRequest,
    EvidenceResolutionRequest,
    QASignOffRequest,
    AuditLogResponse,
)
from graph import (
    run_full_rca_pipeline,
    generate_five_whys_only,
    generate_fishbone_only,
    detect_missing_evidence_only,
    generate_capa_only,
    run_copilot_chat_refinement,
)

# Automatically create PostgreSQL tables on startup
Base.metadata.create_all(bind=engine)

openapi_tags = [
    {
        "name": "System & Sample Data",
        "description": "Health checks and realistic API pharmaceutical deviation sample payloads for testing.",
    },
    {
        "name": "AIVOA Copilot & LangGraph Engine",
        "description": "AI document/email ingestion, conversational Copilot refinement, and specialized cGMP RCA tools powered by LangGraph + Groq.",
    },
    {
        "name": "RCA Investigations (CRUD)",
        "description": "Create, retrieve, filter, update, and manage API pharmaceutical RCA investigations in PostgreSQL.",
    },
    {
        "name": "cGMP QA Governance & Audit Trail",
        "description": "Human-in-the-loop root cause verification, evidence tracking, Qualified Person sign-off, and immutable audit logs.",
    },
]

app = FastAPI(
    title="AIVOA eQMS — API Pharmaceutical Root Cause Analysis (RCA) API",
    description=(
        "AI-powered Root Cause Analysis & CAPA backend for Active Pharmaceutical Ingredient (API) "
        "manufacturing. Built with FastAPI, Pydantic, LangGraph, Groq, and PostgreSQL."
    ),
    version="1.0.0",
    openapi_tags=openapi_tags,
)

# Enable CORS for React + Redux frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _record_audit(
    db: Session, investigation_id: int, actor: str, action: str, details: str
):
    """Helper to append an immutable audit log entry."""
    entry = RCAAuditLog(
        investigation_id=investigation_id,
        actor=actor,
        action=action,
        details=details,
    )
    db.add(entry)


def _compute_readiness_status(root_causes: list, current_status: str) -> str:
    """
    If all AI-suggested root causes have been reviewed (none left as AI_SUGGESTED_UNVERIFIED),
    automatically transition status to READY_TO_COMMIT (unless already QA_APPROVED).
    """
    if current_status == "QA_APPROVED":
        return "QA_APPROVED"
    if not root_causes:
        return "DRAFT_AI_POPULATED"
    unverified = [
        rc
        for rc in root_causes
        if rc.get("verification_status") == "AI_SUGGESTED_UNVERIFIED"
    ]
    return "READY_TO_COMMIT" if len(unverified) == 0 else "DRAFT_AI_POPULATED"


# =====================================================================
# 1. SYSTEM & SAMPLE DATA ENDPOINTS
# =====================================================================

@app.get("/api/health", tags=["System & Sample Data"])
def health_check():
    """Verify FastAPI, PostgreSQL database connectivity, and Groq API key configuration."""
    db_ok = check_db_connection()
    groq_configured = bool(
        os.getenv("GROQ_API_KEY") and os.getenv("GROQ_API_KEY") != "gsk_your_key_here"
    )
    return {
        "status": "healthy" if db_ok else "degraded",
        "database_connected": db_ok,
        "groq_api_configured": groq_configured,
        "groq_model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
    }


@app.get("/api/samples/incidents", tags=["System & Sample Data"])
def get_sample_api_incidents():
    """Return realistic API manufacturing deviation incidents for quick testing and demos."""
    return {
        "samples": [
            {
                "id": "sample-1-solvent-oos",
                "label": "OOS Residual Methanol in Atorvastatin Calcium (Vacuum Drying)",
                "source_type": "email",
                "content": (
                    "Subject: URGENT OOS Deviation Notification - Atorvastatin Calcium Trihydrate Batch ATV-26-089\n"
                    "From: shift.lead.api3@biopharma-mfg.com\n"
                    "To: qa.investigations@biopharma-mfg.com\n"
                    "Date: November 23, 2026 06:40 AM\n\n"
                    "Team,\n"
                    "During release GC-HS testing for Atorvastatin Calcium Trihydrate (API), Batch ATV-26-089, "
                    "Stage 4 (Final Vacuum Tray Drying & Solvent Desolvation) in Vacuum Tray Dryer VTD-04, "
                    "residual Methanol tested at 4,250 ppm, exceeding the ICH Q3C release limit of NMT 3,000 ppm.\n\n"
                    "Initial Floor Observations:\n"
                    "1. Batch ATV-26-089 (280 kg wet cake) was dried for the standard 14-hour cycle at 55°C jacket setpoint and <= 15 mbar target vacuum.\n"
                    "2. Operator logbook notes that at Hour 6, chamber vacuum drifted up to 48 mbar for ~3.5 hours before a technician re-seated the rear door silicone gasket.\n"
                    "3. No SCADA alarm triggered because the high-pressure deviation alarm threshold had been disabled during last week's preventive maintenance (WO-8841) and was not re-enabled.\n"
                    "4. Upstream Centrifuge CF-02 spin time was 18 minutes instead of the SOP-API-402 standard 25 minutes due to a vibration interlock pause.\n\n"
                    "Immediate Containment:\n"
                    "- Batch ATV-26-089 placed on QA Quarantine Hold (Tag #QH-2026-119).\n"
                    "- VTD-04 tagged Out-of-Service pending gasket replacement and vacuum decay leak test."
                ),
            },
            {
                "id": "sample-2-exotherm-impurity",
                "label": "Reactor Temperature Excursion & Impurity Spike in Metformin HCl Synthesis",
                "source_type": "text",
                "content": (
                    "DEVIATION LOG DEV-2026-104 | API: Metformin Hydrochloride | Batch: MET-26-412\n"
                    "Stage: Stage 2 Condensation Reaction in Glass-Lined Reactor GLR-102 | Date: 2026-11-22 14:15\n\n"
                    "Incident Summary:\n"
                    "During exothermic reagent addition in GLR-102, batch reaction temperature spiked from the validated range of "
                    "82°C–86°C to 97.4°C for 22 minutes. Subsequent in-process HPLC analysis revealed Known Impurity-B at 0.28% "
                    "(Acceptance Criteria: NMT 0.15%).\n\n"
                    "Preliminary Findings:\n"
                    "- Chilled brine supply valve CV-102B responded sluggishly due to pneumatic actuator air pressure dropping to 3.8 bar (spec: 5.5–6.5 bar).\n"
                    "- Reagent dosing pump P-204 was operated in manual override mode by a newly qualified operator without dual-verification sign-off.\n"
                    "- Batch MET-26-412 quarantined in Hold Tank HT-09; further processing halted pending QA disposition."
                ),
            },
        ]
    }


# =====================================================================
# 2. AIVOA COPILOT & LANGGRAPH ENGINE ENDPOINTS
# =====================================================================

@app.post("/api/copilot/ingest-text", tags=["AIVOA Copilot & LangGraph Engine"])
def copilot_ingest_text(payload: TextIngestRequest):
    """
    Ingest a raw deviation email or incident text into the 5-node LangGraph pipeline
    and return the complete auto-populated RCA form structure.
    """
    try:
        return run_full_rca_pipeline(
            raw_text=payload.content,
            source_type=payload.source_type,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"AI pipeline error: {str(exc)}")


@app.post("/api/copilot/ingest-pdf", tags=["AIVOA Copilot & LangGraph Engine"])
async def copilot_ingest_pdf(file: UploadFile = File(...)):
    """
    Upload a pharmaceutical Deviation / OOS Investigation PDF, extract text with PyPDF,
    and run the 5-node LangGraph RCA pipeline to auto-populate the form.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400, detail="Invalid file format. Please upload a .pdf file."
        )
    try:
        raw_bytes = await file.read()
        reader = PdfReader(io.BytesIO(raw_bytes))
        pages_text = []
        for idx, page in enumerate(reader.pages):
            text_chunk = page.extract_text() or ""
            if text_chunk.strip():
                pages_text.append(f"--- Page {idx + 1} ---\n{text_chunk}")

        combined_text = "\n\n".join(pages_text).strip()
        if len(combined_text) < 20:
            raise HTTPException(
                status_code=400,
                detail="No readable text found in the uploaded PDF (ensure it is not a blank scanned image).",
            )

        return run_full_rca_pipeline(
            raw_text=combined_text,
            source_type="pdf",
            initial_trace=[
                f"Node 0 [PDF Parser]: Extracted {len(reader.pages)} page(s) from '{file.filename}'."
            ],
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"PDF processing error: {str(exc)}")


@app.post("/api/copilot/chat", tags=["AIVOA Copilot & LangGraph Engine"])
def copilot_chat_refine(payload: CopilotChatRequest):
    """
    Conversational AIVOA Copilot endpoint: allows the QA user to type instructions
    in the right-hand chat sidebar to refine root causes, 5 Whys, evidence gaps, or CAPAs.
    """
    try:
        return run_copilot_chat_refinement(
            user_message=payload.message,
            current_rca=payload.current_rca,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail=f"Copilot refinement error: {str(exc)}"
        )


@app.post("/api/copilot/tools/five-whys", tags=["AIVOA Copilot & LangGraph Engine"])
def ai_tool_generate_five_whys(payload: FocusedAIRequest):
    """Focused AI tool: generate or regenerate the 5-Whys causal chain."""
    try:
        steps = generate_five_whys_only(
            problem_statement=payload.problem_statement,
            api_product_name=payload.api_product_name,
            batch_number=payload.batch_number,
            extra=payload.existing_context or "",
        )
        return {"five_whys": steps}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/copilot/tools/fishbone", tags=["AIVOA Copilot & LangGraph Engine"])
def ai_tool_generate_fishbone(payload: FocusedAIRequest):
    """Focused AI tool: generate or regenerate the 6M Ishikawa Fishbone breakdown."""
    try:
        fishbone = generate_fishbone_only(
            problem_statement=payload.problem_statement,
            api_product_name=payload.api_product_name,
            equipment_id=payload.equipment_id or "Not specified",
            extra=payload.existing_context or "",
        )
        return {"fishbone_6m": fishbone}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post(
    "/api/copilot/tools/missing-evidence", tags=["AIVOA Copilot & LangGraph Engine"]
)
def ai_tool_detect_missing_evidence(payload: FocusedAIRequest):
    """Focused AI tool: identify missing cGMP records, logs, or analytical evidence."""
    try:
        gaps = detect_missing_evidence_only(
            problem_statement=payload.problem_statement,
            api_product_name=payload.api_product_name,
            batch_number=payload.batch_number,
            extra=payload.existing_context or "",
        )
        return {"missing_evidence": gaps}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/copilot/tools/capa", tags=["AIVOA Copilot & LangGraph Engine"])
def ai_tool_generate_capa(payload: CAPAGenerateRequest):
    """Focused AI tool: generate Corrective and Preventive Actions from root causes."""
    try:
        capas = generate_capa_only(
            deviation_id=payload.deviation_id,
            api_product_name=payload.api_product_name,
            problem_statement=payload.problem_statement,
            root_causes=[rc.model_dump() for rc in payload.root_causes],
            missing_evidence=[ev.model_dump() for ev in payload.missing_evidence],
        )
        return {"capa_recommendations": capas}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


# =====================================================================
# 3. RCA INVESTIGATIONS (POSTGRESQL CRUD ENDPOINTS)
# =====================================================================

@app.post(
    "/api/investigations",
    response_model=RCAInvestigationResponse,
    tags=["RCA Investigations (CRUD)"],
)
def create_or_upsert_investigation(
    payload: RCAInvestigationCreateOrUpdate, db: Session = Depends(get_db)
):
    """
    Save a new RCA investigation (or update an existing one matching `deviation_id`)
    in PostgreSQL and log an audit trail entry.
    """
    existing = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.deviation_id == payload.deviation_id)
        .first()
    )

    data = payload.model_dump()
    data["fishbone_6m"] = payload.fishbone_6m.model_dump()
    data["five_whys"] = [w.model_dump() for w in payload.five_whys]
    data["root_causes"] = [rc.model_dump() for rc in payload.root_causes]
    data["missing_evidence"] = [ev.model_dump() for ev in payload.missing_evidence]
    data["capa_recommendations"] = [c.model_dump() for c in payload.capa_recommendations]
    data["copilot_messages"] = [m.model_dump() for m in payload.copilot_messages]

    # Auto-compute readiness status unless already QA_APPROVED
    data["investigation_status"] = _compute_readiness_status(
        data["root_causes"], payload.investigation_status
    )

    actor_name = payload.qa_reviewer_name or "QA Investigator"

    if existing:
        for key, value in data.items():
            setattr(existing, key, value)
        _record_audit(
            db,
            existing.id,
            actor=actor_name,
            action="INVESTIGATION_UPDATED",
            details=f"Saved investigation updates (Status: {existing.investigation_status}).",
        )
        db.commit()
        db.refresh(existing)
        return existing

    record = RCAInvestigation(**data)
    db.add(record)
    db.flush()  # Obtain record.id before inserting audit log
    _record_audit(
        db,
        record.id,
        actor=actor_name,
        action="INVESTIGATION_CREATED",
        details=f"Committed RCA investigation {record.deviation_id} for {record.api_product_name}.",
    )
    db.commit()
    db.refresh(record)
    return record


@app.get(
    "/api/investigations",
    response_model=List[RCAInvestigationResponse],
    tags=["RCA Investigations (CRUD)"],
)
def list_investigations(
    status: Optional[str] = Query(
        None, description="Filter by status: DRAFT_AI_POPULATED, READY_TO_COMMIT, QA_APPROVED"
    ),
    severity: Optional[str] = Query(
        None, description="Filter by severity: Critical, Major, Minor"
    ),
    db: Session = Depends(get_db),
):
    """List all saved RCA investigations from PostgreSQL, ordered by most recently updated."""
    query = db.query(RCAInvestigation)
    if status:
        query = query.filter(RCAInvestigation.investigation_status == status)
    if severity:
        query = query.filter(RCAInvestigation.severity == severity)
    return query.order_by(RCAInvestigation.updated_at.desc()).all()


@app.get("/api/investigations/stats/summary", tags=["RCA Investigations (CRUD)"])
def get_investigation_metrics(db: Session = Depends(get_db)):
    """Return summary counts across investigation statuses and severities."""
    all_records = db.query(RCAInvestigation).all()
    return {
        "total_investigations": len(all_records),
        "draft_ai_populated": sum(
            1 for r in all_records if r.investigation_status == "DRAFT_AI_POPULATED"
        ),
        "ready_to_commit": sum(
            1 for r in all_records if r.investigation_status == "READY_TO_COMMIT"
        ),
        "qa_approved": sum(
            1 for r in all_records if r.investigation_status == "QA_APPROVED"
        ),
        "critical_deviations": sum(
            1 for r in all_records if r.severity == "Critical"
        ),
    }


@app.get(
    "/api/investigations/{investigation_id}",
    response_model=RCAInvestigationResponse,
    tags=["RCA Investigations (CRUD)"],
)
def get_investigation_by_id(investigation_id: int, db: Session = Depends(get_db)):
    """Retrieve a single RCA investigation record by its database ID."""
    record = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.id == investigation_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="RCA investigation not found.")
    return record


@app.put(
    "/api/investigations/{investigation_id}",
    response_model=RCAInvestigationResponse,
    tags=["RCA Investigations (CRUD)"],
)
def update_investigation_by_id(
    investigation_id: int,
    payload: RCAInvestigationCreateOrUpdate,
    db: Session = Depends(get_db),
):
    """Update an existing RCA investigation by ID after user edits."""
    record = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.id == investigation_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="RCA investigation not found.")

    data = payload.model_dump()
    data["fishbone_6m"] = payload.fishbone_6m.model_dump()
    data["five_whys"] = [w.model_dump() for w in payload.five_whys]
    data["root_causes"] = [rc.model_dump() for rc in payload.root_causes]
    data["missing_evidence"] = [ev.model_dump() for ev in payload.missing_evidence]
    data["capa_recommendations"] = [c.model_dump() for c in payload.capa_recommendations]
    data["copilot_messages"] = [m.model_dump() for m in payload.copilot_messages]
    data["investigation_status"] = _compute_readiness_status(
        data["root_causes"], payload.investigation_status
    )

    for key, value in data.items():
        setattr(record, key, value)

    _record_audit(
        db,
        record.id,
        actor=payload.qa_reviewer_name or "QA Investigator",
        action="FORM_EDITED_AND_SAVED",
        details="Updated RCA investigation fields via workspace form.",
    )
    db.commit()
    db.refresh(record)
    return record


@app.delete("/api/investigations/{investigation_id}", tags=["RCA Investigations (CRUD)"])
def delete_investigation(investigation_id: int, db: Session = Depends(get_db)):
    """Delete an RCA investigation record and its cascade audit logs."""
    record = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.id == investigation_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="RCA investigation not found.")
    dev_id = record.deviation_id
    db.delete(record)
    db.commit()
    return {"deleted": True, "deviation_id": dev_id}


# =====================================================================
# 4. cGMP QA GOVERNANCE & AUDIT TRAIL ENDPOINTS
# =====================================================================

@app.patch(
    "/api/investigations/{investigation_id}/root-causes/{rc_id}/verify",
    response_model=RCAInvestigationResponse,
    tags=["cGMP QA Governance & Audit Trail"],
)
def verify_or_reject_root_cause(
    investigation_id: int,
    rc_id: str,
    payload: RootCauseVerificationRequest,
    db: Session = Depends(get_db),
):
    """
    Human-in-the-loop cGMP control: a Qualified Person confirms or rejects an
    AI-suggested root cause (`QA_CONFIRMED` or `REJECTED`).
    """
    record = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.id == investigation_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="RCA investigation not found.")

    updated_causes = []
    found = False
    for rc in record.root_causes or []:
        rc_copy = dict(rc)
        if rc_copy.get("id") == rc_id:
            rc_copy["verification_status"] = payload.verification_status
            found = True
        updated_causes.append(rc_copy)

    if not found:
        raise HTTPException(
            status_code=404, detail=f"Root cause '{rc_id}' not found in investigation."
        )

    record.root_causes = updated_causes
    record.qa_reviewer_name = payload.qa_reviewer_name
    record.investigation_status = _compute_readiness_status(
        updated_causes, record.investigation_status
    )

    _record_audit(
        db,
        record.id,
        actor=payload.qa_reviewer_name,
        action=f"ROOT_CAUSE_{payload.verification_status}",
        details=f"Marked {rc_id} as {payload.verification_status}. {payload.comment}".strip(),
    )
    db.commit()
    db.refresh(record)
    return record


@app.patch(
    "/api/investigations/{investigation_id}/evidence/{ev_id}",
    response_model=RCAInvestigationResponse,
    tags=["cGMP QA Governance & Audit Trail"],
)
def update_missing_evidence_status(
    investigation_id: int,
    ev_id: str,
    payload: EvidenceResolutionRequest,
    db: Session = Depends(get_db),
):
    """Mark a missing evidence gap as collected/resolved or unresolved."""
    record = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.id == investigation_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="RCA investigation not found.")

    updated_evidence = []
    found = False
    for ev in record.missing_evidence or []:
        ev_copy = dict(ev)
        if ev_copy.get("id") == ev_id:
            ev_copy["resolved"] = payload.resolved
            found = True
        updated_evidence.append(ev_copy)

    if not found:
        raise HTTPException(
            status_code=404, detail=f"Evidence item '{ev_id}' not found."
        )

    record.missing_evidence = updated_evidence
    _record_audit(
        db,
        record.id,
        actor=payload.qa_reviewer_name,
        action="EVIDENCE_STATUS_UPDATED",
        details=f"Evidence {ev_id} marked resolved={payload.resolved}.",
    )
    db.commit()
    db.refresh(record)
    return record


@app.post(
    "/api/investigations/{investigation_id}/sign-off",
    response_model=RCAInvestigationResponse,
    tags=["cGMP QA Governance & Audit Trail"],
)
def qa_final_sign_off(
    investigation_id: int,
    payload: QASignOffRequest,
    db: Session = Depends(get_db),
):
    """
    Final cGMP QA Sign-Off endpoint. Enforces that NO root causes remain in
    'AI_SUGGESTED_UNVERIFIED' state and at least one root cause is 'QA_CONFIRMED'.
    """
    record = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.id == investigation_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="RCA investigation not found.")

    causes = record.root_causes or []
    unverified = [
        rc["id"]
        for rc in causes
        if rc.get("verification_status") == "AI_SUGGESTED_UNVERIFIED"
    ]
    if unverified:
        raise HTTPException(
            status_code=400,
            detail=(
                f"cGMP Compliance Block: Root cause(s) {unverified} are still unverified AI suggestions. "
                "A Qualified Person must confirm or reject all AI suggestions before sign-off."
            ),
        )

    confirmed = [
        rc for rc in causes if rc.get("verification_status") == "QA_CONFIRMED"
    ]
    if not confirmed:
        raise HTTPException(
            status_code=400,
            detail="At least one root cause must be confirmed (QA_CONFIRMED) before QA sign-off.",
        )

    record.investigation_status = "QA_APPROVED"
    record.qa_reviewer_name = payload.qa_reviewer_name
    record.qa_review_notes = payload.qa_review_notes

    _record_audit(
        db,
        record.id,
        actor=payload.qa_reviewer_name,
        action="QA_FINAL_SIGN_OFF",
        details=f"Investigation approved and locked. Notes: {payload.qa_review_notes}",
    )
    db.commit()
    db.refresh(record)
    return record


@app.get(
    "/api/investigations/{investigation_id}/audit-logs",
    response_model=List[AuditLogResponse],
    tags=["cGMP QA Governance & Audit Trail"],
)
def get_investigation_audit_logs(
    investigation_id: int, db: Session = Depends(get_db)
):
    """Fetch the complete immutable audit trail for a given RCA investigation."""
    record = (
        db.query(RCAInvestigation)
        .filter(RCAInvestigation.id == investigation_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="RCA investigation not found.")
    return record.audit_logs