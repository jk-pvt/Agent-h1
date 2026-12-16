from datetime import datetime
from typing import Any, Literal, Optional
from pydantic import BaseModel, Field, field_validator


# --- Auth ---
class UserRegister(BaseModel):
    email: str
    full_name: str
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    is_demo: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Startups ---
class StartupCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    description: str = Field(min_length=10)
    stage: str = "Idea / Pre-Seed"
    target_customers: str = ""
    location: str = ""
    competitors_summary: str = ""
    pricing_revenue_model: str = ""


class StartupOut(BaseModel):
    id: int
    user_id: int
    name: str
    description: str
    stage: str
    target_customers: str
    location: str
    competitors_summary: str
    pricing_revenue_model: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# --- Documents ---
class DocumentOut(BaseModel):
    id: int
    startup_id: int
    filename: str
    file_type: str
    char_count: int
    chunk_count: int
    sanitized_warnings: list[str] = []
    created_at: datetime

    model_config = {"from_attributes": True}


# --- AI Structured Output Schemas ---
def _normalize_enum(value: Any, allowed: tuple[str, ...], default: str) -> str:
    if not isinstance(value, str):
        return default
    v = value.strip()
    if v in allowed:
        return v
    v_lower = v.lower()
    for opt in allowed:
        if opt.lower() in v_lower:
            return opt
    return default


class AIAssumptionItem(BaseModel):
    description: str
    category: Literal[
        "Customer",
        "Market",
        "Pricing",
        "Revenue",
        "Operational",
        "Technology",
        "Distribution",
    ] = "Customer"
    source_document: str = "Startup Description"
    supporting_evidence: str = ""
    contradictory_evidence: str = ""
    evidence_status: Literal[
        "Unverified",
        "Partially supported",
        "Supported",
        "Contradicted",
        "Insufficient information",
    ] = "Unverified"
    evidence_strength_label: Literal[
        "Strong evidence",
        "Limited evidence",
        "Conflicting evidence",
        "No evidence available",
    ] = "No evidence available"
    business_impact: str = ""
    severity: Literal["Critical", "High", "Medium", "Low"] = "High"
    suggested_validation_method: str = ""

    @field_validator("category", mode="before")
    @classmethod
    def norm_category(cls, v: Any) -> str:
        return _normalize_enum(
            v,
            ("Customer", "Market", "Pricing", "Revenue", "Operational", "Technology", "Distribution"),
            "Customer",
        )

    @field_validator("evidence_status", mode="before")
    @classmethod
    def norm_status(cls, v: Any) -> str:
        return _normalize_enum(
            v,
            ("Unverified", "Partially supported", "Supported", "Contradicted", "Insufficient information"),
            "Unverified",
        )

    @field_validator("evidence_strength_label", mode="before")
    @classmethod
    def norm_strength(cls, v: Any) -> str:
        return _normalize_enum(
            v,
            ("Strong evidence", "Limited evidence", "Conflicting evidence", "No evidence available"),
            "No evidence available",
        )

    @field_validator("severity", mode="before")
    @classmethod
    def norm_severity(cls, v: Any) -> str:
        return _normalize_enum(v, ("Critical", "High", "Medium", "Low"), "High")


class AIRiskItem(BaseModel):
    title: str
    description: str
    category: str = "Business Model"
    severity: Literal["Critical", "High", "Medium", "Low"] = "High"
    mitigation_suggestion: str = ""

    @field_validator("severity", mode="before")
    @classmethod
    def norm_severity(cls, v: Any) -> str:
        return _normalize_enum(v, ("Critical", "High", "Medium", "Low"), "High")


class AIAssumptionAnalysisResponse(BaseModel):
    assumptions: list[AIAssumptionItem] = []
    risks: list[AIRiskItem] = []
    contradictions_detected: list[str] = []
    missing_information: list[str] = []


class AIMarketFindingItem(BaseModel):
    finding: str
    epistemic_category: Literal[
        "Verified information",
        "AI-generated interpretation",
        "Unverified hypothesis",
    ] = "AI-generated interpretation"
    customer_segment: str = ""
    source_name: str = "Uploaded Documents / Founder Input"
    source_url: Optional[str] = None
    supporting_excerpt: str = ""
    interpretation: str = ""
    confidence_limitations: str = ""
    evidence_strength_label: Literal[
        "Strong evidence",
        "Limited evidence",
        "Conflicting evidence",
        "No evidence available",
    ] = "Limited evidence"

    @field_validator("epistemic_category", mode="before")
    @classmethod
    def norm_epistemic(cls, v: Any) -> str:
        return _normalize_enum(
            v,
            ("Verified information", "AI-generated interpretation", "Unverified hypothesis"),
            "AI-generated interpretation",
        )

    @field_validator("evidence_strength_label", mode="before")
    @classmethod
    def norm_strength(cls, v: Any) -> str:
        return _normalize_enum(
            v,
            ("Strong evidence", "Limited evidence", "Conflicting evidence", "No evidence available"),
            "Limited evidence",
        )


