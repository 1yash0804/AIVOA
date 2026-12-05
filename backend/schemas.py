from datetime import datetime
from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


# =====================================================================
# 1. CORE DOMAIN BUILDING BLOCKS (5 Whys, 6M Fishbone, Root Causes, CAPA)
# =====================================================================

class WhyStep(BaseModel):
    level: int = Field(..., ge=1, le=7, description="Step number (1 to 5)")
    question: str = Field(..., description="The 'Why' question asked at this level")
    answer: str = Field(..., description="Evidence-backed finding answering the Why")
    evidence_ref: str = Field(
        default="Pending batch/log verification",
        description="Batch record, SCADA trend, or logbook reference supporting this step",
    )


class Fishbone6M(BaseModel):
    man_personnel: List[str] = Field(
        default_factory=list, description="Operator, training, or human factors"
    )
    machine_equipment: List[str] = Field(
        default_factory=list, description="Reactor, dryer, centrifuge, gasket, or PLC factors"
    )
    material_inputs: List[str] = Field(
        default_factory=list, description="Raw materials, solvents, reagents, or intermediates"
    )
    method_procedure: List[str] = Field(
        default_factory=list, description="SOPs, Batch Manufacturing Records (BMR), or parameters"
    )
    measurement_qc: List[str] = Field(
        default_factory=list, description="HPLC/GC analytical methods, calibration, or sampling"
    )
    environment_mother_nature: List[str] = Field(
        default_factory=list, description="Cleanroom HVAC, humidity, temperature, or utilities"
    )


class RootCauseCandidate(BaseModel):
    id: str = Field(..., description="Unique identifier e.g. RC-1")
    category: Literal[
        "Machine", "Method", "Material", "Man", "Measurement", "Environment"
    ] = Field(..., description="6M Ishikawa category")
    cause_type: Literal["Primary Root Cause", "Contributing Factor"]
    description: str = Field(..., description="Clear technical statement of the cause")
    supporting_evidence: str = Field(
        ..., description="Facts from the incident report supporting this hypothesis"
    )
    confidence: Literal["High", "Medium", "Low"]
    verification_status: Literal[
        "AI_SUGGESTED_UNVERIFIED", "QA_CONFIRMED", "REJECTED"
    ] = Field(
        default="AI_SUGGESTED_UNVERIFIED",
        description="Must remain AI_SUGGESTED_UNVERIFIED until confirmed by QA",
    )


class MissingEvidenceItem(BaseModel):
    id: str = Field(..., description="Unique identifier e.g. EV-1")
    artifact_needed: str = Field(
        ..., description="Specific logbook, chromatogram, calibration cert, or batch sheet needed"
    )
    rationale: str = Field(
        ..., description="Why this evidence is needed to confirm or rule out a root cause"
    )
    priority: Literal["High", "Medium", "Low"]
    resolved: bool = Field(default=False)


class CAPAItem(BaseModel):
    id: str = Field(..., description="Unique identifier e.g. CAPA-1")
    action_type: Literal["Corrective Action", "Preventive Action"]
    title: str = Field(..., description="Concise action title")
    description: str = Field(..., description="Detailed implementation steps")
    rationale: str = Field(
        ..., description="Short explanation linking action to root cause and cGMP compliance"
    )
    owner_role: str = Field(
        ..., description="Responsible department e.g. API Production, Engineering, QA, QC"
    )
    target_timeline: str = Field(..., description="Suggested timeline e.g. 15 Days")
    effectiveness_check: str = Field(
        ..., description="How QA will verify CAPA effectiveness (e.g. next 3 consecutive batches)"
    )


class CopilotChatMessage(BaseModel):
    role: Literal["assistant", "user"]
    content: str
    timestamp: Optional[str] = None


# =====================================================================
# 2. LANGGRAPH + GROQ STRUCTURED OUTPUT SCHEMAS
# =====================================================================

class ExtractedDeviationContext(BaseModel):
    deviation_id: str = Field(..., description="Deviation ID from text or generated e.g. DEV-2026-041")
    title: str = Field(..., description="Concise technical deviation title")
    api_product_name: str = Field(..., description="Active Pharmaceutical Ingredient name")
    batch_number: str = Field(..., description="Affected API batch or lot number")
    manufacturing_stage: str = Field(..., description="Synthesis, crystallization, filtration, or drying stage")
    equipment_id: str = Field(..., description="Equipment or reactor tag ID")
    occurrence_date: str = Field(..., description="Date/time of incident")
    severity: Literal["Critical", "Major", "Minor"]
    problem_statement: str = Field(..., description="Objective 5W1H problem description")
    immediate_containment: str = Field(..., description="Quarantine or immediate containment actions taken")
    gmp_impact_assessment: str = Field(..., description="Assessment of batch quality, impurity, and regulatory impact")


class RCAReasoningOutput(BaseModel):
    five_whys: List[WhyStep]
    fishbone_6m: Fishbone6M
    root_causes: List[RootCauseCandidate]
    missing_evidence: List[MissingEvidenceItem]


class CAPAPlanOutput(BaseModel):
    capa_recommendations: List[CAPAItem]


