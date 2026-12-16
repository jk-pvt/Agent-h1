"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { InvestorFeedback } from "@/lib/types";

export default function InvestorsPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [items, setItems] = useState<InvestorFeedback[]>([]);
  const [investorName, setInvestorName] = useState("Seed Angel Investor");
  const [rawFeedback, setRawFeedback] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) {
      setStartupId(id);
      loadAll(id);
    }
  }, []);

  async function loadAll(id: number) {
    const list = await apiFetch<InvestorFeedback[]>(`/api/investors/${id}`).catch(() => []);
    setItems(list);
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!startupId) return;
    setRunning(true);
    setError("");
    try {
      await apiFetch(`/api/investors/${startupId}/analyze`, {
        method: "POST",
        body: JSON.stringify({
          investor_name: investorName,
          raw_feedback: rawFeedback,
        }),
      });
      setRawFeedback("");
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
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Module 6 — Investor Intelligence
          </h1>
          <p className="text-sm text-slate-600">
            Separates explicit investor feedback from AI-generated hypotheses
            and prepares evidence-backed follow-up questions.
          </p>
        </div>

        <form
          onSubmit={handleAnalyze}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Investor / Fund Name
            </label>
            <input
              type="text"
              value={investorName}
              onChange={(e) => setInvestorName(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Investor Feedback Email / Rejection Notes
            </label>
            <textarea
              required
              rows={4}
              value={rawFeedback}
              onChange={(e) => setRawFeedback(e.target.value)}
              placeholder="Paste investor email or meeting feedback..."
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={running || !startupId}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {running ? "Analyzing Feedback..." : "Analyze Investor Feedback"}
          </button>
        </form>

        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">
                  {item.investor_name}
                </h3>
                <span className="text-xs text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                  {item.limitations_note}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3 rounded">
                  <div className="font-semibold text-slate-900 mb-1">
                    Explicit Feedback Stated
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {item.explicit_reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-violet-50 p-3 rounded">
                  <div className="font-semibold text-violet-900 mb-1">
                    AI Hypotheses (Unverified)
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-violet-800">
                    {item.ai_hypotheses.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {item.prep_questions.length > 0 && (
                <div className="text-xs text-slate-700">
                  <strong>Prep Questions for Next Pitch:</strong>{" "}
                  {item.prep_questions.join(" | ")}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
