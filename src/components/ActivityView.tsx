import { useState } from 'react';
import { ChevronRight, Play, Plus, Search, X } from 'lucide-react';
import type { Playbook, RunOutcome, RunRecord } from '../types/click';
import { filterHistory, formatDuration, interpolatePlaybook } from '../lib/planner';

interface ActivityViewProps {
  history: RunRecord[];
  playbooks: Playbook[];
  largeTargets: boolean;
  onInspectRun: (run: RunRecord) => void;
  onRunPlaybookGoal: (goal: string, playbookId: string) => void;
  onAddPlaybook: (pb: Omit<Playbook, 'id' | 'usedCount'>) => void;
}

export function ActivityView({
  history,
  playbooks,
  largeTargets,
  onInspectRun,
  onRunPlaybookGoal,
  onAddPlaybook,
}: ActivityViewProps) {
  const [segment, setSegment] = useState<'history' | 'playbooks'>('history');
  const [filter, setFilter] = useState<'all' | RunOutcome>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePlaybook, setActivePlaybook] = useState<Playbook | null>(null);
  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [showNewForm, setShowNewForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newTemplate, setNewTemplate] = useState('');
  const [newApp, setNewApp] = useState('Settings');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = filterHistory(history, filter, searchQuery);
  const rowPad = largeTargets ? 'py-4' : 'py-3.5';

  const openRunner = (pb: Playbook) => {
    const initial: Record<string, string> = {};
    pb.variables.forEach((v) => {
      initial[v.key] = v.defaultValue;
    });
    setVarValues(initial);
    setActivePlaybook(pb);
  };

  const handleCreatePlaybook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTemplate.trim()) {
      setFormError('Enter both a title and a plain-English goal template.');
      return;
    }
    const matches = [...newTemplate.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    const uniqueVars = [...new Set(matches)].map((key) => ({
      key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      defaultValue: '',
    }));
    onAddPlaybook({
      title: newTitle.trim(),
      template: newTemplate.trim(),
      appName: newApp,
      description: 'Custom saved routine.',
      variables: uniqueVars,
    });
    setNewTitle('');
    setNewTemplate('');
    setFormError(null);
    setShowNewForm(false);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#211917] dark:text-[#ECE5DF]">
          Activity
        </h1>
        {segment === 'playbooks' && (
          <button
            type="button"
            onClick={() => setShowNewForm((s) => !s)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#702930] px-3.5 text-xs font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48]"
          >
            <Plus className="h-4 w-4" />
            <span>New</span>
          </button>
        )}
      </div>

      {/* Segmented switch */}
      <div
        className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-[#E2D9D1] p-1 dark:bg-[#2C2320]"
        role="tablist"
        aria-label="Activity sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'history'}
          onClick={() => setSegment('history')}
          className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
            segment === 'history'
              ? 'bg-[#FAF7F4] text-[#211917] shadow-sm dark:bg-[#221B19] dark:text-[#ECE5DF]'
              : 'text-[#5F5046] hover:text-[#211917] dark:text-[#B8A89B] dark:hover:text-[#ECE5DF]'
          }`}
        >
          History ({history.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'playbooks'}
          onClick={() => setSegment('playbooks')}
          className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
            segment === 'playbooks'
              ? 'bg-[#FAF7F4] text-[#211917] shadow-sm dark:bg-[#221B19] dark:text-[#ECE5DF]'
              : 'text-[#5F5046] hover:text-[#211917] dark:text-[#B8A89B] dark:hover:text-[#ECE5DF]'
          }`}
        >
          Playbooks ({playbooks.length})
        </button>
      </div>

      {segment === 'history' ? (
        <div className="mt-5">
          {/* Search & filter row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-3 focus-within:border-[#896B4F] dark:border-[#3B2F2B] dark:bg-[#221B19]">
              <Search className="h-4 w-4 shrink-0 text-[#896B4F] dark:text-[#B39374]" />
              <label htmlFor="history-search" className="sr-only">
                Search activity history
              </label>
              <input
                id="history-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search runs or apps"
                className="min-h-[42px] w-full bg-transparent text-sm text-[#211917] outline-none placeholder:text-[#896B4F]/65 dark:text-[#ECE5DF]"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-[#E2D9D1] p-1 dark:bg-[#2C2320]">
              {(['all', 'completed', 'stopped', 'denied'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`min-h-[36px] whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold capitalize transition-colors ${
                    filter === f
                      ? 'bg-[#FAF7F4] text-[#211917] shadow-sm dark:bg-[#221B19] dark:text-[#ECE5DF]'
                      : 'text-[#5F5046] hover:text-[#211917] dark:text-[#B8A89B]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* History list */}
          {filtered.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] px-5 py-8 text-center text-sm text-[#5F5046] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#B8A89B]">
              No matching runs found. Try clearing your filter or running a task.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
              {filtered.map((run) => (
                <button
                  key={run.id}
                  type="button"
                  onClick={() => onInspectRun(run)}
                  className={`flex w-full items-center justify-between gap-3 px-4 text-left transition-colors hover:bg-[#ECE5DF]/55 first:rounded-t-2xl last:rounded-b-2xl dark:hover:bg-[#2C2320] ${rowPad}`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                      {run.goal}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#5F5046] tabular-nums dark:text-[#B8A89B]">
                      {run.appName} · {run.stepCount} steps · {formatDuration(run.durationSec)} ·{' '}
                      {run.dateLabel}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        run.outcome === 'completed'
                          ? 'text-[#6F553D] dark:text-[#B39374]'
                          : run.outcome === 'denied'
                            ? 'text-[#702930] dark:text-[#E28A92]'
                            : 'text-[#5F5046] dark:text-[#B8A89B]'
                      }`}
                    >
                      {run.outcome === 'completed'
                        ? 'Done'
                        : run.outcome === 'denied'
                          ? 'Denied'
                          : 'Stopped'}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#896B4F] dark:text-[#B39374]" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {showNewForm && (
            <form
              onSubmit={handleCreatePlaybook}
              className="space-y-3 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                  Create Playbook
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5F5046] hover:bg-[#ECE5DF] dark:hover:bg-[#2C2320]"
                  aria-label="Close new playbook form"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Playbook name (e.g. Log coffee expense)"
                className="min-h-[44px] w-full rounded-xl border border-[#D3C7BC] bg-transparent px-3 text-sm outline-none focus:border-[#702930] dark:border-[#3B2F2B]"
              />
              <input
                type="text"
                value={newTemplate}
                onChange={(e) => setNewTemplate(e.target.value)}
                placeholder='Goal template (use {var}, e.g. Log {amount} expense)'
                className="min-h-[44px] w-full rounded-xl border border-[#D3C7BC] bg-transparent px-3 text-sm outline-none focus:border-[#702930] dark:border-[#3B2F2B]"
              />
              <div className="flex items-center gap-3">
                <select
                  value={newApp}
                  onChange={(e) => setNewApp(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-3 text-sm dark:border-[#3B2F2B] dark:bg-[#1B1513]"
                  aria-label="Target app"
                >
                  <option value="Settings">Settings</option>
                  <option value="Expenses">Expenses</option>
                  <option value="Messages">Messages</option>
                  <option value="Mail">Mail</option>
                </select>
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48]"
                >
                  Save Playbook
                </button>
              </div>
              {formError && (
                <p className="text-xs font-medium text-[#702930] dark:text-[#E28A92]">
                  {formError}
                </p>
              )}
            </form>
          )}

          <div className="divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
            {playbooks.map((pb) => (
              <div
                key={pb.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                    {pb.title}
                  </p>
                  <p className="mt-0.5 text-sm text-[#5F5046] dark:text-[#B8A89B]">
                    &ldquo;{pb.template}&rdquo;
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#896B4F] tabular-nums dark:text-[#B39374]">
                    {pb.appName} · Used {pb.usedCount} times
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pb.variables.length > 0
                      ? openRunner(pb)
                      : onRunPlaybookGoal(pb.template, pb.id)
                  }
                  className="flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#896B4F]/45 bg-[#FAF7F4] px-4 text-sm font-semibold text-[#211917] hover:bg-[#ECE5DF] dark:border-[#B39374]/40 dark:bg-[#1B1513] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
                >
                  <Play className="h-3.5 w-3.5 text-[#702930] dark:text-[#E28A92]" />
                  <span>Run</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Playbook variable modal */}
      {activePlaybook && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#211917]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pb-runner-title"
        >
          <div className="animate-sheet-in w-full max-w-md rounded-t-3xl border border-[#D3C7BC] bg-[#FAF7F4] px-5 pb-6 pt-4 shadow-2xl dark:border-[#3B2F2B] dark:bg-[#221B19] sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="pb-runner-title"
                  className="font-display text-lg font-bold text-[#211917] dark:text-[#ECE5DF]"
                >
                  {activePlaybook.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#5F5046] dark:text-[#B8A89B]">
                  Fill details and Click will run the steps.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePlaybook(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5F5046] hover:bg-[#ECE5DF] dark:hover:bg-[#2C2320]"
                aria-label="Close playbook runner"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {activePlaybook.variables.map((v) => (
                <div key={v.key}>
                  <label
                    htmlFor={`pb-var-${v.key}`}
                    className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]"
                  >
                    {v.label}
                  </label>
                  <input
                    id={`pb-var-${v.key}`}
                    type="text"
                    value={varValues[v.key] ?? ''}
                    onChange={(e) =>
                      setVarValues((prev) => ({ ...prev, [v.key]: e.target.value }))
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D3C7BC] bg-transparent px-3 text-sm outline-none focus:border-[#702930] dark:border-[#3B2F2B]"
                  />
                </div>
              ))}
            </div>

            <p className="mt-4 rounded-xl bg-[#ECE5DF]/70 px-3 py-2.5 text-xs text-[#5F5046] dark:bg-[#1B1513] dark:text-[#B8A89B]">
              Goal: &ldquo;{interpolatePlaybook(activePlaybook.template, varValues)}&rdquo;
            </p>

            <button
              type="button"
              onClick={() => {
                const resolved = interpolatePlaybook(activePlaybook.template, varValues);
                const id = activePlaybook.id;
                setActivePlaybook(null);
                onRunPlaybookGoal(resolved, id);
              }}
              className="mt-4 min-h-[48px] w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48]"
            >
              Run Playbook
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
