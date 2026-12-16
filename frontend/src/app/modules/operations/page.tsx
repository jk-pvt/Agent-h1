"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { Meeting } from "@/lib/types";

export default function OperationsPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [title, setTitle] = useState("Weekly Co-Founder Sync");
  const [transcript, setTranscript] = useState("");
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
    const list = await apiFetch<Meeting[]>(`/api/operations/${id}/meetings`).catch(() => []);
    setMeetings(list);
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!startupId) return;
    setRunning(true);
    setError("");
    try {
      await apiFetch(`/api/operations/${startupId}/meetings`, {
        method: "POST",
        body: JSON.stringify({ title, transcript }),
      });
      setTranscript("");
      await loadAll(startupId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Meeting analysis failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <AppShell onStartupChange={(id) => { setStartupId(id); loadAll(id); }}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Module 5 — Founder Operations
          </h1>
          <p className="text-sm text-slate-600">
            Extracts meeting decisions, separates confirmed commitments from
            casual ideas, and flags missing deadlines.
          </p>
        </div>

        <form
          onSubmit={handleAnalyze}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Meeting Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Meeting Transcript / Notes
            </label>
            <textarea
              required
              rows={5}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste meeting transcript here..."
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
            {running ? "Extracting Commitments..." : "Analyze Meeting"}
          </button>
        </form>

        <div className="space-y-4">
          {meetings.map((m) => (
            <div
              key={m.id}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
            >
              <h3 className="font-semibold text-slate-900">{m.title}</h3>
              <p className="text-sm text-slate-700">{m.summary}</p>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase text-slate-500">
                  Commitment Register ({m.commitments.length})
                </div>
                {m.commitments.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 p-2.5 rounded border border-slate-200"
                  >
                    <span className="font-medium text-slate-900">
                      {c.description}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                        {c.commitment_type}
                      </span>
                      <span className="text-slate-600">
                        Owner: {c.owner_name} • Due: {c.due_date}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
