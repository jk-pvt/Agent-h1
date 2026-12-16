"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { EvidenceSource } from "@/lib/types";

export default function EvidenceExplorerPage() {
  const [items, setItems] = useState<EvidenceSource[]>([]);

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) loadAll(id);
  }, []);

  async function loadAll(id: number) {
    const list = await apiFetch<EvidenceSource[]>(`/api/evidence/${id}`).catch(() => []);
    setItems(list);
  }

  return (
    <AppShell onStartupChange={(id) => loadAll(id)}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Evidence Explorer
          </h1>
          <p className="text-sm text-slate-600">
            Inspect every source, document excerpt, and evidence strength label
            backing your startup analysis.
          </p>
        </div>

        <div className="space-y-3">
          {items.map((ev) => (
            <div
              key={ev.id}
              className="bg-white border border-slate-200 rounded-lg p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-slate-900">
                  {ev.title}
                </span>
                <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {ev.source_type} • {ev.evidence_strength}
                </span>
              </div>
              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded whitespace-pre-wrap">
                {ev.excerpt}
              </p>
            </div>
          ))}
          {items.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-500">
              No evidence sources recorded yet. Onboard a startup or upload a document.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
