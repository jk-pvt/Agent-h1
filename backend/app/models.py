from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_demo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    startups = relationship("Startup", back_populates="owner", cascade="all, delete-orphan")


class Startup(Base):
    __tablename__ = "startups"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    stage = Column(String(100), default="Idea / Pre-Seed")
    target_customers = Column(Text, default="")
    location = Column(String(255), default="")
    competitors_summary = Column(Text, default="")
    pricing_revenue_model = Column(Text, default="")
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    owner = relationship("User", back_populates="startups")
    documents = relationship("StartupDocument", back_populates="startup", cascade="all, delete-orphan")
    assumptions = relationship("BusinessAssumption", back_populates="startup", cascade="all, delete-orphan")
    market_findings = relationship("MarketFinding", back_populates="startup", cascade="all, delete-orphan")
    competitors = relationship("Competitor", back_populates="startup", cascade="all, delete-orphan")
    risks = relationship("BusinessRisk", back_populates="startup", cascade="all, delete-orphan")
    scenarios = relationship("Scenario", back_populates="startup", cascade="all, delete-orphan")
    experiments = relationship("Experiment", back_populates="startup", cascade="all, delete-orphan")
    meetings = relationship("Meeting", back_populates="startup", cascade="all, delete-orphan")
    commitments = relationship("Commitment", back_populates="startup", cascade="all, delete-orphan")
    investor_feedbacks = relationship("InvestorFeedback", back_populates="startup", cascade="all, delete-orphan")
    evidence_sources = relationship("EvidenceSource", back_populates="startup", cascade="all, delete-orphan")
    human_decisions = relationship("HumanDecision", back_populates="startup", cascade="all, delete-orphan")
    workflow_runs = relationship("WorkflowRun", back_populates="startup", cascade="all, delete-orphan")
    time_measurements = relationship("TimeMeasurement", back_populates="startup", cascade="all, delete-orphan")


class StartupDocument(Base):
    __tablename__ = "startup_documents"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=False)
    file_path = Column(String(500), nullable=False)
    extracted_text = Column(Text, default="")
    char_count = Column(Integer, default=0)
    chunk_count = Column(Integer, default=0)
    sanitized_warnings = Column(JSON, default=list)
    created_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="documents")


class EvidenceSource(Base):
    __tablename__ = "evidence_sources"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    source_type = Column(String(100), nullable=False)  # uploaded_document, customer_feedback, public_web, founder_input
    source_url = Column(String(500), nullable=True)
    excerpt = Column(Text, nullable=False)
    retrieved_at = Column(DateTime, default=utcnow)
    evidence_strength = Column(String(100), default="Limited evidence")  # Strong evidence, Limited evidence, Conflicting evidence, No evidence available
    document_id = Column(Integer, ForeignKey("startup_documents.id"), nullable=True)
    created_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="evidence_sources")


class BusinessAssumption(Base):
    __tablename__ = "business_assumptions"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    assumption_code = Column(String(50), nullable=False)  # e.g. ASM-001
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)  # Customer, Market, Pricing, Revenue, Operational, Technology, Distribution
    source_document = Column(String(255), default="Startup Description")
    supporting_evidence = Column(Text, default="")
    contradictory_evidence = Column(Text, default="")
    evidence_status = Column(String(100), default="Unverified")  # Unverified, Partially supported, Supported, Contradicted, Insufficient information
    evidence_strength_label = Column(String(100), default="No evidence available")
    business_impact = Column(Text, default="")
    severity = Column(String(50), default="High")  # Critical, High, Medium, Low
    suggested_validation_method = Column(Text, default="")
    founder_decision = Column(String(50), default="Pending")  # Pending, Approved, Rejected, Challenged, Edited, Needs Evidence
    founder_comments = Column(Text, default="")
    decision_history = Column(JSON, default=list)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    startup = relationship("Startup", back_populates="assumptions")


class MarketFinding(Base):
    __tablename__ = "market_findings"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    finding = Column(Text, nullable=False)
    finding_type = Column(String(100), default="Customer Pain Point")  # Verified information, AI-generated interpretation, Unverified hypothesis
    epistemic_category = Column(String(100), default="AI-generated interpretation")
    customer_segment = Column(String(255), default="")
    source_name = Column(String(255), default="Uploaded Documents / Founder Input")
    source_url = Column(String(500), nullable=True)
    retrieved_date = Column(String(100), default="")
    supporting_excerpt = Column(Text, default="")
    interpretation = Column(Text, default="")
    confidence_limitations = Column(Text, default="")
    evidence_strength_label = Column(String(100), default="Limited evidence")
    founder_decision = Column(String(50), default="Pending")
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    startup = relationship("Startup", back_populates="market_findings")


class Competitor(Base):
    __tablename__ = "competitors"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    positioning = Column(Text, default="")
    pricing_info = Column(String(255), default="")
    strengths = Column(Text, default="")
    gaps = Column(Text, default="")
    source_name = Column(String(255), default="Founder Input")
    source_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="competitors")


class BusinessRisk(Base):
    __tablename__ = "business_risks"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), default="Business Model")
    severity = Column(String(50), default="High")
    mitigation_suggestion = Column(Text, default="")
    founder_decision = Column(String(50), default="Pending")
    founder_comments = Column(Text, default="")
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    startup = relationship("Startup", back_populates="risks")


