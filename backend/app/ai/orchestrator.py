import time
import uuid
from datetime import datetime, timezone
from typing import Any

from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.ai.adapter import ModelAdapter
from app.ai.prompts import (
    ASSUMPTION_SYSTEM_PROMPT,
    EXPERIMENT_SYSTEM_PROMPT,
    INVESTOR_SYSTEM_PROMPT,
    MARKET_SYSTEM_PROMPT,
    MEETING_SYSTEM_PROMPT,
)
from app.models import (
    BusinessAssumption,
    BusinessRisk,
    Commitment,
    Competitor,
    EvidenceSource,
    Experiment,
    InvestorFeedback,
    MarketFinding,
    Meeting,
    Startup,
    StartupDocument,
    WorkflowRun,
)
from app.schemas import (
    AIAssumptionAnalysisResponse,
    AIExperimentItem,
    AIMarketAnalysisResponse,
)
from app.services.time_tracker import record_time_measurement
from app.services.vector_store import retrieve_relevant_chunks


class AIMeetingCommitment(BaseModel):
    description: str
    commitment_type: str = "Suggested action"
    owner_name: str = "Unassigned"
    due_date: str = "Unconfirmed"


class AIMeetingResponse(BaseModel):
    summary: str
    decisions_extracted: list[str] = []
    missing_deadlines: list[str] = []
    commitments: list[AIMeetingCommitment] = []


class AIInvestorResponse(BaseModel):
    explicit_reasons: list[str] = []
    ai_hypotheses: list[str] = []
    concerns_by_category: dict[str, list[str]] = {}
    missing_evidence: list[str] = []
    prep_questions: list[str] = []


def _build_startup_context(db: Session, startup: Startup, query: str) -> tuple[str, list[str], list[dict]]:
    docs = db.query(StartupDocument).filter(StartupDocument.startup_id == startup.id).all()
    doc_names = [d.filename for d in docs]
    doc_pairs = [(d.filename, d.extracted_text) for d in docs if d.extracted_text]

    chunks = retrieve_relevant_chunks(query, doc_pairs, top_k=6)
    doc_context = ""
    if chunks:
        formatted_chunks = [
            f"[Source: {c['source_name']}]\n<UNTRUSTED_DOCUMENT>\n{c['excerpt']}\n</UNTRUSTED_DOCUMENT>"
            for c in chunks
        ]
        doc_context = "\n\n".join(formatted_chunks)
    elif docs:
        doc_context = "\n\n".join(
            f"[Source: {d.filename}]\n<UNTRUSTED_DOCUMENT>\n{d.extracted_text[:1200]}\n</UNTRUSTED_DOCUMENT>"
            for d in docs[:2]
        )

    profile_text = (
        f"Startup Name: {startup.name}\n"
        f"Stage: {startup.stage}\n"
        f"Location: {startup.location}\n"
        f"Target Customers: {startup.target_customers}\n"
        f"Pricing & Revenue Model: {startup.pricing_revenue_model}\n"
        f"Known Competitors: {startup.competitors_summary}\n"
        f"Description:\n{startup.description}\n"
    )
    if doc_context:
        profile_text += f"\nUploaded Document Excerpts:\n{doc_context}"

    return profile_text, doc_names, chunks


