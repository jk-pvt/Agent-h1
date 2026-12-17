"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Search,
  Calculator,
  FlaskConical,
  CalendarCheck,
  Briefcase,
  Scale,
  ArrowRight,
  Clock,
  CheckCircle2,
  Cpu,
} from "lucide-react";
import ArchitectureFlow from "@/components/ArchitectureFlow";

const MODULES = [
  {
    title: "1. Assumption Intelligence",
    desc: "Reads your pitch and notes, flags unverified leaps of faith, and spots contradictions before investors do.",
    icon: ShieldAlert,
    timeSaved: "~79 min saved / audit",
  },
  {
    title: "2. Market Intelligence",
    desc: "Separates verified facts from AI interpretations and unverified hypotheses — with honest source attribution.",
    icon: Search,
    timeSaved: "~106 min saved / scan",
  },
  {
    title: "3. Decision Simulator",
    desc: "Tests pricing and unit economics with deterministic Python math — never LLM-invented numbers.",
    icon: Calculator,
    timeSaved: "~41 min saved / model",
  },
  {
    title: "4. Experiment Engine",
    desc: "Turns risky assumptions into low-cost customer tests, locked until you confirm the success criteria.",
    icon: FlaskConical,
    timeSaved: "~53 min saved / plan",
  },
  {
    title: "5. Founder Operations",
    desc: "Turns messy co-founder meeting notes into confirmed commitments vs. casual ideas and missing deadlines.",
    icon: CalendarCheck,
    timeSaved: "~40 min saved / sync",
  },
  {
    title: "6. Investor Intelligence",
    desc: "Separates what an investor actually wrote from AI hypotheses, and generates sharp prep questions.",
    icon: Briefcase,
    timeSaved: "~44 min saved / memo",
  },
];

const WORKFLOW_MODES = {
  manual: {
    label: "Without CoFo (Manual Founder Week)",
    hours: "6.5 hrs",
    steps: [
      "90 min rereading your own deck trying to spot blind spots",
      "120 min pasting competitor prices into messy docs",
      "45 min rebuilding pricing sensitivity spreadsheets from scratch",
      "60 min writing interview scripts & experiment checklists",
      "75 min untangling meeting notes & investor rejection emails",
    ],
  },
  cofo: {
    label: "With CoFo AI (Human-in-the-Loop)",
    hours: "47 min",
    steps: [
      "11 min — CoFo extracts assumptions & contradictions; you challenge or refine",
      "14 min — CoFo maps sources & gaps; you verify what matters",
      "4 min — Deterministic Python computes unit economics; you pick the scenario",
      "7 min — CoFo drafts the 20-student test; you approve & set success criteria",
      "11 min — CoFo structures meeting owners & investor prep; you decide next steps",
    ],
  },
};