class Scenario(Base):
    __tablename__ = "scenarios"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    scenario_type = Column(String(100), default="Pricing Strategy")
    current_assumption = Column(Text, nullable=False)
    proposed_change = Column(Text, nullable=False)
    inputs_used = Column(JSON, default=dict)
    calculation_methodology = Column(Text, nullable=False)
    estimated_outcome = Column(JSON, default=dict)
    risks = Column(Text, default="")
    missing_information = Column(Text, default="")
    limitations = Column(Text, default="Scenario forecast only — not a guaranteed prediction.")
    founder_decision = Column(String(50), default="Pending")
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    startup = relationship("Startup", back_populates="scenarios")


class Experiment(Base):
    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    assumption_id = Column(Integer, ForeignKey("business_assumptions.id"), nullable=True)
    title = Column(String(255), nullable=False)
    hypothesis = Column(Text, nullable=False)
    target_participants = Column(String(255), nullable=False)
    method = Column(Text, nullable=False)
    measurement = Column(Text, nullable=False)
    estimated_cost = Column(String(100), default="Low / ₹0-₹500")
    estimated_duration = Column(String(100), default="5-7 days")
    success_criteria = Column(Text, default="To be confirmed by founder before testing")
    failure_criteria = Column(Text, default="")
    required_evidence = Column(Text, default="")
    execution_plan = Column(JSON, default=list)
    approval_status = Column(String(50), default="Pending Approval")  # Pending Approval, Approved, Rejected, Completed
    founder_comments = Column(Text, default="")
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    startup = relationship("Startup", back_populates="experiments")
    results = relationship("ExperimentResult", back_populates="experiment", cascade="all, delete-orphan")


class ExperimentResult(Base):
    __tablename__ = "experiment_results"

    id = Column(Integer, primary_key=True, index=True)
    experiment_id = Column(Integer, ForeignKey("experiments.id"), nullable=False, index=True)
    observed_outcome = Column(Text, nullable=False)
    participants_reached = Column(Integer, default=0)
    positive_signals = Column(Integer, default=0)
    evidence_notes = Column(Text, default="")
    comparison_summary = Column(Text, default="")
    outcome_status = Column(String(50), default="Inconclusive")  # Supported, Refuted, Inconclusive
    created_at = Column(DateTime, default=utcnow)

    experiment = relationship("Experiment", back_populates="results")


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    transcript = Column(Text, nullable=False)
    summary = Column(Text, default="")
    decisions_extracted = Column(JSON, default=list)
    missing_deadlines = Column(JSON, default=list)
    created_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="meetings")
    commitments = relationship("Commitment", back_populates="meeting", cascade="all, delete-orphan")


class Commitment(Base):
    __tablename__ = "commitments"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=True)
    description = Column(Text, nullable=False)
    commitment_type = Column(String(100), default="Suggested action")  # Confirmed commitment, Suggested action, Unclear responsibility, Unconfirmed deadline
    owner_name = Column(String(100), default="Unassigned")
    due_date = Column(String(100), default="Unconfirmed")
    founder_decision = Column(String(50), default="Pending")
    created_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="commitments")
    meeting = relationship("Meeting", back_populates="commitments")


class InvestorFeedback(Base):
    __tablename__ = "investor_feedback"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    investor_name = Column(String(255), default="Unnamed Investor")
    raw_feedback = Column(Text, nullable=False)
    explicit_reasons = Column(JSON, default=list)
    ai_hypotheses = Column(JSON, default=list)
    concerns_by_category = Column(JSON, default=dict)
    missing_evidence = Column(JSON, default=list)
    prep_questions = Column(JSON, default=list)
    limitations_note = Column(Text, default="AI interpretations are hypotheses, not the investor's private reasoning.")
    founder_decision = Column(String(50), default="Pending")
    created_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="investor_feedbacks")


class HumanDecision(Base):
    __tablename__ = "human_decisions"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    entity_type = Column(String(100), nullable=False)  # assumption, risk, experiment, scenario, market_finding, investor_feedback, commitment
    entity_id = Column(Integer, nullable=False)
    original_ai_output = Column(JSON, default=dict)
    founder_decision = Column(String(50), nullable=False)  # Approve, Reject, Challenge, Edit, Request Additional Evidence
    founder_comments = Column(Text, default="")
    modified_information = Column(JSON, nullable=True)
    relevant_evidence = Column(Text, default="")
    previous_history = Column(JSON, default=list)
    decided_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="human_decisions")


class WorkflowRun(Base):
    __tablename__ = "workflow_runs"

    id = Column(Integer, primary_key=True, index=True)
    workflow_uid = Column(String(64), unique=True, index=True, nullable=False)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    selected_modules = Column(JSON, default=list)
    input_documents = Column(JSON, default=list)
    ai_model_used = Column(String(150), default="")
    processing_status = Column(String(50), default="Running")  # Running, Completed, Failed
    generated_findings = Column(JSON, default=dict)
    evidence_references = Column(JSON, default=list)
    errors = Column(Text, nullable=True)
    duration_seconds = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utcnow)
    completed_at = Column(DateTime, nullable=True)

    startup = relationship("Startup", back_populates="workflow_runs")


class TimeMeasurement(Base):
    __tablename__ = "time_measurements"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    module_name = Column(String(100), nullable=False)
    task_name = Column(String(255), nullable=False)
    manual_time_minutes = Column(Float, nullable=False)
    manual_time_source = Column(String(50), default="Estimated")  # Actual measured, User-reported, Estimated
    ai_processing_minutes = Column(Float, default=0.0)
    human_review_minutes = Column(Float, default=0.0)
    correction_minutes = Column(Float, default=0.0)
    total_ai_assisted_minutes = Column(Float, default=0.0)
    time_saved_minutes = Column(Float, default=0.0)
    percentage_reduction = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utcnow)

    startup = relationship("Startup", back_populates="time_measurements")