class FiveWhysOnlyOutput(BaseModel):
    five_whys: List[WhyStep]


class FishboneOnlyOutput(BaseModel):
    fishbone_6m: Fishbone6M


class MissingEvidenceOnlyOutput(BaseModel):
    missing_evidence: List[MissingEvidenceItem]


class CopilotRefinementOutput(BaseModel):
    copilot_reply: str = Field(
        ...,
        description="Friendly, concise explanation to the QA user describing what was updated in the form",
    )
    updated_form: Dict[str, Any] = Field(
        ...,
        description="The complete updated RCA form JSON object reflecting the user's instruction",
    )


# =====================================================================
# 3. FASTAPI REQUEST SCHEMAS (For Swagger UI & Frontend)
# =====================================================================

class TextIngestRequest(BaseModel):
    content: str = Field(
        ...,
        min_length=20,
        description="Raw incident email, deviation narrative, or shift handover log",
        json_schema_extra={
            "example": "During Stage 4 Vacuum Drying of Atorvastatin Calcium Batch ATV-26-089 in VTD-04, residual Methanol tested at 4,250 ppm (Spec: NMT 3,000 ppm). Chamber vacuum drifted to 48 mbar for 3.5 hours due to a rear door silicone gasket leak, and the high-pressure alarm had been left disabled after preventive maintenance WO-8841."
        },
    )
    source_type: Literal["email", "text"] = Field(
        default="email", description="Origin format of the incident text"
    )


class CopilotChatRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=2,
        description="Conversational instruction or follow-up question for AIVOA Copilot",
        json_schema_extra={
            "example": "Add a Preventive Action requiring mandatory alarm interlock verification after every Preventive Maintenance work order."
        },
    )
    current_rca: Dict[str, Any] = Field(
        ..., description="Current state of the RCA form from the frontend"
    )


class FocusedAIRequest(BaseModel):
    problem_statement: str = Field(..., min_length=10)
    api_product_name: str = Field(default="Unspecified API")
    batch_number: str = Field(default="Unspecified Batch")
    manufacturing_stage: Optional[str] = ""
    equipment_id: Optional[str] = ""
    existing_context: Optional[str] = ""


class CAPAGenerateRequest(BaseModel):
    deviation_id: str
    api_product_name: str
    problem_statement: str
    root_causes: List[RootCauseCandidate]
    missing_evidence: List[MissingEvidenceItem] = []


class RCAInvestigationCreateOrUpdate(BaseModel):
    deviation_id: str
    title: str
    api_product_name: str
    batch_number: str
    manufacturing_stage: Optional[str] = ""
    equipment_id: Optional[str] = ""
    occurrence_date: Optional[str] = ""
    severity: Literal["Critical", "Major", "Minor"] = "Major"
    problem_statement: str
    immediate_containment: Optional[str] = ""
    gmp_impact_assessment: Optional[str] = ""
    five_whys: List[WhyStep] = []
    fishbone_6m: Fishbone6M = Field(default_factory=Fishbone6M)
    root_causes: List[RootCauseCandidate] = []
    missing_evidence: List[MissingEvidenceItem] = []
    capa_recommendations: List[CAPAItem] = []
    source_type: str = "email"
    raw_source_excerpt: Optional[str] = ""
    copilot_messages: List[CopilotChatMessage] = []
    investigation_status: Literal[
        "DRAFT_AI_POPULATED", "READY_TO_COMMIT", "QA_APPROVED"
    ] = "DRAFT_AI_POPULATED"
    qa_reviewer_name: Optional[str] = ""
    qa_review_notes: Optional[str] = ""


class RootCauseVerificationRequest(BaseModel):
    verification_status: Literal["QA_CONFIRMED", "REJECTED", "AI_SUGGESTED_UNVERIFIED"]
    qa_reviewer_name: str = Field(..., min_length=2)
    comment: Optional[str] = ""


class EvidenceResolutionRequest(BaseModel):
    resolved: bool
    qa_reviewer_name: str = Field(..., min_length=2)


class QASignOffRequest(BaseModel):
    qa_reviewer_name: str = Field(..., min_length=2)
    qa_review_notes: str = Field(..., min_length=5)


# =====================================================================
# 4. FASTAPI RESPONSE SCHEMAS (ORM Serialization)
# =====================================================================

class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    investigation_id: int
    actor: str
    action: str
    details: Optional[str] = None
    timestamp: datetime


class RCAInvestigationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    deviation_id: str
    title: str
    api_product_name: str
    batch_number: str
    manufacturing_stage: Optional[str] = None
    equipment_id: Optional[str] = None
    occurrence_date: Optional[str] = None
    severity: str
    problem_statement: str
    immediate_containment: Optional[str] = None
    gmp_impact_assessment: Optional[str] = None
    five_whys: List[Any] = []
    fishbone_6m: Dict[str, Any] = {}
    root_causes: List[Any] = []
    missing_evidence: List[Any] = []
    capa_recommendations: List[Any] = []
    source_type: str
    raw_source_excerpt: Optional[str] = None
    copilot_messages: List[Any] = []
    investigation_status: str
    qa_reviewer_name: Optional[str] = None
    qa_review_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime