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
    a.download = `foundermind_startup_${startupId}_report.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell onStartupChange={(id) => { setStartupId(id); loadTime(id); }}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Reports &amp; Measured Time-Saved Log
            </h1>
            <p className="text-sm text-slate-600">
              Download a full PDF intelligence report including assumptions,
              risks, experiments, human decisions, and time-saved metrics.
            </p>
          </div>
          <button
            onClick={handleDownloadPdf}
            disabled={!startupId}
            className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Download PDF Report
          </button>
        </div>

        {timeSummary && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Time-Saved Measurement Ledger ({timeSummary.total_tasks} tasks)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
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
                    <tr key={m.id} className="border-b border-slate-100">
                      <td className="py-2 pr-3 font-medium">{m.module_name}</td>
                      <td className="py-2 pr-3">{m.task_name}</td>
                      <td className="py-2 pr-3">{m.manual_time_minutes} ({m.manual_time_source})</td>
                      <td className="py-2 pr-3">{m.total_ai_assisted_minutes}</td>
                      <td className="py-2 pr-3 font-semibold text-green-700">
                        {m.time_saved_minutes}
                      </td>
                      <td className="py-2 font-semibold">{m.percentage_reduction}%</td>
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
