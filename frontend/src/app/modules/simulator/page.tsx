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
          <h1 className="text-2xl font-bold text-slate-900">
            Module 3 — Decision Simulator (Deterministic Python)
          </h1>
          <p className="text-sm text-slate-600">
            All financial calculations run in deterministic Python — never
            LLM-invented math. Forecasts are labeled as scenarios, not
            guaranteed predictions.
          </p>
        </div>

        <form
          onSubmit={runSim}
          className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Scenario Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Price (₹/mo)
            </label>
            <input
              type="number"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Proposed Price (₹/mo)
            </label>
            <input
              type="number"
              value={proposedPrice}
              onChange={(e) => setProposedPrice(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Monthly Customers
            </label>
            <input
              type="number"
              value={customers}
              onChange={(e) => setCustomers(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Expected Volume Change (%)
            </label>
            <input
              type="number"
              value={conversionDelta}
              onChange={(e) => setConversionDelta(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Variable Cost / Customer (₹)
            </label>
            <input
              type="number"
              value={varCost}
              onChange={(e) => setVarCost(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Fixed Monthly Cost (₹)
            </label>
            <input
              type="number"
              value={fixedCost}
              onChange={(e) => setFixedCost(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={running || !startupId}
              className="px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700"
            >
              {running ? "Calculating..." : "Run Deterministic Simulation"}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {scenarios.map((s) => (
            <div
              key={s.id}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">{s.title}</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800">
                  Scenario Forecast Only
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="bg-slate-50 p-3 rounded">
                  <div className="text-xs text-slate-500">Current Revenue</div>
                  <div className="font-bold">
                    ₹{s.estimated_outcome.current_monthly_revenue}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded">
                  <div className="text-xs text-slate-500">Projected Revenue</div>
                  <div className="font-bold">
                    ₹{s.estimated_outcome.projected_monthly_revenue}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded">
                  <div className="text-xs text-slate-500">Current Net Profit</div>
                  <div className="font-bold">
                    ₹{s.estimated_outcome.current_net_profit}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded">
                  <div className="text-xs text-slate-500">
                    Projected Net Profit
                  </div>
                  <div className="font-bold text-green-700">
                    ₹{s.estimated_outcome.projected_net_profit}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600">
                <strong>Methodology:</strong> {s.calculation_methodology}
              </p>
              <p className="text-xs text-red-700">
                <strong>Risks:</strong> {s.risks}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
