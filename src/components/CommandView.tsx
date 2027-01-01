import { useRef, useState } from 'react';
import { ArrowUp, ChevronRight, Mic, MicOff } from 'lucide-react';
import type { QuickRoutine, RunRecord } from '../types/click';
import { QUICK_ROUTINES, formatDuration } from '../lib/planner';

interface CommandViewProps {
  goalInput: string;
  onChangeGoal: (value: string) => void;
  onSubmitGoal: (goal: string, opts?: { simulatePopup?: boolean }) => void;
  recentRuns: RunRecord[];
  onViewAllHistory: () => void;
  onInspectRun: (run: RunRecord) => void;
  demoMode: boolean;
  activeGatesCount: number;
  largeTargets: boolean;
}

const VOICE_SAMPLES = [
  'Turn off background data for Instagram',
  'Log $18.50 lunch expense',
  'Text Alex "Running 10m late, see you soon!"',
];

export function CommandView({
  goalInput,
  onChangeGoal,
  onSubmitGoal,
  recentRuns,
  onViewAllHistory,
  onInspectRun,
  demoMode,
  activeGatesCount,
  largeTargets,
}: CommandViewProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const btnHeight = largeTargets ? 'min-h-[56px]' : 'min-h-[48px]';
  const rowPad = largeTargets ? 'py-4' : 'py-3.5';

  const handleRun = () => {
    const trimmed = goalInput.trim();
    if (!trimmed) {
      setValidationError('Type or speak a goal first.');
      textareaRef.current?.focus();
      return;
    }
    setValidationError(null);
    onSubmitGoal(trimmed);
  };

  const handleVoiceToggle = () => {
    if (listening) {
      setListening(false);
      return;
    }
    setListening(true);
    setValidationError(null);
    const sample = VOICE_SAMPLES[Math.floor(Math.random() * VOICE_SAMPLES.length)];
    window.setTimeout(() => {
      onChangeGoal(sample);
      setListening(false);
      textareaRef.current?.focus();
    }, 900);
  };

  const handleRoutineClick = (routine: QuickRoutine) => {
    setValidationError(null);
    onChangeGoal(routine.goal);
    onSubmitGoal(routine.goal, { simulatePopup: routine.simulatePopup });
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-7 px-4 py-6 sm:px-6 lg:py-8">
      {/* Primary headline + composer */}
      <section aria-labelledby="command-heading">
        <h1
          id="command-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#211917] dark:text-[#ECE5DF] sm:text-3xl"
        >
          What should I do on your phone?
        </h1>
        <p className="mt-1.5 text-sm text-[#5F5046] dark:text-[#B8A89B]">
          {demoMode
            ? 'Demo mode active · Simulated screen control runs locally with no key required.'
            : 'Ready with your local API key · Every sensitive step asks before acting.'}
        </p>

        <div
          className={`mt-4 rounded-2xl border bg-[#FAF7F4] p-3.5 shadow-sm transition-colors dark:bg-[#221B19] ${
            validationError
              ? 'border-[#702930] dark:border-[#C26069]'
              : 'border-[#D3C7BC] focus-within:border-[#896B4F] dark:border-[#3B2F2B] dark:focus-within:border-[#B39374]'
          }`}
        >
          <label htmlFor="goal-composer" className="sr-only">
            Plain-English phone task
          </label>
          <textarea
            ref={textareaRef}
            id="goal-composer"
            rows={2}
            value={goalInput}
            onChange={(e) => {
              onChangeGoal(e.target.value);
              if (validationError) setValidationError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleRun();
              }
            }}
            placeholder='Example: "Turn off background data for Instagram"'
            className="w-full resize-none bg-transparent text-base leading-relaxed text-[#211917] outline-none placeholder:text-[#896B4F]/65 dark:text-[#ECE5DF] dark:placeholder:text-[#B8A89B]/60"
          />

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`flex items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors ${
                largeTargets ? 'min-h-[48px]' : 'min-h-[44px]'
              } ${
                listening
                  ? 'border-[#896B4F] bg-[#ECE5DF] text-[#211917] dark:border-[#B39374] dark:bg-[#2C2320] dark:text-[#ECE5DF]'
                  : 'border-[#D3C7BC] text-[#5F5046] hover:bg-[#ECE5DF]/70 hover:text-[#211917] dark:border-[#3B2F2B] dark:text-[#B8A89B] dark:hover:bg-[#2C2320]'
              }`}
              aria-label={listening ? 'Stop voice dictation' : 'Use voice input'}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{listening ? 'Listening…' : 'Voice'}</span>
            </button>

            <button
              type="button"
              onClick={handleRun}
              className={`flex items-center gap-2 rounded-xl bg-[#702930] px-5 text-sm font-semibold text-[#FAF7F4] transition-colors hover:bg-[#581F25] active:scale-[0.98] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55] ${btnHeight}`}
            >
              <span>Run Task</span>
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {validationError ? (
          <p className="mt-2 text-xs font-medium text-[#702930] dark:text-[#E28A92]" role="alert">
            {validationError}
          </p>
        ) : (
          <p className="mt-2 text-xs text-[#5F5046] dark:text-[#B8A89B]">
            {activeGatesCount} safety gates active · Press Esc or double-press V to stop
          </p>
        )}
      </section>

      {/* Quick Routines */}
      <section aria-labelledby="quick-routines-heading">
        <h2
          id="quick-routines-heading"
          className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]"
        >
          Quick Routines
        </h2>
        <div className="mt-2.5 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
          {QUICK_ROUTINES.map((routine) => (
            <button
              key={routine.id}
              type="button"
              onClick={() => handleRoutineClick(routine)}
              className={`flex w-full items-center justify-between gap-3 px-4 text-left transition-colors hover:bg-[#ECE5DF]/55 first:rounded-t-2xl last:rounded-b-2xl dark:hover:bg-[#2C2320] ${rowPad}`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                  {routine.goal}
                </p>
                <p className="mt-0.5 text-xs text-[#5F5046] dark:text-[#B8A89B]">
                  {routine.meta}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#896B4F] dark:text-[#B39374]" />
            </button>
          ))}
        </div>
      </section>

      {/* Recent Runs */}
      <section aria-labelledby="recent-runs-heading">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="recent-runs-heading"
            className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]"
          >
            Recent Runs
          </h2>
          <button
            type="button"
            onClick={onViewAllHistory}
            className="min-h-[36px] text-xs font-semibold text-[#702930] hover:underline dark:text-[#D98C93]"
          >
            View all
          </button>
        </div>

        {recentRuns.length === 0 ? (
          <p className="mt-2 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] px-4 py-5 text-sm text-[#5F5046] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#B8A89B]">
            No tasks run yet. Pick a routine above to watch Click navigate.
          </p>
        ) : (
          <div className="mt-2 divide-y divide-[#D3C7BC] border-y border-[#D3C7BC] dark:divide-[#3B2F2B] dark:border-[#3B2F2B]">
            {recentRuns.slice(0, 3).map((run) => (
              <button
                key={run.id}
                type="button"
                onClick={() => onInspectRun(run)}
                className={`flex w-full items-center justify-between gap-3 px-1 text-left transition-colors hover:bg-[#E2D9D1]/45 dark:hover:bg-[#221B19]/70 ${rowPad}`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#211917] dark:text-[#ECE5DF]">
                    {run.goal}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[#5F5046] tabular-nums dark:text-[#B8A89B]">
                    {run.appName} · {run.stepCount} steps · {formatDuration(run.durationSec)} ·{' '}
                    {run.dateLabel}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold ${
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
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
