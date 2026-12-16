"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import AppShell from "@/components/AppShell";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { Startup, TimeSummary } from "@/lib/types";

interface SummaryResponse {
  startup: Startup;
  counts: {
    assumptions_total: number;
    unverified_assumptions: number;
    critical_risks: number;
    market_findings: number;
    experiments_total: number;
    approved_experiments: number;
    pending_approvals: number;
    human_decisions_recorded: number;
  };
}

export default function DashboardPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [timeSummary, setTimeSummary] = useState<TimeSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) {
      setStartupId(id);
      loadData(id);
    } else {
      setLoading(false);
    }
    const handler = (e: Event) => {
      const nextId = (e as CustomEvent<number>).detail;
      setStartupId(nextId);
      loadData(nextId);
    };
    window.addEventListener("fm-startup-changed", handler);
    return () => window.removeEventListener("fm-startup-changed", handler);
  }, []);

  async function loadData(id: number) {
    setLoading(true);
    try {
      const [sumRes, tsRes] = await Promise.all([
        apiFetch<SummaryResponse>(`/api/startups/${id}/summary`),
        apiFetch<TimeSummary>(`/api/time-saved/${id}`),
      ]);
      setSummary(sumRes);
      setTimeSummary(tsRes);
    } catch {
      // Ignore if startup doesn't exist
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell
      onStartupChange={(id) => {
        setStartupId(id);
        loadData(id);
      }}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Founder Intelligence Dashboard
            </h1>
            <p className="text-sm text-slate-600">
              {summary
                ? `${summary.startup.name} — ${summary.startup.stage} (${summary.startup.location || "Location unset"})`
                : "Select or onboard a startup to begin analysis."}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/onboarding"
              className="px-4 py-2 text-sm font-semibold bg-white border border-slate-300 rounded-md hover:bg-slate-50"
            >
              + New Startup
            </Link>
            <Link
              href="/judgment"
              className="px-4 py-2 text-sm font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
            >
              Review Pending Approvals ({summary?.counts.pending_approvals ?? 0})
            </Link>
          </div>
        </div>

        {!startupId && !loading && (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No Startup Profile Yet
            </h2>
            <p className="text-sm text-slate-600 mt-1 mb-4">
              Create your first startup profile (or load the CampusWash sample)
              to run AI assumption analysis and human judgment workflows.
            </p>
            <Link
              href="/onboarding"
              className="inline-block px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700"
            >
              Go to Startup Onboarding
            </Link>
          </div>
        )}

        {summary && (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="text-xs font-semibold uppercase text-slate-500">
                  Unverified Assumptions
                </div>
                <div className="text-2xl font-bold text-amber-700 mt-1">
                  {summary.counts.unverified_assumptions} /{" "}
                  {summary.counts.assumptions_total}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="text-xs font-semibold uppercase text-slate-500">
                  Critical / High Risks
                </div>
                <div className="text-2xl font-bold text-red-700 mt-1">
                  {summary.counts.critical_risks}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="text-xs font-semibold uppercase text-slate-500">
                  Pending Human Approvals
                </div>
                <div className="text-2xl font-bold text-violet-700 mt-1">
                  {summary.counts.pending_approvals}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="text-xs font-semibold uppercase text-slate-500">
                  Measured Time Saved
                </div>
                <div className="text-2xl font-bold text-green-700 mt-1">
                  {timeSummary
                    ? `${timeSummary.total_time_saved_minutes.toFixed(0)} min (${timeSummary.average_percentage_reduction}%)`
                    : "0 min"}
                </div>
              </div>
            </div>

            {/* Time Saved Chart + Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-5">
                <h2 className="text-base font-semibold text-slate-900 mb-1">
                  Time-Saved Analytics (Manual vs. AI-Assisted + Human Review)
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Formula: Time Saved = Manual Time - (AI Processing + Human Review + Correction)
                </p>
                {timeSummary && timeSummary.by_module.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={timeSummary.by_module}>
                        <XAxis dataKey="module" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="manual_minutes"
                          name="Manual (min)"
                          fill="#94a3b8"
                        />
                        <Bar
                          dataKey="ai_assisted_minutes"
                          name="AI + Review (min)"
                          fill="#2563eb"
                        />
                        <Bar
                          dataKey="time_saved_minutes"
                          name="Saved (min)"
                          fill="#15803d"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-48 flex items-center justify-center text-sm text-slate-500">
                    Run any intelligence module to record real time-saved measurements.
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Workflow Quick Launch
                </h2>
                <Link
                  href="/modules/assumptions"
                  className="block p-3 border border-slate-200 rounded-md hover:bg-slate-50"
                >
                  <div className="text-sm font-semibold text-slate-900">
                    1. Run Assumption Audit
                  </div>
                  <div className="text-xs text-slate-500">
                    Extract assumptions, risks &amp; contradictions
                  </div>
                </Link>
                <Link
                  href="/modules/market"
                  className="block p-3 border border-slate-200 rounded-md hover:bg-slate-50"
                >
                  <div className="text-sm font-semibold text-slate-900">
                    2. Market &amp; Competitor Intel
                  </div>
                  <div className="text-xs text-slate-500">
                    Separate verified facts from hypotheses
                  </div>
                </Link>
                <Link
                  href="/modules/simulator"
                  className="block p-3 border border-slate-200 rounded-md hover:bg-slate-50"
                >
                  <div className="text-sm font-semibold text-slate-900">
                    3. Pricing Decision Simulator
                  </div>
                  <div className="text-xs text-slate-500">
                    Deterministic Python unit-economics
                  </div>
                </Link>
                <Link
                  href="/modules/experiments"
                  className="block p-3 border border-slate-200 rounded-md hover:bg-slate-50"
                >
                  <div className="text-sm font-semibold text-slate-900">
                    4. Design Validation Experiment
                  </div>
                  <div className="text-xs text-slate-500">
                    Generate testable plans for approval
                  </div>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
