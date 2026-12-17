"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import DecisionModal from "@/components/DecisionModal";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { Competitor, MarketFinding } from "@/lib/types";

export default function MarketPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [findings, setFindings] = useState<MarketFinding[]>([]);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [modalTarget, setModalTarget] = useState<{
    id: number;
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
      const [f, c] = await Promise.all([
        apiFetch<MarketFinding[]>(`/api/market/${id}/findings`),
        apiFetch<Competitor[]>(`/api/market/${id}/competitors`),
      ]);
      setFindings(f);
      setCompetitors(c);
    } catch {
      // Ignore
    }
  }

  async function runMarket() {
    if (!startupId) return;
    setRunning(true);
    setError("");
    try {
      await apiFetch(`/api/market/${startupId}/analyze`, { method: "POST" });
      await loadAll(startupId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Market analysis failed");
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
              Module 2 — Market Intelligence
            </h1>
            <p className="text-sm text-zinc-600">
              Separates verified facts from AI interpretations and unverified hypotheses — zero fabricated sources.
            </p>
          </div>
          <button
            onClick={runMarket}
            disabled={running || !startupId}
            className="px-4 py-2.5 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            {running ? "Scanning sources..." : "Run Market Scan"}
          </button>
        </div>

        {error && (
          <div className="bg-zinc-100 border border-zinc-950 text-zinc-950 rounded-md p-3 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-950">
            Market &amp; Customer Findings ({findings.length})
          </h2>
          {findings.map((f) => (
            <div key={f.id} className="card-bw p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-zinc-950 text-white">
                    {f.epistemic_category}
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded border border-zinc-300 text-zinc-700">
                    {f.evidence_strength_label}
                  </span>
                </div>
                <button
                  onClick={() => setModalTarget({ id: f.id, desc: f.finding })}
                  className="px-3 py-1 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
                >
                  Review ({f.founder_decision})
                </button>
              </div>
              <p className="text-sm font-medium text-zinc-950">{f.finding}</p>
              <p className="text-xs text-zinc-600">
                <strong>Source:</strong> {f.source_name}{" "}
                {f.retrieved_date ? `(${f.retrieved_date})` : ""}
              </p>
              {f.supporting_excerpt && (
                <p className="text-xs text-zinc-700 bg-zinc-50 border border-zinc-200 p-2.5 rounded">
                  <strong>Excerpt:</strong> {f.supporting_excerpt}
                </p>
              )}
              {f.confidence_limitations && (
                <p className="text-xs text-zinc-600 border-l-2 border-zinc-400 pl-2">
                  <strong>Limitations:</strong> {f.confidence_limitations}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-950">
            Competitor Landscape ({competitors.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {competitors.map((c) => (
              <div key={c.id} className="card-bw p-5 space-y-1.5">
                <div className="font-semibold text-zinc-950">{c.name}</div>
                <div className="text-xs text-zinc-600">
                  <strong>Positioning:</strong> {c.positioning}
                </div>
                <div className="text-xs text-zinc-600">
                  <strong>Pricing:</strong> {c.pricing_info}
                </div>
                <div className="text-xs text-zinc-800">
                  <strong>Strengths:</strong> {c.strengths}
                </div>
                <div className="text-xs text-zinc-950 font-medium">
                  <strong>Gaps:</strong> {c.gaps}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modalTarget && startupId && (
        <DecisionModal
          startupId={startupId}
          entityType="market_finding"
          entityId={modalTarget.id}
          title="Review Market Finding"
          initialDescription={modalTarget.desc}
          onClose={() => setModalTarget(null)}
          onSaved={() => loadAll(startupId)}
        />
      )}
    </AppShell>
  );
}
