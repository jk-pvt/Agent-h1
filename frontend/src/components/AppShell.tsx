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
      // Auto-provision demo mode if user visits app directly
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
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800">
          <Link href="/" className="block">
            <div className="text-base font-bold tracking-wide text-white">
              FOUNDERMIND AI
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Founder Decision Intelligence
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
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white rounded-md"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Startup:
            </span>
            {startups.length > 0 ? (
              <select
                value={selectedId ?? ""}
                onChange={(e) => handleSelectStartup(Number(e.target.value))}
                className="text-sm font-medium border border-slate-300 rounded-md px-2.5 py-1 bg-white text-slate-900"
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
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                + Create your first startup
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-violet-600" />
            AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
