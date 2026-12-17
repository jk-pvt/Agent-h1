"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getActiveStartupId } from "@/lib/api";
import { Scenario } from "@/lib/types";

export default function SimulatorPage() {
  const [startupId, setStartupId] = useState<number | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [title, setTitle] = useState("₹199 vs ₹249 Subscription Pricing");
  const [currentPrice, setCurrentPrice] = useState(199);
  const [proposedPrice, setProposedPrice] = useState(249);
  const [customers, setCustomers] = useState(200);
  const [conversionDelta, setConversionDelta] = useState(-10);
  const [varCost, setVarCost] = useState(110);
  const [fixedCost, setFixedCost] = useState(15000);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const id = getActiveStartupId();
    if (id) {
      setStartupId(id);
      loadAll(id);
    }
  }, []);

  async function loadAll(id: number) {
    const list = await apiFetch<Scenario[]>(`/api/scenarios/${id}`).catch(() => []);
    setScenarios(list);
  }

  async function runSim(e: React.FormEvent) {
    e.preventDefault();
    if (!startupId) return;
    setRunning(true);
    try {
      await apiFetch(`/api/scenarios/${startupId}/simulate`, {
        method: "POST",
        body: JSON.stringify({
          title,
          scenario_type: "Pricing Strategy",
          current_price: currentPrice,
          proposed_price: proposedPrice,
          monthly_customers: customers,
          conversion_change_pct: conversionDelta,
          variable_cost_per_unit: varCost,
          fixed_monthly_cost: fixedCost,
        }),
      });
      await loadAll(startupId);
    } finally {
      setRunning(false);
    }
  }

  return (
    <AppShell onStartupChange={(id) => { setStartupId(id); loadAll(id); }}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
            Module 3 — Decision Simulator (Deterministic Python)
          </h1>
          <p className="text-sm text-zinc-600">
            Zero LLM-invented numbers. Every calculation runs deterministically in Python and is labeled as a scenario forecast.
          </p>
        </div>

        <form
          onSubmit={runSim}
          className="card-bw p-5 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Scenario Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Current Price (₹/mo)
            </label>
            <input
              type="number"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(Number(e.target.value))}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Proposed Price (₹/mo)
            </label>
            <input
              type="number"
              value={proposedPrice}
              onChange={(e) => setProposedPrice(Number(e.target.value))}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Monthly Customers
            </label>
            <input
              type="number"
              value={customers}
              onChange={(e) => setCustomers(Number(e.target.value))}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Expected Volume Change (%)
            </label>
            <input
              type="number"
              value={conversionDelta}
              onChange={(e) => setConversionDelta(Number(e.target.value))}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Variable Cost / Customer (₹)
            </label>
            <input
              type="number"
              value={varCost}
              onChange={(e) => setVarCost(Number(e.target.value))}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Fixed Monthly Cost (₹)
            </label>
            <input
              type="number"
              value={fixedCost}
              onChange={(e) => setFixedCost(Number(e.target.value))}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={running || !startupId}
              className="px-5 py-2 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 transition-colors"
            >
              {running ? "Calculating..." : "Run Deterministic Simulation"}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {scenarios.map((s) => (
            <div key={s.id} className="card-bw p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-zinc-950">{s.title}</h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded border border-zinc-300 text-zinc-700">
                  Scenario Forecast Only
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="bg-zinc-50 border border-zinc-200 p-3 rounded-md">
                  <div className="text-xs text-zinc-500">Current Revenue</div>
                  <div className="font-bold font-mono">
                    ₹{s.estimated_outcome.current_monthly_revenue}
                  </div>
                </div>
                <div className="bg-zinc-50 border border-zinc-200 p-3 rounded-md">
                  <div className="text-xs text-zinc-500">Projected Revenue</div>
                  <div className="font-bold font-mono">
                    ₹{s.estimated_outcome.projected_monthly_revenue}
                  </div>
                </div>
                <div className="bg-zinc-50 border border-zinc-200 p-3 rounded-md">
                  <div className="text-xs text-zinc-500">Current Net Profit</div>
                  <div className="font-bold font-mono">
                    ₹{s.estimated_outcome.current_net_profit}
                  </div>
                </div>
                <div className="bg-zinc-950 text-white p-3 rounded-md">
                  <div className="text-xs text-zinc-400">
                    Projected Net Profit
                  </div>
                  <div className="font-bold font-mono">
                    ₹{s.estimated_outcome.projected_net_profit}
                  </div>
                </div>
              </div>
              <p className="text-xs text-zinc-600">
                <strong>Methodology:</strong> {s.calculation_methodology}
              </p>
              <p className="text-xs text-zinc-900 border-l-2 border-zinc-950 pl-2">
                <strong>Risks:</strong> {s.risks}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
