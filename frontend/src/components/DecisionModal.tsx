"use client";

import React, { useEffect, useId, useRef, useState } from "react";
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

const CRITICAL_PROMPTS = [
  "Did I verify the underlying claim with real customer conversations?",
  "If this assumption is wrong, what breaks first in the business?",
];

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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const [decision, setDecision] = useState<(typeof DECISIONS)[number]>("Approve");
  const [comments, setComments] = useState("");
  const [modifiedDesc, setModifiedDesc] = useState(initialDescription);
  const [modifiedCriteria, setModifiedCriteria] = useState(
    initialSuccessCriteria || ""
  );
  const [reviewMinutes, setReviewMinutes] = useState(3);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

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
          human_review_minutes: reviewMinutes,
        }),
      });
      dialogRef.current?.close();
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save decision");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId}>
      <div className="p-6 bg-white text-zinc-950">
        <div className="flex items-start justify-between mb-4 pb-3 border-b border-zinc-200">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-950" />
              Human Judgment Checkpoint
            </span>
            <h1 id={titleId} className="text-lg font-bold text-zinc-950 mt-1">
              {title}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-950 border border-zinc-200 px-2.5 py-1 rounded-md"
          >
            Esc
          </button>
        </div>

        {/* Critical Thinking Prompts */}
        <div className="mb-4 bg-zinc-50 border border-zinc-200 rounded-lg p-3 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Critical Thinking Check
          </div>
          {CRITICAL_PROMPTS.map((q) => (
            <div key={q} className="text-xs text-zinc-700">
              • {q}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
              Your Decision
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DECISIONS.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setDecision(d)}
                  className={`px-3 py-2 text-xs font-semibold rounded-md border transition-colors ${
                    decision === d
                      ? "bg-zinc-950 text-white border-zinc-950"
                      : "bg-white text-zinc-800 border-zinc-300 hover:border-zinc-950"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Refine Statement (Optional)
            </label>
            <textarea
              rows={3}
              value={modifiedDesc}
              onChange={(e) => setModifiedDesc(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-950"
            />
          </div>

          {entityType === "experiment" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Founder-Defined Success Criteria
              </label>
              <input
                type="text"
                value={modifiedCriteria}
                onChange={(e) => setModifiedCriteria(e.target.value)}
                placeholder="e.g., >= 60% of 20 students willing to pre-pay ₹199/mo"
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-950"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Your Rationale / Notes
              </label>
              <textarea
                rows={2}
                autoFocus
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Why are you approving, challenging, or rejecting this?"
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-950"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Review Time (min)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={reviewMinutes}
                onChange={(e) => setReviewMinutes(Number(e.target.value))}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-950"
              />
            </div>
          </div>

          {error && (
            <div className="text-xs text-zinc-950 bg-zinc-100 border border-zinc-950 rounded-md p-2.5 font-medium">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="px-4 py-2 text-sm font-medium text-zinc-700 border border-zinc-300 rounded-md hover:border-zinc-950"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-zinc-950 rounded-md hover:bg-zinc-800 disabled:opacity-50"
            >
              {saving ? "Recording..." : "Confirm Decision"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
