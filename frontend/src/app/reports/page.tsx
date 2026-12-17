"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getActiveStartupId, getPdfReportUrl, getToken } from "@/lib/api";
import { TimeSummary } from "@/lib/types";

export default function ReportsPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [timeSummary, setTimeSummary] = useState<TimeSummary | null>(null);

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) {
      setStartupId(id);
      loadTime(id);
    }
  }, []);

  async function loadTime(id: number) {
    const ts = await apiFetch<TimeSummary>(`/api/time-saved/${id}`).catch(() => null);
    setTimeSummary(ts);
  }

  async function handleDownloadPdf() {
    if (!startupId) return;
    const token = getToken();
    const res = await fetch(getPdfReportUrl(startupId), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cofo_ai_startup_${startupId}_report.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell onStartupChange={(id) => { setStartupId(id); loadTime(id); }}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
              PDF Intelligence Reports &amp; Time-Saved Ledger
            </h1>
            <p className="text-sm text-zinc-600">
              Export your complete audit — assumptions, risks, experiments, human decisions, and honest time saved.
            </p>
          </div>
          <button
            onClick={handleDownloadPdf}
            disabled={!startupId}
            className="px-4 py-2.5 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            Download PDF Report
          </button>
        </div>

        {timeSummary && (
          <div className="card-bw p-5 space-y-4">
            <h2 className="text-base font-semibold text-zinc-950">
              Time-Saved Measurement Ledger ({timeSummary.total_tasks} tasks)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500">
                    <th className="py-2 pr-3">Module</th>
                    <th className="py-2 pr-3">Task</th>
                    <th className="py-2 pr-3">Manual (min)</th>
                    <th className="py-2 pr-3">AI + Review (min)</th>
                    <th className="py-2 pr-3">Saved (min)</th>
                    <th className="py-2">Reduction</th>
                  </tr>
                </thead>
                <tbody>
                  {timeSummary.measurements.map((m) => (
                    <tr key={m.id} className="border-b border-zinc-100">
                      <td className="py-2 pr-3 font-medium text-zinc-950">{m.module_name}</td>
                      <td className="py-2 pr-3 text-zinc-700">{m.task_name}</td>
                      <td className="py-2 pr-3 font-mono">{m.manual_time_minutes} ({m.manual_time_source})</td>
                      <td className="py-2 pr-3 font-mono">{m.total_ai_assisted_minutes}</td>
                      <td className="py-2 pr-3 font-mono font-bold text-zinc-950">
                        {m.time_saved_minutes}
                      </td>
                      <td className="py-2 font-mono font-semibold">{m.percentage_reduction}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
