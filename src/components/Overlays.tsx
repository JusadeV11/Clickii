import {
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ExecutionStep,
  RunRecord,
  SensitivityCategory,
  TaskPlan,
} from '../types/click';
import { formatDuration } from '../lib/planner';

/* 1. Confirmation Gate Bottom Sheet */
export function ConfirmationGateSheet({
  step,
  alwaysAsk,
  onToggleAlwaysAsk,
  onApprove,
  onEditGoal,
  onCancel,
  btnHeight,
}: {
  step: ExecutionStep;
  alwaysAsk: boolean;
  onToggleAlwaysAsk: (category: SensitivityCategory, next: boolean) => void;
  onApprove: () => void;
  onEditGoal: () => void;
  onCancel: () => void;
  btnHeight: string;
}) {
  const s = step.sensitive;
  if (!s) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#211917]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-gate-title"
    >
      <div className="animate-sheet-in w-full max-w-md rounded-t-3xl border border-[#D3C7BC] bg-[#FAF7F4] px-5 pb-6 pt-3 shadow-2xl dark:border-[#3B2F2B] dark:bg-[#221B19] sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D3C7BC] dark:bg-[#3B2F2B] sm:hidden" />
        <div className="flex items-center gap-2 text-[#702930] dark:text-[#E28A92]">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span className="text-xs font-semibold tracking-tight">
            Confirm before Click proceeds
          </span>
        </div>

        <h3
          id="confirm-gate-title"
          className="mt-2 font-display text-lg font-bold text-[#211917] dark:text-[#ECE5DF]"
        >
          {s.actionTitle}
        </h3>

        <dl className="mt-4 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#ECE5DF]/70 dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#1B1513]">
          {s.summaryFields.map((field) => (
            <div key={field.label} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
              <dt className="shrink-0 text-[#5F5046] dark:text-[#B8A89B]">{field.label}</dt>
              <dd className="text-right font-medium text-[#211917] dark:text-[#ECE5DF]">
                {field.value}
              </dd>
            </div>
          ))}
        </dl>

        <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs text-[#5F5046] dark:text-[#B8A89B]">
          <input
            type="checkbox"
            checked={alwaysAsk}
            onChange={(e) => onToggleAlwaysAsk(s.category, e.target.checked)}
            className="h-4 w-4 rounded border-[#D3C7BC] accent-[#702930]"
          />
          <span>Always ask before sending {s.category} (recommended)</span>
        </label>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onApprove}
            className={`w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] transition-colors hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55] ${btnHeight}`}
          >
            {s.ctaLabel}
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onEditGoal}
              className="min-h-[44px] rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-4 text-sm font-semibold text-[#211917] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
            >
              Edit Goal
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] rounded-xl border border-[#702930]/35 bg-[#FAF7F4] px-4 text-sm font-semibold text-[#702930] hover:bg-[#ECE5DF] dark:border-[#C26069]/40 dark:bg-[#221B19] dark:text-[#E28A92] dark:hover:bg-[#2C2320]"
            >
              Cancel Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. Error / Popup Recovery Bottom Sheet */
export function ErrorRecoverySheet({
  step,
  onDismissAndRetry,
  onManualHandoff,
  onAbort,
  btnHeight,
}: {
  step: ExecutionStep;
  onDismissAndRetry: () => void;
  onManualHandoff: () => void;
  onAbort: () => void;
  btnHeight: string;
}) {
  const b = step.blocker;
  if (!b) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#211917]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recovery-title"
    >
      <div className="animate-sheet-in w-full max-w-md rounded-t-3xl border border-[#D3C7BC] bg-[#FAF7F4] px-5 pb-6 pt-3 shadow-2xl dark:border-[#3B2F2B] dark:bg-[#221B19] sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D3C7BC] dark:bg-[#3B2F2B] sm:hidden" />
        <div className="flex items-center gap-2 text-[#896B4F] dark:text-[#B39374]">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span className="text-xs font-semibold">Needs your help</span>
        </div>

        <h3
          id="recovery-title"
          className="mt-2 font-display text-lg font-bold text-[#211917] dark:text-[#ECE5DF]"
        >
          {b.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#5F5046] dark:text-[#B8A89B]">
          {b.reason}
        </p>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onDismissAndRetry}
            className={`w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55] ${btnHeight}`}
          >
            {b.retryActionLabel}
          </button>
          <button
            type="button"
            onClick={onManualHandoff}
            className="min-h-[44px] w-full rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-4 text-sm font-semibold text-[#211917] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
          >
            I&apos;ll fix it, then resume
          </button>
          <button
            type="button"
            onClick={onAbort}
            className="min-h-[44px] w-full rounded-xl border border-[#702930]/35 bg-[#FAF7F4] px-4 text-sm font-semibold text-[#702930] hover:bg-[#ECE5DF] dark:border-[#C26069]/40 dark:bg-[#221B19] dark:text-[#E28A92] dark:hover:bg-[#2C2320]"
          >
            Stop task
          </button>
        </div>
      </div>
    </div>
  );
}

