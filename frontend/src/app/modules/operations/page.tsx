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

  function loadSampleTranscript() {
    setTitle("CampusWash Co-Founder Sync — Pricing & Hostel Pilot");
    setTranscript(
      "Riya: I will interview 20 students at Hostel Block B by Friday evening to test ₹199/mo vs ₹249/mo willingness to pay.\n" +
        "Arjun: Maybe we should also launch Instagram ads next week if we get time, or partner with a second laundromat.\n" +
        "Riya: Confirmed — let's freeze ad spend until the 20 interviews are done. Who is updating the unit economics sheet?\n" +
        "Arjun: I'll update the spreadsheet, though not sure if I can finish before Monday."
    );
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
              Module 5 — Founder Operations
            </h1>
            <p className="text-sm text-zinc-600">
              Turns noisy meeting transcripts into confirmed commitments vs. casual ideas and missing deadlines.
            </p>
          </div>
          <button
            type="button"
            onClick={loadSampleTranscript}
            className="shrink-0 px-3 py-1.5 text-xs font-semibold border border-zinc-950 rounded-md hover:bg-zinc-950 hover:text-white transition-colors"
          >
            Load Sample Sync Notes
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="card-bw p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Meeting Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Meeting Transcript / Notes
            </label>
            <textarea
              required
              rows={5}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste meeting transcript here..."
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
            {running ? "Extracting Commitments..." : "Analyze Meeting"}
          </button>
        </form>

        <div className="space-y-4">
          {meetings.map((m) => (
            <div key={m.id} className="card-bw p-5 space-y-3">
              <h3 className="font-semibold text-zinc-950">{m.title}</h3>
              <p className="text-sm text-zinc-700">{m.summary}</p>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase text-zinc-500">
                  Commitment Register ({m.commitments.length})
                </div>
                {m.commitments.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs bg-zinc-50 p-2.5 rounded border border-zinc-200"
                  >
                    <span className="font-medium text-zinc-950">
                      {c.description}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-zinc-950 text-white font-semibold">
                        {c.commitment_type}
                      </span>
                      <span className="text-zinc-600">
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
