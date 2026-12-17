"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface HealthResponse {
  status: string;
  app: string;
  demo_mode: boolean;
  ai_provider: string;
  configured_model: string;
  ollama: {
    available: boolean;
    models: string[];
    base_url?: string;
    error?: string;
  };
}

export default function SettingsPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    apiFetch<HealthResponse>("/api/health").then(setHealth).catch(() => null);
  }, []);

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
            Settings &amp; Equal Access AI Verification
          </h1>
          <p className="text-sm text-zinc-600">
            Verify CoFo AI&apos;s $0.00 open-weight runtime, local privacy guarantees, and model status.
          </p>
        </div>

        <div className="card-bw p-5 space-y-3">
          <h2 className="text-base font-semibold text-zinc-950">
            Live AI Runtime Health
          </h2>
          {health ? (
            <div className="text-sm space-y-1.5 text-zinc-700">
              <div><strong>Application:</strong> {health.app}</div>
              <div><strong>Provider:</strong> {health.ai_provider}</div>
              <div><strong>Configured Primary Model:</strong> {health.configured_model}</div>
              <div>
                <strong>Local Ollama Status:</strong>{" "}
                <span className="font-mono font-semibold text-zinc-950">
                  {health.ollama.available ? "Connected ($0.00/token)" : "Offline"}
                </span>
              </div>
              <div>
                <strong>Installed Local Models:</strong>{" "}
                {health.ollama.models.length > 0 ? health.ollama.models.join(", ") : "None"}
              </div>
              <div><strong>Demo Mode:</strong> {health.demo_mode ? "Enabled" : "Disabled"}</div>
            </div>
          ) : (
            <p className="text-sm text-zinc-500">Loading backend health...</p>
          )}
        </div>

        <div className="card-bw p-5 space-y-2 text-sm text-zinc-700">
          <h2 className="text-base font-semibold text-zinc-950">
            Equal Access AI Policy &amp; Responsible AI Safeguards
          </h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Zero paid API credits or subscriptions used at runtime (100% open-weight local Ollama).</li>
            <li>Uploaded documents stay local in SQLite and are scanned for prompt injections.</li>
            <li>No external actions or experiment executions occur without explicit Human Judgment approval.</li>
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
