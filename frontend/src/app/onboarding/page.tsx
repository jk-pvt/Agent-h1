"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch, setActiveStartupId } from "@/lib/api";
import { Startup, StartupDocument } from "@/lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [stage, setStage] = useState("Pre-Seed");
  const [location, setLocation] = useState("");
  const [targetCustomers, setTargetCustomers] = useState("");
  const [pricingModel, setPricingModel] = useState("");
  const [competitors, setCompetitors] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  function fillSampleCampusWash() {
    setName("CampusWash");
    setStage("Pre-Seed");
    setLocation("Bengaluru, India");
    setTargetCustomers("College hostel students aged 18-23");
    setPricingModel("₹199/month subscription for 4 weekly pickups (up to 6 kg/week)");
    setCompetitors("Local Hostel Dhobi (₹100-150/mo), UClean (₹350+/wash), Hostel washing machines");
    setDescription(
      "An affordable AI-powered laundry pickup and delivery platform for college hostel students. " +
        "We assume 80% of hostel students will pay ₹199/month for weekly pickup, and that local laundromats " +
        "will partner at ₹15/kg. Note: An informal survey of 12 friends showed 9 wanted free trials and 4 felt ₹199/month was high."
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setStatusMsg("Creating your CoFo startup profile...");

    try {
      const startup = await apiFetch<Startup>("/api/startups", {
        method: "POST",
        body: JSON.stringify({
          name,
          stage,
          location,
          target_customers: targetCustomers,
          pricing_revenue_model: pricingModel,
          competitors_summary: competitors,
          description,
        }),
      });
      setActiveStartupId(startup.id);

      if (file) {
        setStatusMsg("Extracting & sanitizing uploaded document...");
        const fd = new FormData();
        fd.append("file", file);
        await apiFetch<StartupDocument>(`/api/documents/${startup.id}/upload`, {
          method: "POST",
          body: fd,
        });
      }

      setStatusMsg("Profile ready! Launching Assumption Intelligence...");
      router.push("/modules/assumptions");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create startup");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
              Tell CoFo About Your Startup
            </h1>
            <p className="text-sm text-zinc-600 mt-1">
              Share your idea, pricing, and documents (PDF, PPTX, XLSX, TXT). Everything stays local on your machine.
            </p>
          </div>
          <button
            type="button"
            onClick={fillSampleCampusWash}
            className="shrink-0 px-3.5 py-2 text-xs font-semibold bg-white text-zinc-950 border border-zinc-950 rounded-md hover:bg-zinc-950 hover:text-white transition-colors"
          >
            Load Sample: CampusWash
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="card-bw p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Startup Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. CampusWash"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Business Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-950"
              >
                <option>Idea</option>
                <option>Pre-Seed</option>
                <option>MVP / Pilot</option>
                <option>Seed</option>
                <option>Early Revenue</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Target Customers
              </label>
              <input
                type="text"
                value={targetCustomers}
                onChange={(e) => setTargetCustomers(e.target.value)}
                placeholder="e.g. College hostel students"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bengaluru, India"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Pricing &amp; Revenue Model
            </label>
            <input
              type="text"
              value={pricingModel}
              onChange={(e) => setPricingModel(e.target.value)}
              placeholder="e.g. ₹199/month subscription"
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Known Competitors / Workarounds
            </label>
            <input
              type="text"
              value={competitors}
              onChange={(e) => setCompetitors(e.target.value)}
              placeholder="e.g. Local Dhobi, UClean"
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Business Description &amp; Claims to Stress-Test *
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, solution, unit economics, and any early survey notes..."
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Supporting Document (PDF, PPTX, XLSX, TXT, MD)
            </label>
            <input
              type="file"
              accept=".pdf,.pptx,.xlsx,.txt,.md,.csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-zinc-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border file:border-zinc-300 file:text-xs file:font-semibold file:bg-zinc-50 file:text-zinc-950 hover:file:bg-zinc-100"
            />
          </div>

          {statusMsg && (
            <div className="text-sm text-zinc-950 bg-zinc-50 border border-zinc-300 rounded-md p-3">
              {statusMsg}
            </div>
          )}
          {error && (
            <div className="text-sm text-zinc-950 bg-zinc-100 border border-zinc-950 rounded-md p-3 font-medium">
              {error}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              {submitting ? "Saving..." : "Save Startup & Audit Assumptions →"}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
