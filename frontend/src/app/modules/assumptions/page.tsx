"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import DecisionModal from "@/components/DecisionModal";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { BusinessAssumption, BusinessRisk } from "@/lib/types";

export default function AssumptionsPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [assumptions, setAssumptions] = useState<BusinessAssumption[]>([]);
  const [risks, setRisks] = useState<BusinessRisk[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [modalTarget, setModalTarget] = useState<{
    type: "assumption" | "risk";
    id: number;
    title: string;
    desc: string;
  } | null>(null);

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) {
      setStartupId(id);
      loadAll(id);
    }
    const handler = (e: Event) => {
      const nextId = (e as CustomEvent<number>).detail;
      setStartupId(nextId);
      loadAll(nextId);
    };
    window.addEventListener("fm-startup-changed", handler);
    return () => window.removeEventListener("fm-startup-changed", handler);
  }, []);

  async function loadAll(id: number) {
    try {
      const [a, r] = await Promise.all([
        apiFetch<BusinessAssumption[]>(`/api/assumptions/${id}`),
        apiFetch<BusinessRisk[]>(`/api/assumptions/${id}/risks`),
      ]);
      setAssumptions(a);
      setRisks(r);
    } catch {
      // Ignore
    }
  }

  async function runAnalysis() {
    if (!startupId) return;
    setRunning(true);
    setError("");
    try {
      await apiFetch(`/api/assumptions/${startupId}/analyze`, { method: "POST" });
      await loadAll(startupId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <AppShell onStartupChange={(id) => { setStartupId(id); loadAll(id); }}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
              Module 1 — Assumption Intelligence
            </h1>
            <p className="text-sm text-zinc-600">
              CoFo surfaces leaps of faith, document contradictions, and business risks — and never auto-validates any claim.
            </p>
          </div>
          <button
            onClick={runAnalysis}
            disabled={running || !startupId}
            className="px-4 py-2.5 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            {running ? "CoFo is auditing..." : "Run Assumption Audit"}
          </button>
        </div>

        {error && (
          <div className="bg-zinc-100 border border-zinc-950 text-zinc-950 rounded-md p-3 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-950">
            Extracted Assumptions ({assumptions.length})
          </h2>
          {assumptions.map((a) => (
            <div key={a.id} className="card-bw p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-zinc-950 text-white px-2 py-0.5 rounded">
                    {a.assumption_code}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded border border-zinc-300 text-zinc-800">
                    {a.category}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      a.severity === "Critical" || a.severity === "High"
                        ? "bg-zinc-900 text-white"
                        : "bg-zinc-100 text-zinc-800"
                    }`}
                  >
                    {a.severity} Impact
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-700">
                    {a.evidence_status} ({a.evidence_strength_label})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-700">
                    Founder: {a.founder_decision}
                  </span>
                  <button
                    onClick={() =>
                      setModalTarget({
                        type: "assumption",
                        id: a.id,
                        title: `Review ${a.assumption_code}`,
                        desc: a.description,
                      })
                    }
                    className="px-3 py-1.5 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
                  >
                    Challenge / Decide
                  </button>
                </div>
              </div>

              <p className="text-sm font-medium text-zinc-950">
                {a.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 p-3 rounded-md">
                <div>
                  <span className="font-semibold text-zinc-900">Source:</span>{" "}
                  {a.source_document}
                </div>
                <div>
                  <span className="font-semibold text-zinc-900">
                    Validation Idea:
                  </span>{" "}
                  {a.suggested_validation_method || "Run customer interviews"}
                </div>
                {a.supporting_evidence && (
                  <div className="md:col-span-2">
                    <span className="font-semibold text-zinc-900">
                      Supporting Evidence:
                    </span>{" "}
                    {a.supporting_evidence}
                  </div>
                )}
                {a.contradictory_evidence && (
                  <div className="md:col-span-2 border-l-2 border-zinc-950 pl-2">
                    <span className="font-semibold text-zinc-950">
                      Contradictory Evidence Flagged:
                    </span>{" "}
                    {a.contradictory_evidence}
                  </div>
                )}
                {a.founder_comments && (
                  <div className="md:col-span-2 text-zinc-950 font-medium">
                    <span className="font-semibold">Founder Rationale:</span>{" "}
                    {a.founder_comments}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-950">
            Identified Business Risks ({risks.length})
          </h2>
          {risks.map((r) => (
            <div
              key={r.id}
              className="card-bw p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-zinc-950 text-white">
                    {r.severity}
                  </span>
                  <span className="text-sm font-semibold text-zinc-950">
                    {r.title}
                  </span>
                </div>
                <p className="text-sm text-zinc-600">{r.description}</p>
                {r.mitigation_suggestion && (
                  <p className="text-xs text-zinc-500">
                    Mitigation idea: {r.mitigation_suggestion}
                  </p>
                )}
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-700">
                  {r.founder_decision}
                </span>
                <button
                  onClick={() =>
                    setModalTarget({
                      type: "risk",
                      id: r.id,
                      title: `Review Risk: ${r.title}`,
                      desc: r.description,
                    })
                  }
                  className="px-3 py-1.5 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
                >
                  Review
                </button>
              </div>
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
          onClose={() => setModalTarget(null)}
          onSaved={() => loadAll(startupId)}
        />
      )}
    </AppShell>
  );
}
