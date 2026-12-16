import io
from datetime import datetime, timezone
from fpdf import FPDF
from fpdf.enums import XPos, YPos
from sqlalchemy.orm import Session

from app.models import (
    BusinessAssumption,
    BusinessRisk,
    Experiment,
    HumanDecision,
    MarketFinding,
    Startup,
    TimeMeasurement,
)


def _clean_text(text: str) -> str:
    """Replace characters outside latin-1 for FPDF core fonts cleanly."""
    replacements = {
        "\u20b9": "INR ",
        "\u2014": "-",
        "\u2013": "-",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2022": "*",
        "\u00d7": "x",
    }
    for k, v in replacements.items():
        text = text.replace(k, v)
    return text.encode("latin-1", errors="replace").decode("latin-1")


def _write_block(pdf: FPDF, text: str, h: float = 5):
    pdf.set_x(pdf.l_margin)
    pdf.multi_cell(pdf.epw, h, _clean_text(text))


def _write_heading(pdf: FPDF, text: str, size: int = 13, h: float = 8):
    pdf.set_x(pdf.l_margin)
    pdf.set_font("Helvetica", "B", size)
    pdf.cell(pdf.epw, h, _clean_text(text), new_x=XPos.LMARGIN, new_y=YPos.NEXT)


def generate_startup_pdf_report(db: Session, startup: Startup) -> bytes:
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    # Header
    _write_heading(pdf, "FOUNDERMIND AI - Intelligence Report", size=18, h=10)
    pdf.set_x(pdf.l_margin)
    pdf.set_font("Helvetica", "I", 10)
    pdf.cell(
        pdf.epw,
        6,
        "AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.",
        new_x=XPos.LMARGIN,
        new_y=YPos.NEXT,
    )
    pdf.set_font("Helvetica", "", 10)
    _write_block(
        pdf,
        f"Startup: {startup.name} | Stage: {startup.stage} | Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}",
        h=6,
    )
    pdf.ln(4)

    # Overview
    _write_heading(pdf, "1. Startup Overview")
    pdf.set_font("Helvetica", "", 10)
    _write_block(pdf, startup.description, h=5)
    pdf.ln(3)

    # Assumptions
    assumptions = (
        db.query(BusinessAssumption)
        .filter(BusinessAssumption.startup_id == startup.id)
        .all()
    )
    _write_heading(pdf, f"2. Business Assumptions ({len(assumptions)})")
    pdf.set_font("Helvetica", "", 9)
    for a in assumptions:
        _write_block(
            pdf,
            f"[{a.assumption_code}] ({a.category} | {a.severity}) {a.description}\nStatus: {a.evidence_status} | Founder Decision: {a.founder_decision}",
        )
        pdf.ln(1)
    pdf.ln(2)

    # Risks
    risks = db.query(BusinessRisk).filter(BusinessRisk.startup_id == startup.id).all()
    _write_heading(pdf, f"3. Identified Risks ({len(risks)})")
    pdf.set_font("Helvetica", "", 9)
    for r in risks:
        _write_block(
            pdf,
            f"- [{r.severity}] {r.title}: {r.description} (Decision: {r.founder_decision})",
        )
        pdf.ln(1)
    pdf.ln(2)

    # Market Findings
    findings = db.query(MarketFinding).filter(MarketFinding.startup_id == startup.id).all()
    _write_heading(pdf, f"4. Market Intelligence ({len(findings)})")
    pdf.set_font("Helvetica", "", 9)
    for f in findings:
        _write_block(
            pdf,
            f"- [{f.epistemic_category}] {f.finding} (Source: {f.source_name})",
        )
        pdf.ln(1)
    pdf.ln(2)

    # Experiments
    experiments = db.query(Experiment).filter(Experiment.startup_id == startup.id).all()
    _write_heading(pdf, f"5. Validation Experiments ({len(experiments)})")
    pdf.set_font("Helvetica", "", 9)
    for e in experiments:
        _write_block(
            pdf,
            f"- {e.title} [{e.approval_status}]: {e.hypothesis} | Method: {e.method}",
        )
        pdf.ln(1)
    pdf.ln(2)

    # Human Decisions
    decisions = db.query(HumanDecision).filter(HumanDecision.startup_id == startup.id).all()
    _write_heading(pdf, f"6. Human Judgment Audit Log ({len(decisions)})")
    pdf.set_font("Helvetica", "", 9)
    for d in decisions:
        _write_block(
            pdf,
            f"- {d.entity_type} #{d.entity_id}: {d.founder_decision} | Comments: {d.founder_comments}",
        )
    pdf.ln(2)

    # Time Saved
    tms = db.query(TimeMeasurement).filter(TimeMeasurement.startup_id == startup.id).all()
    total_manual = sum(t.manual_time_minutes for t in tms)
    total_ai = sum(t.total_ai_assisted_minutes for t in tms)
    total_saved = sum(t.time_saved_minutes for t in tms)
    pct = round((total_saved / total_manual) * 100, 1) if total_manual > 0 else 0.0
    _write_heading(pdf, "7. Time-Saved Summary")
    pdf.set_font("Helvetica", "", 10)
    _write_block(
        pdf,
        f"Tasks: {len(tms)} | Manual Total: {total_manual:.1f} min | AI-Assisted (incl. human review): {total_ai:.1f} min | Time Saved: {total_saved:.1f} min ({pct}%)",
    )

    pdf_bytes = pdf.output()
    if isinstance(pdf_bytes, (bytes, bytearray)):
        return bytes(pdf_bytes)
    buf = io.BytesIO()
    buf.write(pdf_bytes.encode("latin-1"))
    return buf.getvalue()