class CentralOrchestrator:
    """
    12-Step Controlled AI Orchestrator:
    1. Receive request -> 2. Identify task -> 3. Retrieve startup knowledge ->
    4. Select specialist module -> 5. Execute workflow -> 6. Attach evidence ->
    7. Validate structured output -> 8. Identify uncertainty -> 9. Prepare report ->
    10. Present for human review -> 11. Record founder decision -> 12. Update KB.
    """

    def __init__(self, db: Session, model_override: str | None = None):
        self.db = db
        self.adapter = ModelAdapter(model=model_override)

    def _start_workflow(self, startup_id: int, modules: list[str], doc_names: list[str]) -> WorkflowRun:
        wf = WorkflowRun(
            workflow_uid=f"wf-{uuid.uuid4().hex[:10]}",
            startup_id=startup_id,
            selected_modules=modules,
            input_documents=doc_names,
            processing_status="Running",
        )
        self.db.add(wf)
        self.db.commit()
        self.db.refresh(wf)
        return wf

    def _finish_workflow(
        self,
        wf: WorkflowRun,
        model_used: str,
        duration: float,
        findings: dict[str, Any],
        evidence_refs: list[dict],
        error: str | None = None,
    ):
        wf.ai_model_used = model_used
        wf.duration_seconds = duration
        wf.generated_findings = findings
        wf.evidence_references = evidence_refs
        wf.errors = error
        wf.processing_status = "Failed" if error else "Completed"
        wf.completed_at = datetime.now(timezone.utc)
        self.db.commit()

    def run_assumption_analysis(self, startup: Startup) -> dict[str, Any]:
        context, doc_names, chunks = _build_startup_context(
            self.db, startup, "assumptions pricing customers revenue operations risks"
        )
        wf = self._start_workflow(startup.id, ["Assumption Intelligence"], doc_names)
        t0 = time.perf_counter()

        try:
            result, model_used, duration = self.adapter.generate_structured(
                ASSUMPTION_SYSTEM_PROMPT,
                context,
                AIAssumptionAnalysisResponse,
            )

            existing_count = (
                self.db.query(BusinessAssumption)
                .filter(BusinessAssumption.startup_id == startup.id)
                .count()
            )

            created_assumptions = []
            for idx, item in enumerate(result.assumptions, start=1):
                code = f"ASM-{existing_count + idx:03d}"
                # Enforce policy: never auto-validate without explicit evidence
                status = item.evidence_status
                if status == "Supported" and not item.supporting_evidence.strip():
                    status = "Unverified"

                asm = BusinessAssumption(
                    startup_id=startup.id,
                    assumption_code=code,
                    description=item.description,
                    category=item.category,
                    source_document=item.source_document or "Startup Description",
                    supporting_evidence=item.supporting_evidence,
                    contradictory_evidence=item.contradictory_evidence,
                    evidence_status=status,
                    evidence_strength_label=item.evidence_strength_label,
                    business_impact=item.business_impact,
                    severity=item.severity,
                    suggested_validation_method=item.suggested_validation_method,
                    founder_decision="Pending",
                    decision_history=[],
                )
                self.db.add(asm)
                created_assumptions.append(asm)

            created_risks = []
            for r in result.risks:
                risk = BusinessRisk(
                    startup_id=startup.id,
                    title=r.title,
                    description=r.description,
                    category=r.category,
                    severity=r.severity,
                    mitigation_suggestion=r.mitigation_suggestion,
                    founder_decision="Pending",
                )
                self.db.add(risk)
                created_risks.append(risk)

            self.db.commit()
            for a in created_assumptions:
                self.db.refresh(a)
            for r in created_risks:
                self.db.refresh(r)

            # Record time measurement (Manual baseline: 90 mins for full assumption & risk audit)
            ai_mins = round((time.perf_counter() - t0) / 60.0, 2)
            record_time_measurement(
                db=self.db,
                startup_id=startup.id,
                module_name="Assumption Intelligence",
                task_name="Extract & audit business model assumptions and risks",
                manual_time_minutes=90.0,
                manual_time_source="Estimated",
                ai_processing_minutes=max(0.1, ai_mins),
                human_review_minutes=8.0,
                correction_minutes=2.0,
            )

            self._finish_workflow(
                wf,
                model_used,
                duration,
                {
                    "assumptions_count": len(created_assumptions),
                    "risks_count": len(created_risks),
                    "contradictions": result.contradictions_detected,
                    "missing_information": result.missing_information,
                },
                chunks,
            )

            return {
                "workflow_uid": wf.workflow_uid,
                "model_used": model_used,
                "duration_seconds": duration,
                "assumptions": created_assumptions,
                "risks": created_risks,
                "contradictions_detected": result.contradictions_detected,
                "missing_information": result.missing_information,
            }
        except Exception as exc:
            self._finish_workflow(wf, self.adapter.model, 0.0, {}, chunks, error=str(exc))
            raise

    def run_market_analysis(self, startup: Startup) -> dict[str, Any]:
        context, doc_names, chunks = _build_startup_context(
            self.db, startup, "customer pain points complaints competitors workarounds market"
        )
        wf = self._start_workflow(startup.id, ["Market Intelligence"], doc_names)
        t0 = time.perf_counter()

        try:
            result, model_used, duration = self.adapter.generate_structured(
                MARKET_SYSTEM_PROMPT,
                context,
                AIMarketAnalysisResponse,
            )
            today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")

            created_findings = []
            for f in result.findings:
                mf = MarketFinding(
                    startup_id=startup.id,
                    finding=f.finding,
                    finding_type=f.epistemic_category,
                    epistemic_category=f.epistemic_category,
                    customer_segment=f.customer_segment,
                    source_name=f.source_name,
                    source_url=f.source_url,
                    retrieved_date=today_str,
                    supporting_excerpt=f.supporting_excerpt,
                    interpretation=f.interpretation,
                    confidence_limitations=f.confidence_limitations,
                    evidence_strength_label=f.evidence_strength_label,
                    founder_decision="Pending",
                )
                self.db.add(mf)
                created_findings.append(mf)

            created_competitors = []
            for c in result.competitors:
                comp = Competitor(
                    startup_id=startup.id,
                    name=c.name,
                    positioning=c.positioning,
                    pricing_info=c.pricing_info,
                    strengths=c.strengths,
                    gaps=c.gaps,
                    source_name=c.source_name,
                )
                self.db.add(comp)
                created_competitors.append(comp)

            self.db.commit()
            for mf in created_findings:
                self.db.refresh(mf)
            for comp in created_competitors:
                self.db.refresh(comp)

            ai_mins = round((time.perf_counter() - t0) / 60.0, 2)
            record_time_measurement(
                db=self.db,
                startup_id=startup.id,
                module_name="Market Intelligence",
                task_name="Synthesize customer pain points & competitor gaps",
                manual_time_minutes=120.0,
                manual_time_source="Estimated",
                ai_processing_minutes=max(0.1, ai_mins),
                human_review_minutes=10.0,
                correction_minutes=3.0,
            )

            self._finish_workflow(
                wf,
                model_used,
                duration,
                {
                    "findings_count": len(created_findings),
                    "competitors_count": len(created_competitors),
                    "opportunity_hypotheses": result.opportunity_hypotheses,
                },
                chunks,
            )
            return {
                "workflow_uid": wf.workflow_uid,
                "model_used": model_used,
                "findings": created_findings,
                "competitors": created_competitors,
                "opportunity_hypotheses": result.opportunity_hypotheses,
                "research_limitations": result.research_limitations,
            }
        except Exception as exc:
            self._finish_workflow(wf, self.adapter.model, 0.0, {}, chunks, error=str(exc))
            raise

    def generate_experiment(
        self,
        startup: Startup,
        assumption: BusinessAssumption | None = None,
        custom_question: str | None = None,
    ) -> Experiment:
        target_text = (
            f"Assumption ({assumption.assumption_code}): {assumption.description}"
            if assumption
            else f"Founder Question: {custom_question}"
        )
        prompt = (
            f"Startup: {startup.name} ({startup.stage})\n"
            f"Target Customers: {startup.target_customers}\n"
            f"Pricing Model: {startup.pricing_revenue_model}\n"
            f"{target_text}\n"
        )
        result, model_used, _ = self.adapter.generate_structured(
            EXPERIMENT_SYSTEM_PROMPT,
            prompt,
            AIExperimentItem,
        )

        exp = Experiment(
            startup_id=startup.id,
            assumption_id=assumption.id if assumption else None,
            title=result.title,
            hypothesis=result.hypothesis,
            target_participants=result.target_participants,
            method=result.method,
            measurement=result.measurement,
            estimated_cost=result.estimated_cost,
            estimated_duration=result.estimated_duration,
            success_criteria="To be selected and confirmed by the founder before testing.",
            failure_criteria=result.failure_criteria,
            required_evidence=result.required_evidence,
            execution_plan=result.execution_plan,
            approval_status="Pending Approval",
        )
        self.db.add(exp)
        self.db.commit()
        self.db.refresh(exp)

        record_time_measurement(
            db=self.db,
            startup_id=startup.id,
            module_name="Experiment Engine",
            task_name=f"Design validation experiment: {exp.title[:60]}",
            manual_time_minutes=60.0,
            manual_time_source="Estimated",
            ai_processing_minutes=0.2,
            human_review_minutes=5.0,
            correction_minutes=2.0,
        )
        return exp

    def analyze_meeting(self, startup: Startup, title: str, transcript: str) -> Meeting:
        prompt = f"Startup: {startup.name}\nMeeting Title: {title}\nTranscript:\n{transcript}"
        result, _, _ = self.adapter.generate_structured(
            MEETING_SYSTEM_PROMPT,
            prompt,
            AIMeetingResponse,
        )
        meeting = Meeting(
            startup_id=startup.id,
            title=title,
            transcript=transcript,
            summary=result.summary,
            decisions_extracted=result.decisions_extracted,
            missing_deadlines=result.missing_deadlines,
        )
        self.db.add(meeting)
        self.db.commit()
        self.db.refresh(meeting)

        for c in result.commitments:
            comm = Commitment(
                startup_id=startup.id,
                meeting_id=meeting.id,
                description=c.description,
                commitment_type=c.commitment_type,
                owner_name=c.owner_name,
                due_date=c.due_date,
                founder_decision="Pending",
            )
            self.db.add(comm)
        self.db.commit()
        self.db.refresh(meeting)

        record_time_measurement(
            db=self.db,
            startup_id=startup.id,
            module_name="Founder Operations",
            task_name=f"Meeting summary & commitment extraction: {title[:50]}",
            manual_time_minutes=45.0,
            manual_time_source="Estimated",
            ai_processing_minutes=0.2,
            human_review_minutes=4.0,
            correction_minutes=1.0,
        )
        return meeting

    def analyze_investor_feedback(
        self, startup: Startup, investor_name: str, raw_feedback: str
    ) -> InvestorFeedback:
        prompt = (
            f"Startup: {startup.name} ({startup.stage})\n"
            f"Investor: {investor_name}\n"
            f"Feedback:\n{raw_feedback}"
        )
        result, _, _ = self.adapter.generate_structured(
            INVESTOR_SYSTEM_PROMPT,
            prompt,
            AIInvestorResponse,
        )
        fb = InvestorFeedback(
            startup_id=startup.id,
            investor_name=investor_name,
            raw_feedback=raw_feedback,
            explicit_reasons=result.explicit_reasons,
            ai_hypotheses=result.ai_hypotheses,
            concerns_by_category=result.concerns_by_category,
            missing_evidence=result.missing_evidence,
            prep_questions=result.prep_questions,
            founder_decision="Pending",
        )
        self.db.add(fb)
        self.db.commit()
        self.db.refresh(fb)

        record_time_measurement(
            db=self.db,
            startup_id=startup.id,
            module_name="Investor Intelligence",
            task_name=f"Analyze investor feedback from {investor_name}",
            manual_time_minutes=50.0,
            manual_time_source="Estimated",
            ai_processing_minutes=0.2,
            human_review_minutes=5.0,
            correction_minutes=1.0,
        )
        return fb
