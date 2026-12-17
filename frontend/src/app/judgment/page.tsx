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
          <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
            Human Judgment Centre
          </h1>
          <p className="text-sm text-zinc-600">
            CoFo never decides for you. Review, challenge, refine, or approve every AI finding with a permanent audit trail.
          </p>
        </div>

        <div className="card-bw p-5 space-y-4">
          <h2 className="text-base font-semibold text-zinc-950">
            Pending Approval Gates (
            {pendingAssumptions.length + pendingRisks.length + pendingExperiments.length})
          </h2>

          {pendingAssumptions.map((a) => (
            <div
              key={`a-${a.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 border border-zinc-200 rounded-md hover:border-zinc-950 transition-colors"
            >
              <div>
                <span className="text-xs font-mono font-bold bg-zinc-950 text-white px-2 py-0.5 rounded mr-2">
                  {a.assumption_code}
                </span>
                <span className="text-sm text-zinc-950">{a.description}</span>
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
                className="shrink-0 px-3.5 py-1.5 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
              >
                Decide
              </button>
            </div>
          ))}

          {pendingRisks.map((r) => (
            <div
              key={`r-${r.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 border border-zinc-200 rounded-md hover:border-zinc-950 transition-colors"
            >
              <div>
                <span className="text-xs font-semibold border border-zinc-950 px-2 py-0.5 rounded mr-2">
                  Risk ({r.severity})
                </span>
                <span className="text-sm text-zinc-950">
                  {r.title}: {r.description}
                </span>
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
                className="shrink-0 px-3.5 py-1.5 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
              >
                Decide
              </button>
            </div>
          ))}

          {pendingExperiments.map((e) => (
            <div
              key={`e-${e.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 border border-zinc-200 rounded-md hover:border-zinc-950 transition-colors"
            >
              <div>
                <span className="text-xs font-semibold bg-zinc-100 border border-zinc-300 px-2 py-0.5 rounded mr-2">
                  Experiment Gate
                </span>
                <span className="text-sm text-zinc-950">
                  {e.title} — {e.hypothesis}
                </span>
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
                className="shrink-0 px-3.5 py-1.5 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
              >
                Decide
              </button>
            </div>
          ))}

          {pendingAssumptions.length + pendingRisks.length + pendingExperiments.length === 0 && (
            <p className="text-sm text-zinc-500">
              All clear — no pending checkpoints right now.
            </p>
          )}
        </div>

        <div className="card-bw p-5 space-y-3">
          <h2 className="text-base font-semibold text-zinc-950">
            Recorded Human Decision Audit Log ({decisions.length})
          </h2>
          {decisions.map((d) => (
            <div
              key={d.id}
              className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-md text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-950">
                  {d.entity_type.toUpperCase()} #{d.entity_id} —{" "}
                  <span className="px-2 py-0.5 rounded bg-zinc-950 text-white ml-1">
                    {d.founder_decision}
                  </span>
                </span>
                <span className="text-zinc-500 font-mono">
                  {new Date(d.decided_at).toLocaleString()}
                </span>
              </div>
              {d.founder_comments && (
                <div className="text-zinc-800">
                  <strong>Rationale:</strong> {d.founder_comments}
                </div>
              )}
              {d.modified_information && (
                <div className="text-zinc-700 border-l-2 border-zinc-950 pl-2">
                  <strong>Human Edit Applied:</strong>{" "}
                  {JSON.stringify(d.modified_information)}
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
