export interface User {
  id: number;
  email: string;
  full_name: string;
  is_demo: boolean;
}

export interface Startup {
  id: number;
  user_id: number;
  name: string;
  description: string;
  stage: string;
  target_customers: string;
  location: string;
  competitors_summary: string;
  pricing_revenue_model: string;
  created_at: string;
}

export interface StartupDocument {
  id: number;
  startup_id: number;
  filename: string;
  file_type: string;
  char_count: number;
  chunk_count: number;
  sanitized_warnings: string[];
  created_at: string;
}

export interface BusinessAssumption {
  id: number;
  startup_id: number;
  assumption_code: string;
  description: string;
  category: string;
  source_document: string;
  supporting_evidence: string;
  contradictory_evidence: string;
  evidence_status: string;
  evidence_strength_label: string;
  business_impact: string;
  severity: string;
  suggested_validation_method: string;
  founder_decision: string;
  founder_comments: string;
  decision_history: Array<{
    decision: string;
    comments: string;
    modified_description?: string | null;
    timestamp: string;
  }>;
}

export interface BusinessRisk {
  id: number;
  startup_id: number;
  title: string;
  description: string;
  category: string;
  severity: string;
  mitigation_suggestion: string;
  founder_decision: string;
  founder_comments: string;
}

export interface MarketFinding {
  id: number;
  startup_id: number;
  finding: string;
  epistemic_category: string;
  customer_segment: string;
  source_name: string;
  source_url?: string | null;
  retrieved_date: string;
  supporting_excerpt: string;
  interpretation: string;
  confidence_limitations: string;
  evidence_strength_label: string;
  founder_decision: string;
}

export interface Competitor {
  id: number;
  startup_id: number;
  name: string;
  positioning: string;
  pricing_info: string;
  strengths: string;
  gaps: string;
  source_name: string;
}

export interface Scenario {
  id: number;
  startup_id: number;
  title: string;
  scenario_type: string;
  current_assumption: string;
  proposed_change: string;
  inputs_used: Record<string, number | string>;
  calculation_methodology: string;
  estimated_outcome: Record<string, number | null>;
  risks: string;
  missing_information: string;
  limitations: string;
  founder_decision: string;
}

export interface ExperimentResult {
  id: number;
  experiment_id: number;
  observed_outcome: string;
  participants_reached: number;
  positive_signals: number;
  evidence_notes: string;
  comparison_summary: string;
  outcome_status: string;
  created_at: string;
}

export interface Experiment {
  id: number;
  startup_id: number;
  assumption_id?: number | null;
  title: string;
  hypothesis: string;
  target_participants: string;
  method: string;
  measurement: string;
  estimated_cost: string;
  estimated_duration: string;
  success_criteria: string;
  failure_criteria: string;
  required_evidence: string;
  execution_plan: string[];
  approval_status: string;
  founder_comments: string;
  results: ExperimentResult[];
}

export interface Commitment {
  id: number;
  startup_id: number;
  description: string;
  commitment_type: string;
  owner_name: string;
  due_date: string;
  founder_decision: string;
}

export interface Meeting {
  id: number;
  startup_id: number;
  title: string;
  summary: string;
  decisions_extracted: string[];
  missing_deadlines: string[];
  commitments: Commitment[];
  created_at: string;
}

export interface InvestorFeedback {
  id: number;
  startup_id: number;
  investor_name: string;
  raw_feedback: string;
  explicit_reasons: string[];
  ai_hypotheses: string[];
  concerns_by_category: Record<string, string[]>;
  missing_evidence: string[];
  prep_questions: string[];
  limitations_note: string;
  founder_decision: string;
}

export interface EvidenceSource {
  id: number;
  startup_id: number;
  title: string;
  source_type: string;
  source_url?: string | null;
  excerpt: string;
  retrieved_at: string;
  evidence_strength: string;
}

export interface HumanDecision {
  id: number;
  startup_id: number;
  entity_type: string;
  entity_id: number;
  original_ai_output: Record<string, unknown>;
  founder_decision: string;
  founder_comments: string;
  modified_information?: Record<string, unknown> | null;
  relevant_evidence: string;
  decided_at: string;
}

export interface WorkflowRun {
  id: number;
  workflow_uid: string;
  selected_modules: string[];
  input_documents: string[];
  ai_model_used: string;
  processing_status: string;
  generated_findings: Record<string, unknown>;
  evidence_references: Array<{
    source_name: string;
    excerpt: string;
    score?: number;
  }>;
  errors?: string | null;
  duration_seconds: number;
  created_at: string;
  completed_at?: string | null;
}

export interface TimeSummary {
  total_tasks: number;
  total_manual_minutes: number;
  total_ai_assisted_minutes: number;
  total_time_saved_minutes: number;
  average_percentage_reduction: number;
  by_module: Array<{
    module: string;
    tasks: number;
    manual_minutes: number;
    ai_assisted_minutes: number;
    time_saved_minutes: number;
  }>;
  measurements: Array<{
    id: number;
    module_name: string;
    task_name: string;
    manual_time_minutes: number;
    manual_time_source: string;
    ai_processing_minutes: number;
    human_review_minutes: number;
    correction_minutes: number;
    total_ai_assisted_minutes: number;
    time_saved_minutes: number;
    percentage_reduction: number;
    created_at: string;
  }>;
}
