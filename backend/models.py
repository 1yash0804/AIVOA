from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class RCAInvestigation(Base):
    __tablename__ = "rca_investigations"

    id = Column(Integer, primary_key=True, index=True)
    deviation_id = Column(String(100), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)

    # 1. API Batch & Equipment Context
    api_product_name = Column(String(200), nullable=False)
    batch_number = Column(String(100), nullable=False)
    manufacturing_stage = Column(String(150), nullable=True)
    equipment_id = Column(String(100), nullable=True)
    occurrence_date = Column(String(100), nullable=True)

    # 2. Incident Summary, Containment & Risk
    severity = Column(String(50), default="Major")  # Critical | Major | Minor
    problem_statement = Column(Text, nullable=False)
    immediate_containment = Column(Text, nullable=True)
    gmp_impact_assessment = Column(Text, nullable=True)

    # 3. Structured RCA Analysis (JSONB)
    five_whys = Column(JSON, default=list)
    fishbone_6m = Column(JSON, default=dict)

    # 4. AI Copilot Root Causes & Missing Evidence (JSONB)
    root_causes = Column(JSON, default=list)
    missing_evidence = Column(JSON, default=list)

    # 5. Corrective & Preventive Actions (JSONB)
    capa_recommendations = Column(JSON, default=list)

    # Copilot Conversation History & Source Provenance
    source_type = Column(String(50), default="text")  # pdf | email | text
    raw_source_excerpt = Column(Text, nullable=True)
    copilot_messages = Column(JSON, default=list)

    # 6. QA Governance & Sign-Off Status
    # Statuses: DRAFT_AI_POPULATED -> READY_TO_COMMIT -> QA_APPROVED
    investigation_status = Column(String(50), default="DRAFT_AI_POPULATED")
    qa_reviewer_name = Column(String(150), nullable=True)
    qa_review_notes = Column(Text, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationship to immutable audit trail
    audit_logs = relationship(
        "RCAAuditLog",
        back_populates="investigation",
        cascade="all, delete-orphan",
        order_by="RCAAuditLog.timestamp.desc()",
    )


class RCAAuditLog(Base):
    __tablename__ = "rca_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    investigation_id = Column(
        Integer, ForeignKey("rca_investigations.id", ondelete="CASCADE"), nullable=False
    )
    actor = Column(String(120), default="AIVOA AI Copilot")
    action = Column(String(120), nullable=False)
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    investigation = relationship("RCAInvestigation", back_populates="audit_logs")
