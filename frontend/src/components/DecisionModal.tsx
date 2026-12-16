"use client";

import React, { useState } from "react";
import { apiFetch } from "@/lib/api";

interface DecisionModalProps {
  startupId: number;
  entityType:
    | "assumption"
    | "risk"
    | "experiment"
    | "scenario"
    | "market_finding"
    | "investor_feedback"
    | "commitment";
  entityId: number;
  title: string;
  initialDescription: string;
  initialSuccessCriteria?: string;
  onClose: () => void;
  onSaved: () => void;
}

const DECISIONS = [
  "Approve",
  "Reject",
  "Challenge",
  "Edit",
  "Request Additional Evidence",
] as const;

export default function DecisionModal({
  startupId,
  entityType,
  entityId,
  title,
  initialDescription,
  initialSuccessCriteria,
  onClose,
  onSaved,
}: DecisionModalProps) {
  const [decision, setDecision] = useState<(typeof DECISIONS)[number]>("Approve");
  const [comments, setComments] = useState("");
  const [modifiedDesc, setModifiedDesc] = useState(initialDescription);
  const [modifiedCriteria, setModifiedCriteria] = useState(
    initialSuccessCriteria || ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiFetch(`/api/decisions/${startupId}`, {
        method: "POST",
        body: JSON.stringify({
          entity_type: entityType,
          entity_id: entityId,
          founder_decision: decision,
          founder_comments: comments,
          modified_description:
            decision === "Edit" || modifiedDesc !== initialDescription
              ? modifiedDesc
              : null,
          modified_success_criteria:
            entityType === "experiment" && modifiedCriteria
              ? modifiedCriteria
              : null,
        }),
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save decision");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-violet-700">
              Human Judgment Gate
            </span>
            <h3 className="text-lg font-semibold text-slate-900 mt-0.5">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-sm"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Founder Decision
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DECISIONS.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setDecision(d)}
                  className={`px-3 py-2 text-xs font-semibold rounded-md border text-center transition-colors ${
                    decision === d
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Edit Statement (optional)
            </label>
            <textarea
              rows={3}
              value={modifiedDesc}
              onChange={(e) => setModifiedDesc(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {entityType === "experiment" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Founder-Selected Success Criteria
              </label>
              <input
                type="text"
                value={modifiedCriteria}
                onChange={(e) => setModifiedCriteria(e.target.value)}
                placeholder="e.g., >= 60% of 20 students willing to pre-pay ₹199/mo"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Founder Rationale / Comments
            </label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Explain why you approve, challenge, or need more evidence..."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Recording..." : "Record Decision"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
