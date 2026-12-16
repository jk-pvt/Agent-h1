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
    setStatusMsg("Creating startup profile...");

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
        setStatusMsg("Uploading & extracting document...");
        const fd = new FormData();
        fd.append("file", file);
        await apiFetch<StartupDocument>(`/api/documents/${startup.id}/upload`, {
          method: "POST",
          body: fd,
        });
      }

      setStatusMsg("Startup created! Redirecting to Assumption Intelligence...");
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Startup Onboarding &amp; Document Upload
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Provide your business context and upload pitch decks or notes
              (PDF, PPTX, XLSX, TXT).
            </p>
          </div>
          <button
            type="button"
            onClick={fillSampleCampusWash}
            className="px-3 py-1.5 text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 rounded-md hover:bg-violet-100"
          >
            Load Sample: CampusWash
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Startup Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. CampusWash"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Business Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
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
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Target Customers
              </label>
              <input
                type="text"
                value={targetCustomers}
                onChange={(e) => setTargetCustomers(e.target.value)}
                placeholder="e.g. College hostel students"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bengaluru, India"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Pricing &amp; Revenue Model
            </label>
            <input
              type="text"
              value={pricingModel}
              onChange={(e) => setPricingModel(e.target.value)}
              placeholder="e.g. ₹199/month subscription"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Known Competitors / Alternatives
            </label>
            <input
              type="text"
              value={competitors}
              onChange={(e) => setCompetitors(e.target.value)}
              placeholder="e.g. Local Dhobi, UClean"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Business Description &amp; Key Claims *
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, solution, unit economics, and key claims..."
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Supporting Document (PDF, PPTX, XLSX, TXT, MD)
            </label>
            <input
              type="file"
              accept=".pdf,.pptx,.xlsx,.txt,.md,.csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
            />
          </div>

          {statusMsg && (
            <div className="text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-md p-3">
              {statusMsg}
            </div>
          )}
          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
              {error}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Create Startup & Continue"}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
