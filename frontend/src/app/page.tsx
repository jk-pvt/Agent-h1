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
} from "lucide-react";

const MODULES = [
  {
    title: "1. Assumption Intelligence",
    desc: "Extract hidden business assumptions, detect document contradictions, and flag unsupported claims.",
    icon: ShieldAlert,
  },
  {
    title: "2. Market Intelligence",
    desc: "Distinguish verified facts from AI interpretations and unverified hypotheses with source attribution.",
    icon: Search,
  },
  {
    title: "3. Decision Simulator",
    desc: "Deterministic Python unit-economics and pricing sensitivity scenarios — never LLM-invented math.",
    icon: Calculator,
  },
  {
    title: "4. Experiment Engine",
    desc: "Convert uncertain assumptions into low-cost validation experiments with founder-approved success criteria.",
    icon: FlaskConical,
  },
  {
    title: "5. Founder Operations",
    desc: "Separate confirmed meeting commitments from casual discussions and unconfirmed deadlines.",
    icon: CalendarCheck,
  },
  {
    title: "6. Investor Intelligence",
    desc: "Separate explicit investor feedback from AI hypotheses and generate tough prep questions.",
    icon: Briefcase,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
              FM
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">
              FOUNDERMIND AI
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-700 hover:text-slate-900 px-3 py-1.5"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold bg-slate-900 text-white px-4 py-2 rounded-md hover:bg-slate-800"
            >
              Launch Workspace
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold tracking-wide mb-6">
            AI AGENTS FOR FOUNDERS CHALLENGE — HETIC 2026
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            AI-Powered Founder Intelligence &amp; Decision Support
          </h1>
          <p className="mt-4 text-lg font-semibold text-violet-700 tracking-wide">
            AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.
          </p>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            FOUNDERMIND AI connects six specialized intelligence modules to a
            shared startup knowledge base. It surfaces blind spots, tests unit
            economics deterministically, designs validation experiments, and
            enforces mandatory Human Judgment gates before any decision becomes
            action.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 text-white font-semibold text-sm rounded-md hover:bg-blue-700"
            >
              Onboard a Startup
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 bg-white text-slate-800 border border-slate-300 font-semibold text-sm rounded-md hover:bg-slate-50"
            >
              Open Demo Dashboard
            </Link>
          </div>
        </div>

        {/* Six Modules */}
        <section className="mt-16">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Six Interconnected Intelligence Modules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="bg-white border border-slate-200 rounded-lg p-5"
                >
                  <Icon className="w-5 h-5 text-blue-600 mb-3" />
                  <h3 className="font-semibold text-slate-900">{m.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Human Judgment Philosophy */}
        <section className="mt-14 bg-slate-900 text-white rounded-lg p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-violet-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Scale className="w-4 h-4" />
              Mandatory Human Oversight
            </div>
            <h3 className="text-xl font-bold">
              The AI never makes business decisions on your behalf.
            </h3>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Every assumption, risk, scenario, and experiment passes through
              the Human Judgment Centre where founders Approve, Reject,
              Challenge, Edit, or Request Additional Evidence — with full audit
              history and real time-saved measurement.
            </p>
          </div>
          <Link
            href="/judgment"
            className="shrink-0 px-5 py-2.5 bg-white text-slate-900 font-semibold text-sm rounded-md hover:bg-slate-100"
          >
            Inspect Judgment Centre
          </Link>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>FOUNDERMIND AI — Local-First Open-Weight AI Runtime (Ollama)</span>
          <span>Equal Access AI Policy Compliant • HETIC 2026</span>
        </div>
      </footer>
    </div>
  );
}
