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
            <h1 className="text-2xl font-bold text-slate-900">
              Module 1 — Assumption Intelligence
            </h1>
            <p className="text-sm text-slate-600">
              Identifies unsupported claims, contradictions, and business risks.
              AI never auto-validates assumptions.
            </p>
          </div>
          <button
            onClick={runAnalysis}
            disabled={running || !startupId}
            className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {running ? "Analyzing with Local AI..." : "Run Assumption Analysis"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-3 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Extracted Assumptions ({assumptions.length})
          </h2>
          {assumptions.map((a) => (
            <div
              key={a.id}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">
                    {a.assumption_code}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                    {a.category}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      a.severity === "Critical" || a.severity === "High"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {a.severity} Impact
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {a.evidence_status} ({a.evidence_strength_label})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-violet-700">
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
                    className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
                  >
                    Review / Decide
                  </button>
                </div>
              </div>

              <p className="text-sm font-medium text-slate-900">
                {a.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-md">
                <div>
                  <span className="font-semibold text-slate-700">Source:</span>{" "}
                  {a.source_document}
                </div>
                <div>
                  <span className="font-semibold text-slate-700">
                    Suggested Validation:
                  </span>{" "}
                  {a.suggested_validation_method || "Run customer interviews"}
                </div>
                {a.supporting_evidence && (
                  <div className="md:col-span-2">
                    <span className="font-semibold text-green-700">
                      Supporting Evidence:
                    </span>{" "}
                    {a.supporting_evidence}
                  </div>
                )}
                {a.contradictory_evidence && (
                  <div className="md:col-span-2">
                    <span className="font-semibold text-red-700">
                      Contradictory Evidence:
                    </span>{" "}
                    {a.contradictory_evidence}
                  </div>
                )}
                {a.founder_comments && (
                  <div className="md:col-span-2 text-violet-800">
                    <span className="font-semibold">Founder Comment:</span>{" "}
                    {a.founder_comments}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Identified Business Risks ({risks.length})
          </h2>
          {risks.map((r) => (
            <div
              key={r.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-red-50 text-red-700">
                    {r.severity}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {r.title}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{r.description}</p>
                {r.mitigation_suggestion && (
                  <p className="text-xs text-slate-500">
                    Mitigation idea: {r.mitigation_suggestion}
                  </p>
                )}
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <span className="text-xs font-semibold text-violet-700">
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
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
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