class AICompetitorItem(BaseModel):
    name: str
    positioning: str = ""
    pricing_info: str = ""
    strengths: str = ""
    gaps: str = ""
    source_name: str = "Founder Input / Uploaded Documents"


class AIMarketAnalysisResponse(BaseModel):
    findings: list[AIMarketFindingItem] = []
    competitors: list[AICompetitorItem] = []
    opportunity_hypotheses: list[str] = []
    research_limitations: str = (
        "Live external web scraping is disabled in offline mode; findings are grounded in founder inputs and uploaded documents."
    )


class AIExperimentItem(BaseModel):
    title: str
    hypothesis: str
    target_participants: str
    method: str
    measurement: str
    estimated_cost: str = "₹0 - ₹500"
    estimated_duration: str = "5-7 days"
    failure_criteria: str = ""
    required_evidence: str = ""
    execution_plan: list[str] = []

    @field_validator("target_participants", "method", "measurement", "estimated_cost", "estimated_duration", "failure_criteria", "required_evidence", mode="before")
    @classmethod
    def coerce_str(cls, v: Any) -> str:
        if isinstance(v, list):
            return "; ".join(str(x) for x in v)
        if isinstance(v, dict):
            return "; ".join(f"{k}: {val}" for k, val in v.items())
        return "" if v is None else str(v)

    @field_validator("execution_plan", mode="before")
    @classmethod
    def coerce_plan(cls, v: Any) -> list[str]:
        if not isinstance(v, list):
            return [str(v)] if v else []
        out = []
        for item in v:
            if isinstance(item, dict):
                out.append(" - ".join(str(val) for val in item.values()))
            else:
                out.append(str(item))
        return out


# --- API Output Schemas for Modules ---
class AssumptionOut(BaseModel):
    id: int
    startup_id: int
    assumption_code: str
    description: str
    category: str
    source_document: str
    supporting_evidence: str
    contradictory_evidence: str
    evidence_status: str
    evidence_strength_label: str
    business_impact: str
    severity: str
    suggested_validation_method: str
    founder_decision: str
    founder_comments: str
    decision_history: list[dict[str, Any]] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class RiskOut(BaseModel):
    id: int
    startup_id: int
    title: str
    description: str
    category: str
    severity: str
    mitigation_suggestion: str
    founder_decision: str
    founder_comments: str
    created_at: datetime

    model_config = {"from_attributes": True}


class MarketFindingOut(BaseModel):
    id: int
    startup_id: int
    finding: str
    finding_type: str
    epistemic_category: str
    customer_segment: str
    source_name: str
    source_url: Optional[str] = None
    retrieved_date: str
    supporting_excerpt: str
    interpretation: str
    confidence_limitations: str
    evidence_strength_label: str
    founder_decision: str
    created_at: datetime

    model_config = {"from_attributes": True}


class CompetitorOut(BaseModel):
    id: int
    startup_id: int
    name: str
    positioning: str
    pricing_info: str
    strengths: str
    gaps: str
    source_name: str
    source_url: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ScenarioCreateRequest(BaseModel):
    title: str = "Pricing & Unit Economics Scenario"
    scenario_type: Literal["Pricing Strategy", "B2B vs B2C", "Operating Cost Change", "Customer Segment Shift"] = "Pricing Strategy"
    current_price: float = Field(gt=0, default=199.0)
    proposed_price: float = Field(gt=0, default=249.0)
    monthly_customers: int = Field(gt=0, default=200)
    conversion_change_pct: float = Field(default=-10.0, ge=-95.0, le=500.0)
    variable_cost_per_unit: float = Field(ge=0, default=110.0)
    fixed_monthly_cost: float = Field(ge=0, default=15000.0)
    notes: str = ""


class ScenarioOut(BaseModel):
    id: int
    startup_id: int
    title: str
    scenario_type: str
    current_assumption: str
    proposed_change: str
    inputs_used: dict[str, Any]
    calculation_methodology: str
    estimated_outcome: dict[str, Any]
    risks: str
    missing_information: str
    limitations: str
    founder_decision: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ExperimentGenerateRequest(BaseModel):
    assumption_id: Optional[int] = None
    custom_question: Optional[str] = None


