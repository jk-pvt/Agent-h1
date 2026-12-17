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

  function loadSampleFeedback() {
    setInvestorName("Campus Fund — Partner Note");
    setRawFeedback(
      "Thanks for sharing CampusWash. We like the hostel density angle, but we're passing for now: " +
        "(1) ₹199/mo seems tight once pickup rider logistics and ₹15/kg laundromat fees are included; " +
        "(2) 12 friends surveyed isn't enough evidence of paid retention beyond a free trial. Happy to revisit once you have 50 paying weekly users."
    );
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
              Module 6 — Investor Intelligence
            </h1>
            <p className="text-sm text-zinc-600">
              Separates explicit investor feedback from AI hypotheses — never claims to know an investor&apos;s private mind.
            </p>
          </div>
          <button
            type="button"
            onClick={loadSampleFeedback}
            className="shrink-0 px-3 py-1.5 text-xs font-semibold border border-zinc-950 rounded-md hover:bg-zinc-950 hover:text-white transition-colors"
          >
            Load Sample Investor Note
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="card-bw p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Investor / Fund Name
            </label>
            <input
              type="text"
              value={investorName}
              onChange={(e) => setInvestorName(e.target.value)}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Investor Feedback Email / Rejection Notes
            </label>
            <textarea
              required
              rows={4}
              value={rawFeedback}
              onChange={(e) => setRawFeedback(e.target.value)}
              placeholder="Paste investor email or meeting feedback..."
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          {error && (
            <div className="text-sm text-zinc-950 bg-zinc-100 border border-zinc-950 rounded-md p-3 font-medium">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={running || !startupId}
            className="px-4 py-2 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50"
          >
            {running ? "Analyzing Feedback..." : "Analyze Investor Feedback"}
          </button>
        </form>

        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="card-bw p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-zinc-950">
                  {item.investor_name}
                </h3>
                <span className="text-xs text-zinc-700 border border-zinc-300 bg-zinc-50 px-2 py-0.5 rounded">
                  {item.limitations_note}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-zinc-50 border border-zinc-200 p-3 rounded">
                  <div className="font-semibold text-zinc-950 mb-1">
                    Explicit Feedback Stated
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-zinc-700">
                    {item.explicit_reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white border border-zinc-950 p-3 rounded">
                  <div className="font-semibold text-zinc-950 mb-1">
                    AI Hypotheses (Unverified)
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-zinc-700">
                    {item.ai_hypotheses.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {item.prep_questions.length > 0 && (
                <div className="text-xs text-zinc-700">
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
