"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  ShieldAlert,
  Search,
  Calculator,
  FlaskConical,
  CalendarCheck,
  Briefcase,
  Scale,
  FileSearch,
  FileDown,
  Settings,
  LogOut,
  Cpu,
} from "lucide-react";
import {
  apiFetch,
  clearToken,
  getActiveStartupId,
  getToken,
  setActiveStartupId,
} from "@/lib/api";
import { Startup } from "@/lib/types";

interface AppShellProps {
  children: React.ReactNode;
  onStartupChange?: (startupId: number) => void;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/onboarding", label: "New Startup / Upload", icon: PlusCircle },
  { href: "/modules/assumptions", label: "1. Assumption Intel", icon: ShieldAlert },
  { href: "/modules/market", label: "2. Market Intel", icon: Search },
  { href: "/modules/simulator", label: "3. Decision Simulator", icon: Calculator },
  { href: "/modules/experiments", label: "4. Experiment Engine", icon: FlaskConical },
  { href: "/modules/operations", label: "5. Founder Ops", icon: CalendarCheck },
  { href: "/modules/investors", label: "6. Investor Intel", icon: Briefcase },
  { href: "/judgment", label: "Human Judgment", icon: Scale },
  { href: "/evidence", label: "Evidence Explorer", icon: FileSearch },
  { href: "/reports", label: "PDF Reports", icon: FileDown },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children, onStartupChange }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [startups, setStartups] = useState<Startup[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      apiFetch<{ access_token: string }>("/api/auth/demo", { method: "POST" })
        .then((res) => {
          localStorage.setItem("fm_token", res.access_token);
          loadStartups();
        })
        .catch(() => router.push("/login"));
    } else {
      loadStartups();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadStartups() {
    try {
      const list = await apiFetch<Startup[]>("/api/startups");
      setStartups(list);
      const saved = getActiveStartupId();
      if (saved && list.some((s) => s.id === saved)) {
        setSelectedId(saved);
      } else if (list.length > 0) {
        setActiveStartupId(list[0].id);
        setSelectedId(list[0].id);
        onStartupChange?.(list[0].id);
      }
    } catch {
      // Ignore initial load error
    }
  }

  function handleSelectStartup(id: number) {
    setSelectedId(id);
    setActiveStartupId(id);
    onStartupChange?.(id);
    window.dispatchEvent(new CustomEvent("fm-startup-changed", { detail: id }));
  }

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex bg-white text-zinc-950">
      {/* Crisp White Sidebar with Monochrome Contrast */}
      <aside className="w-64 bg-white text-zinc-900 flex flex-col shrink-0 border-r border-zinc-200">
        <div className="p-5 border-b border-zinc-200">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-md bg-zinc-950 text-white flex items-center justify-center font-bold text-xs tracking-tight transition-transform group-hover:scale-105">
              CF
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-zinc-950">
                CoFo AI
              </div>
              <div className="text-[11px] text-zinc-500">
                Co-Founder Intelligence
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  active
                    ? "bg-zinc-950 text-white shadow-sm"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-200 space-y-2">
          <div className="px-3 py-2 rounded-md bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-600 flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
            <span>$0.00 Runtime • Local Ollama</span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-zinc-50/50">
        <header className="h-14 bg-white border-b border-zinc-200 px-6 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Startup:
            </span>
            {startups.length > 0 ? (
              <select
                value={selectedId ?? ""}
                onChange={(e) => handleSelectStartup(Number(e.target.value))}
                className="text-sm font-medium border border-zinc-300 rounded-md px-2.5 py-1 bg-white text-zinc-950 focus:outline-none focus:border-zinc-950"
              >
                {startups.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.stage})
                  </option>
                ))}
              </select>
            ) : (
              <Link
                href="/onboarding"
                className="text-sm font-semibold text-zinc-950 underline underline-offset-4 hover:text-zinc-600"
              >
                + Onboard your first startup
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] font-semibold tracking-wider text-zinc-900 bg-white px-3 py-1.5 rounded-full border border-zinc-300">
            <span className="w-2 h-2 rounded-full bg-zinc-950 animate-pulse-dot" />
            AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto animate-enter">{children}</main>
      </div>
    </div>
  );
}
