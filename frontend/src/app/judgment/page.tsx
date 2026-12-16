"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import DecisionModal from "@/components/DecisionModal";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import {
  BusinessAssumption,
  BusinessRisk,
  Experiment,
  HumanDecision,
} from "@/lib/types";

export default function JudgmentCentrePage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [assumptions, setAssumptions] = useState<BusinessAssumption[]>([]);
  const [risks, setRisks] = useState<BusinessRisk[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [decisions, setDecisions] = useState<HumanDecision[]>([]);
  const [modalTarget, setModalTarget] = useState<{
    type: "assumption" | "risk" | "experiment";
    id: number;
    title: string;
    desc: string;
    criteria?: string;
  } | null>(null);

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) {
      setStartupId(id);
      loadAll(id);
    }
  }, []);

  async function loadAll(id: number) {
    const [a, r, e, d] = await Promise.all([
      apiFetch<BusinessAssumption[]>(`/api/assumptions/${id}`).catch(() => []),
      apiFetch<BusinessRisk[]>(`/api/assumptions/${id}/risks`).catch(() => []),
      apiFetch<Experiment[]>(`/api/experiments/${id}`).catch(() => []),
      apiFetch<HumanDecision[]>(`/api/decisions/${id}`).catch(() => []),
    ]);
    setAssumptions(a);
    setRisks(r);
    setExperiments(e);
    setDecisions(d);
  }

  const pendingAssumptions = assumptions.filter((a) => a.founder_decision === "Pending");
  const pendingRisks = risks.filter((r) => r.founder_decision === "Pending");
  const pendingExperiments = experiments.filter((e) => e.approval_status === "Pending Approval");

  return (
    <AppShell onStartupChange={(id) => { setStartupId(id); loadAll(id); }}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Human Judgment Centre
          </h1>
          <p className="text-sm text-slate-600">
            Every AI finding must be reviewed by the founder. Approve, Reject,
            Challenge, Edit, or Request Additional Evidence.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Pending Approval Gates (
            {pendingAssumptions.length + pendingRisks.length + pendingExperiments.length})
          </h2>

          {pendingAssumptions.map((a) => (
            <div
              key={`a-${a.id}`}
              className="flex items-center justify-between gap-4 p-3 border border-slate-200 rounded-md"
            >
              <div>
                <span className="text-xs font-semibold text-blue-700 mr-2">
                  Assumption {a.assumption_code}
                </span>
                <span className="text-sm text-slate-900">{a.description}</span>
              </div>
              <button
                onClick={() =>
                  setModalTarget({
                    type: "assumption",
                    id: a.id,
                    title: `Review ${a.assumption_code}`,
                    desc: a.description,
                  })
                }
                className="shrink-0 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md"
              >
                Decide
              </button>
            </div>
          ))}

          {pendingRisks.map((r) => (
            <div
              key={`r-${r.id}`}
              className="flex items-center justify-between gap-4 p-3 border border-slate-200 rounded-md"
            >
              <div>
                <span className="text-xs font-semibold text-red-700 mr-2">
                  Risk ({r.severity})
                </span>
                <span className="text-sm text-slate-900">{r.title}: {r.description}</span>
              </div>
              <button
                onClick={() =>
                  setModalTarget({
                    type: "risk",
                    id: r.id,
                    title: `Review Risk: ${r.title}`,
                    desc: r.description,
                  })
                }
                className="shrink-0 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md"
              >
                Decide
              </button>
            </div>
          ))}

          {pendingExperiments.map((e) => (
            <div
              key={`e-${e.id}`}
              className="flex items-center justify-between gap-4 p-3 border border-slate-200 rounded-md"
            >
              <div>
                <span className="text-xs font-semibold text-violet-700 mr-2">
                  Experiment Gate
                </span>
                <span className="text-sm text-slate-900">{e.title} — {e.hypothesis}</span>
              </div>
              <button
                onClick={() =>
                  setModalTarget({
                    type: "experiment",
                    id: e.id,
                    title: `Approve Experiment: ${e.title}`,
                    desc: e.hypothesis,
                    criteria: e.success_criteria,
                  })
                }
                className="shrink-0 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md"
              >
                Decide
              </button>
            </div>
          ))}

          {pendingAssumptions.length + pendingRisks.length + pendingExperiments.length === 0 && (
            <p className="text-sm text-slate-500">
              No pending items. All current AI findings have been reviewed!
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Recorded Human Decision Audit Log ({decisions.length})
          </h2>
          {decisions.map((d) => (
            <div
              key={d.id}
              className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">
                  {d.entity_type.toUpperCase()} #{d.entity_id} —{" "}
                  <span className="text-violet-700">{d.founder_decision}</span>
                </span>
                <span className="text-slate-500">
                  {new Date(d.decided_at).toLocaleString()}
                </span>
              </div>
              {d.founder_comments && (
                <div className="text-slate-700">
                  <strong>Rationale:</strong> {d.founder_comments}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {modalTarget && startupId && (
        <DecisionModal
          startupId={startupId}
          entityType={modalTarget.type}
          entityId={modalTarget.id}
          title={modalTarget.title}
          initialDescription={modalTarget.desc}
          initialSuccessCriteria={modalTarget.criteria}
          onClose={() => setModalTarget(null)}
          onSaved={() => loadAll(startupId)}
        />
      )}
    </AppShell>
  );
}