/* 3. Task Complete Summary Sheet (warm bronze instead of green) */
export function CompletionCard({
  plan,
  durationSec,
  alreadySaved,
  undone,
  onSavePlaybook,
  onUndo,
  onDone,
  btnHeight,
}: {
  plan: TaskPlan;
  durationSec: number;
  alreadySaved: boolean;
  undone: boolean;
  onSavePlaybook: () => void;
  onUndo: () => void;
  onDone: () => void;
  btnHeight: string;
}) {
  return (
    <div className="animate-sheet-in rounded-2xl border border-[#896B4F]/45 bg-[#FAF7F4] p-5 shadow-sm dark:border-[#B39374]/40 dark:bg-[#221B19]">
      <div className="flex items-center gap-2 text-[#896B4F] dark:text-[#B39374]">
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        <span className="text-xs font-semibold">
          {undone ? 'Change undone' : 'Task completed'}
        </span>
      </div>

      <h3 className="mt-2 font-display text-lg font-bold text-[#211917] dark:text-[#ECE5DF]">
        {undone ? `Reversed: ${plan.goal}` : plan.summaryResult}
      </h3>
      <p className="mt-1 font-mono text-xs text-[#5F5046] tabular-nums dark:text-[#B8A89B]">
        {plan.appName} · {plan.steps.length} steps · {formatDuration(durationSec)} · est. $
        {plan.estimatedCostUsd.toFixed(3)}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#D3C7BC] bg-[#ECE5DF]/70 p-3 dark:border-[#3B2F2B] dark:bg-[#1B1513]">
          <p className="text-[11px] font-medium text-[#5F5046] dark:text-[#B8A89B]">
            Before · {plan.beforeSnapshotLabel}
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#211917] tabular-nums dark:text-[#ECE5DF]">
            {undone ? plan.afterSnapshotValue : plan.beforeSnapshotValue}
          </p>
        </div>
        <div className="rounded-xl border border-[#896B4F]/45 bg-[#E6DDD4] p-3 dark:border-[#B39374]/40 dark:bg-[#2C2320]">
          <p className="text-[11px] font-medium text-[#6F553D] dark:text-[#B39374]">
            After · {plan.afterSnapshotLabel}
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#211917] tabular-nums dark:text-[#ECE5DF]">
            {undone ? plan.beforeSnapshotValue : plan.afterSnapshotValue}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <button
          type="button"
          onClick={onSavePlaybook}
          disabled={alreadySaved}
          className={`w-full rounded-xl border border-[#D3C7BC] px-4 text-sm font-semibold transition-colors ${btnHeight} ${
            alreadySaved
              ? 'cursor-default bg-[#ECE5DF]/60 text-[#896B4F] dark:border-[#3B2F2B] dark:bg-[#1B1513] dark:text-[#7A685B]'
              : 'bg-[#FAF7F4] text-[#211917] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]'
          }`}
        >
          {alreadySaved ? 'Saved to Playbooks' : 'Save as Playbook'}
        </button>

        {plan.reversible && !undone && (
          <button
            type="button"
            onClick={onUndo}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-4 text-sm font-semibold text-[#5F5046] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{plan.undoLabel ?? 'Undo Last Change'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDone}
          className={`w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55] ${btnHeight}`}
        >
          Done
        </button>
      </div>
    </div>
  );
}

/* 4. Run Replay & Audit Sheet */
export function RunAuditSheet({
  record,
  onClose,
  onRerun,
  onDelete,
}: {
  record: RunRecord;
  onClose: () => void;
  onRerun: (goal: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#211917]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-title"
    >
      <div className="animate-sheet-in flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl border border-[#D3C7BC] bg-[#FAF7F4] shadow-2xl dark:border-[#3B2F2B] dark:bg-[#221B19] sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#D3C7BC] px-5 py-4 dark:border-[#3B2F2B]">
          <div className="min-w-0">
            <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">
              {record.appName} · {record.dateLabel} ·{' '}
              {record.outcome === 'completed'
                ? 'Done'
                : record.outcome === 'denied'
                  ? 'Denied'
                  : 'Stopped'}
            </p>
            <h3
              id="audit-title"
              className="mt-0.5 truncate font-display text-lg font-bold text-[#211917] dark:text-[#ECE5DF]"
            >
              {record.goal}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#5F5046] hover:bg-[#ECE5DF] dark:hover:bg-[#2C2320]"
            aria-label="Close audit sheet"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          <p className="text-sm text-[#211917] dark:text-[#ECE5DF]">
            {record.summaryResult}
          </p>
          <p className="mt-1 font-mono text-xs text-[#5F5046] tabular-nums dark:text-[#B8A89B]">
            {record.stepCount} steps · {formatDuration(record.durationSec)} · est. $
            {record.estimatedCostUsd.toFixed(3)}
          </p>

          <h4 className="mt-5 text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]">
            Action Log
          </h4>
          <ol className="mt-2 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] dark:divide-[#3B2F2B] dark:border-[#3B2F2B]">
            {record.steps.map((s, idx) => (
              <li key={`${record.id}-${idx}`} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#211917] dark:text-[#ECE5DF]">
                    {idx + 1}. {s.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#896B4F] tabular-nums dark:text-[#B39374]">
                    {s.coordsLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#5F5046] dark:text-[#B8A89B]">
                  {s.narration}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-center gap-2 border-t border-[#D3C7BC] px-5 py-4 dark:border-[#3B2F2B]">
          <button
            type="button"
            onClick={() => {
              onDelete(record.id);
              onClose();
            }}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#702930]/35 px-3 text-sm font-semibold text-[#702930] hover:bg-[#ECE5DF] dark:border-[#C26069]/40 dark:text-[#E28A92] dark:hover:bg-[#2C2320]"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRerun(record.goal);
            }}
            className="min-h-[44px] flex-1 rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55]"
          >
            Run Again
          </button>
        </div>
      </div>
    </div>
  );
}
