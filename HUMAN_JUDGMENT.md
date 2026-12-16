# HUMAN_JUDGMENT.md — FOUNDERMIND AI

**Core Philosophy:** AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.

## Mandatory Human Judgment Actions
Every AI-generated assumption, risk, market finding, scenario, experiment, commitment, and investor analysis can be reviewed in the Human Judgment Centre (`/judgment`) or inline on module pages with five explicit actions:
1. **Approve**
2. **Reject**
3. **Challenge**
4. **Edit** (allows modifying the statement or experiment success criteria)
5. **Request Additional Evidence**

## Enforced Approval Gates
- **Assumption Validation:** The AI never marks an assumption as `Supported` without explicit evidence. Approval records the founder's rationale and decision history.
- **Experiment Execution Gate:** `POST /api/experiments/{startup_id}/{experiment_id}/results` returns `HTTP 400` if `approval_status != "Approved"`. Founders must explicitly approve an experiment and confirm its success criteria before results can be logged.
- **Zero Autonomous External Actions:** The system never sends emails, runs ads, or contacts customers automatically.

## Database Audit Trail
Every decision creates a `HumanDecision` record storing:
- `original_ai_output` (JSON snapshot before founder edit)
- `founder_decision`
- `founder_comments`
- `modified_information`
- `relevant_evidence`
- `previous_history`
- `decided_at` (UTC timestamp)
