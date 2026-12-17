"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import DecisionModal from "@/components/DecisionModal";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { BusinessAssumption, Experiment } from "@/lib/types";

export default function ExperimentsPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [assumptions, setAssumptions] = useState<BusinessAssumption[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [selectedAssumptionId, setSelectedAssumptionId] = useState<string>("");
  const [customQuestion, setCustomQuestion] = useState(
    "Will college students pay ₹199 per month for a laundry pickup service?"
  );
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [modalTarget, setModalTarget] = useState<Experiment | null>(null);
  const [resultExpId, setResultExpId] = useState<number | null>(null);
  const [observedOutcome, setObservedOutcome] = useState("");
  const [reached, setReached] = useState(20);
  const [positive, setPositive] = useState(12);
  const [outcomeStatus, setOutcomeStatus] = useState("Supported");

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) {
      setStartupId(id);
      loadAll(id);
    }
  }, []);

  async function loadAll(id: number) {
    const [a, e] = await Promise.all([
      apiFetch<BusinessAssumption[]>(`/api/assumptions/${id}`).catch(() => []),
      apiFetch<Experiment[]>(`/api/experiments/${id}`).catch(() => []),
    ]);
    setAssumptions(a);
    setExperiments(e);
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!startupId) return;
    setGenerating(true);
    setError("");
    try {
      const payload = selectedAssumptionId
        ? { assumption_id: Number(selectedAssumptionId) }
        : { custom_question: customQuestion };
      await apiFetch(`/api/experiments/${startupId}/generate`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await loadAll(startupId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Experiment generation failed");
    } finally {
      setGenerating(false);
    }
  }

  async function handleRecordResult(e: React.FormEvent) {
    e.preventDefault();
    if (!startupId || !resultExpId) return;
    setError("");
    try {
      await apiFetch(`/api/experiments/${startupId}/${resultExpId}/results`, {
        method: "POST",
        body: JSON.stringify({
          observed_outcome: observedOutcome,
          participants_reached: reached,
          positive_signals: positive,
          outcome_status: outcomeStatus,
        }),
      });
      setResultExpId(null);
      setObservedOutcome("");
      await loadAll(startupId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record result");
    }
  }

  return (
    <AppShell onStartupChange={(id) => { setStartupId(id); loadAll(id); }}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
            Module 4 — Experiment Engine
          </h1>
          <p className="text-sm text-zinc-600">
            Converts uncertain assumptions into low-cost field experiments. Locked behind a mandatory founder approval gate.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="card-bw p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Select Extracted Assumption (optional)
              </label>
              <select
                value={selectedAssumptionId}
                onChange={(e) => setSelectedAssumptionId(e.target.value)}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-950"
              >
                <option value="">-- Use Custom Question Below --</option>
                {assumptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.assumption_code}: {a.description.slice(0, 70)}...
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Or Custom Validation Question
              </label>
              <input
                type="text"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                disabled={Boolean(selectedAssumptionId)}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm disabled:bg-zinc-100 focus:outline-none focus:border-zinc-950"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-zinc-950 bg-zinc-100 border border-zinc-950 rounded-md p-3 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={generating || !startupId}
            className="px-4 py-2 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            {generating ? "Designing Experiment..." : "Generate Validation Experiment"}
          </button>
        </form>

        <div className="space-y-4">
          {experiments.map((exp) => (
            <div key={exp.id} className="card-bw p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-zinc-950">{exp.title}</h3>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded ${
                      exp.approval_status === "Approved" || exp.approval_status === "Completed"
                        ? "bg-zinc-950 text-white"
                        : "border border-zinc-300 text-zinc-700 bg-zinc-50"
                    }`}
                  >
                    {exp.approval_status}
                  </span>
                  <button
                    onClick={() => setModalTarget(exp)}
                    className="px-3 py-1.5 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
                  >
                    Approve / Edit Gate
                  </button>
                  {exp.approval_status === "Approved" && (
                    <button
                      onClick={() => setResultExpId(exp.id)}
                      className="px-3 py-1.5 text-xs font-semibold border border-zinc-950 text-zinc-950 rounded-md hover:bg-zinc-950 hover:text-white transition-colors"
                    >
                      Log Results
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-zinc-800">
                <strong>Hypothesis:</strong> {exp.hypothesis}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 p-3 rounded">
                <div><strong>Participants:</strong> {exp.target_participants}</div>
                <div><strong>Method:</strong> {exp.method}</div>
                <div><strong>Measurement:</strong> {exp.measurement}</div>
                <div><strong>Est. Cost / Duration:</strong> {exp.estimated_cost} • {exp.estimated_duration}</div>
                <div className="sm:col-span-2 text-zinc-950 font-medium">
                  <strong>Success Criteria:</strong> {exp.success_criteria}
                </div>
              </div>

              {exp.results.length > 0 && (
                <div className="border-t border-zinc-200 pt-3 space-y-1">
                  <div className="text-xs font-semibold text-zinc-950">
                    Recorded Outcome:
                  </div>
                  {exp.results.map((r) => (
                    <div key={r.id} className="text-xs text-zinc-700">
                      {r.comparison_summary} — <em>{r.observed_outcome}</em>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {modalTarget && startupId && (
        <DecisionModal
          startupId={startupId}
          entityType="experiment"
          entityId={modalTarget.id}
          title={`Experiment Gate: ${modalTarget.title}`}
          initialDescription={modalTarget.hypothesis}
          initialSuccessCriteria={modalTarget.success_criteria}
          onClose={() => setModalTarget(null)}
          onSaved={() => loadAll(startupId)}
        />
      )}

      {resultExpId && (
        <div className="fixed inset-0 z-50 bg-zinc-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleRecordResult}
            className="bg-white rounded-xl border border-zinc-950 max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-zinc-950">
              Record Actual Experiment Results
            </h3>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Observed Outcome
              </label>
              <textarea
                required
                rows={3}
                value={observedOutcome}
                onChange={(e) => setObservedOutcome(e.target.value)}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                  Participants Reached
                </label>
                <input
                  type="number"
                  value={reached}
                  onChange={(e) => setReached(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                  Positive Signals
                </label>
                <input
                  type="number"
                  value={positive}
                  onChange={(e) => setPositive(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Outcome Status
              </label>
              <select
                value={outcomeStatus}
                onChange={(e) => setOutcomeStatus(e.target.value)}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm bg-white"
              >
                <option value="Supported">Supported</option>
                <option value="Refuted">Refuted</option>
                <option value="Inconclusive">Inconclusive</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResultExpId(null)}
                className="px-4 py-2 text-sm border border-zinc-300 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm bg-zinc-950 text-white font-semibold rounded-md"
              >
                Save Result
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