export default function LandingPage() {
  const [mode, setMode] = useState<"cofo" | "manual">("cofo");
  const active = WORKFLOW_MODES[mode];

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-zinc-950 text-white flex items-center justify-center font-bold text-xs tracking-tight">
              CF
            </div>
            <span className="font-bold text-lg tracking-tight text-zinc-950">
              CoFo AI
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-zinc-300 text-zinc-700 bg-zinc-50">
              <Cpu className="w-3 h-3" />
              Equal Access • $0.00 AI
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-zinc-700 hover:text-zinc-950 px-3 py-1.5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold bg-zinc-950 text-white px-4 py-2 rounded-md hover:bg-zinc-800 transition-colors"
            >
              Open Workspace
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial White Hero */}
      <section className="bg-editorial-grid border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 animate-enter">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-300 text-zinc-900 text-xs font-semibold tracking-wide mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-950 animate-pulse-dot" />
              AI AGENTS FOR FOUNDERS CHALLENGE — HETIC 2026
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 leading-[1.08]">
              An honest AI co-founder that saves hours—never replaces your judgment.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl">
              Founders lose hours every week to repetitive market scans, deck audits,
              spreadsheet math, and meeting follow-ups. <strong>CoFo AI</strong>{" "}
              handles the heavy prep work on free open-weight AI, surfaces exact
              sources, and pauses at human checkpoints so <em>you</em> stay firmly in charge.
            </p>
            <p className="mt-4 text-xs font-bold tracking-[0.18em] uppercase text-zinc-950">
              AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-950 text-white font-semibold text-sm rounded-md hover:bg-zinc-800 transition-all"
              >
                Try Sample Startup (CampusWash)
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 bg-white text-zinc-950 border border-zinc-300 font-semibold text-sm rounded-md hover:border-zinc-950 transition-all"
              >
                Launch Judge Dashboard
              </Link>
            </div>
          </div>

          {/* Interactive Before / After Time Comparison Card */}
          <div className="lg:col-span-5 animate-enter animate-delay-1">
            <div className="bg-white border border-zinc-950 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="inline-flex rounded-md border border-zinc-300 p-0.5 bg-zinc-50">
                  <button
                    type="button"
                    onClick={() => setMode("cofo")}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                      mode === "cofo"
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    With CoFo AI
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("manual")}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                      mode === "manual"
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    Manual Grind
                  </button>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold bg-zinc-950 text-white px-2.5 py-1 rounded">
                  <Clock className="w-3 h-3" />
                  {active.hours}
                </span>
              </div>

              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                {active.label}
              </div>
              <ul className="space-y-2.5">
                {active.steps.map((s) => (
                  <li
                    key={s}
                    className="flex items-start gap-2.5 text-xs text-zinc-800 leading-relaxed border-b border-zinc-100 pb-2 last:border-b-0 last:pb-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-zinc-950 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-6 py-16 space-y-16">
        {/* Interactive React Flow Architecture */}
        <section className="animate-enter animate-delay-1">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl font-bold text-zinc-950">
                How CoFo AI Reasons — Transparently
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                Every finding traces back to uploaded evidence, open-weight local inference,
                deterministic Python math, and your explicit approval.
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-500">
              12-Step Controlled Orchestrator
            </span>
          </div>
          <ArchitectureFlow />
        </section>

        {/* Six Modules */}
        <section className="animate-enter animate-delay-2">
          <h2 className="text-xl font-bold text-zinc-950 mb-2">
            Six Interconnected Co-Founder Workflows
          </h2>
          <p className="text-sm text-zinc-600 mb-6">
            One shared startup knowledge base — so every assumption, market clue,
            financial scenario, and experiment stays connected.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.title} className="card-bw p-5 flex flex-col justify-between">
                  <div>
                    <div className="w-9 h-9 rounded-md border border-zinc-200 bg-zinc-50 flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4 text-zinc-950" />
                    </div>
                    <h3 className="font-semibold text-zinc-950">{m.title}</h3>
                    <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                      {m.desc}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-100 text-[11px] font-mono font-semibold text-zinc-700">
                    {m.timeSaved}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Human Judgment & Equal Access Manifesto */}
        <section className="bg-zinc-950 text-white rounded-xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-enter animate-delay-3">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2 text-zinc-300 text-xs font-semibold uppercase tracking-widest">
              <Scale className="w-4 h-4" />
              Why CoFo Exists
            </div>
            <h3 className="text-2xl font-bold leading-snug">
              &ldquo;AI should not think for founders. It should free them to think better.&rdquo;
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed">
              CoFo never auto-validates assumptions, never runs experiments without
              your approval, and runs 100% on free open-weight local models (Ollama)
              with zero paid runtime credits.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              href="/judgment"
              className="px-5 py-3 bg-white text-zinc-950 font-semibold text-sm rounded-md text-center hover:bg-zinc-200 transition-colors"
            >
              Inspect Human Judgment Gate
            </Link>
            <Link
              href="/settings"
              className="px-5 py-3 border border-zinc-700 text-white font-semibold text-sm rounded-md text-center hover:border-white transition-colors"
            >
              Verify Equal Access AI Status
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-2">
          <span>CoFo AI — AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.</span>
          <span>Equal Access AI Policy Compliant • HETIC 2026</span>
        </div>
      </footer>
    </div>
  );
}