class ExperimentResultCreate(BaseModel):
    observed_outcome: str
    participants_reached: int = Field(ge=0)
    positive_signals: int = Field(ge=0)
    evidence_notes: str = ""
    outcome_status: Literal["Supported", "Refuted", "Inconclusive"] = "Inconclusive"


class ExperimentResultOut(BaseModel):
    id: int
    experiment_id: int
    observed_outcome: str
    participants_reached: int
    positive_signals: int
    evidence_notes: str
    comparison_summary: str
    outcome_status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ExperimentOut(BaseModel):
    id: int
    startup_id: int
    assumption_id: Optional[int] = None
    title: str
    hypothesis: str
    target_participants: str
    method: str
    measurement: str
    estimated_cost: str
    estimated_duration: str
    success_criteria: str
    failure_criteria: str
    required_evidence: str
    execution_plan: list[str] = []
    approval_status: str
    founder_comments: str
    results: list[ExperimentResultOut] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class MeetingAnalyzeRequest(BaseModel):
    title: str
    transcript: str = Field(min_length=20)


class CommitmentOut(BaseModel):
    id: int
    startup_id: int
    meeting_id: Optional[int] = None
    description: str
    commitment_type: str
    owner_name: str
    due_date: str
    founder_decision: str
    created_at: datetime

    model_config = {"from_attributes": True}


class MeetingOut(BaseModel):
    id: int
    startup_id: int
    title: str
    summary: str
    decisions_extracted: list[str] = []
    missing_deadlines: list[str] = []
    commitments: list[CommitmentOut] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class InvestorFeedbackRequest(BaseModel):
    investor_name: str = "Seed Investor"
    raw_feedback: str = Field(min_length=15)


class InvestorFeedbackOut(BaseModel):
    id: int
    startup_id: int
    investor_name: str
    raw_feedback: str
    explicit_reasons: list[str] = []
    ai_hypotheses: list[str] = []
    concerns_by_category: dict[str, Any] = {}
    missing_evidence: list[str] = []
    prep_questions: list[str] = []
    limitations_note: str
    founder_decision: str
    created_at: datetime

    model_config = {"from_attributes": True}


class EvidenceSourceOut(BaseModel):
    id: int
    startup_id: int
    title: str
    source_type: str
    source_url: Optional[str] = None
    excerpt: str
    retrieved_at: datetime
    evidence_strength: str
    document_id: Optional[int] = None

    model_config = {"from_attributes": True}


# --- Human Judgment ---
class DecisionCreate(BaseModel):
    entity_type: Literal[
        "assumption",
        "risk",
        "experiment",
        "scenario",
        "market_finding",
        "investor_feedback",
        "commitment",
    ]
    entity_id: int
    founder_decision: Literal[
        "Approve",
        "Reject",
        "Challenge",
        "Edit",
        "Request Additional Evidence",
    ]
    founder_comments: str = ""
    modified_description: Optional[str] = None
    modified_success_criteria: Optional[str] = None
    human_review_minutes: float = Field(default=2.0, ge=0.0)


class DecisionOut(BaseModel):
    id: int
    startup_id: int
    entity_type: str
    entity_id: int
    original_ai_output: dict[str, Any]
    founder_decision: str
    founder_comments: str
    modified_information: Optional[dict[str, Any]] = None
    relevant_evidence: str
    previous_history: list[dict[str, Any]] = []
    decided_at: datetime

    model_config = {"from_attributes": True}


# --- Time Saved ---
class TimeMeasurementCreate(BaseModel):
    module_name: str
    task_name: str
    manual_time_minutes: float = Field(gt=0)
    manual_time_source: Literal["Actual measured", "User-reported", "Estimated"] = "User-reported"
    ai_processing_minutes: float = Field(ge=0)
    human_review_minutes: float = Field(ge=0)
    correction_minutes: float = Field(ge=0, default=0.0)


class TimeMeasurementOut(BaseModel):
    id: int
    startup_id: int
    module_name: str
    task_name: str
    manual_time_minutes: float
    manual_time_source: str
    ai_processing_minutes: float
    human_review_minutes: float
    correction_minutes: float
    total_ai_assisted_minutes: float
    time_saved_minutes: float
    percentage_reduction: float
    created_at: datetime

    model_config = {"from_attributes": True}


class TimeSummaryOut(BaseModel):
    total_tasks: int
    total_manual_minutes: float
    total_ai_assisted_minutes: float
    total_time_saved_minutes: float
    average_percentage_reduction: float
    by_module: list[dict[str, Any]]
    measurements: list[TimeMeasurementOut]
