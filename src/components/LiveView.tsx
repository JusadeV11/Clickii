import { Check, Circle, Layers, Pause, Play, Square } from 'lucide-react';
import type { PhoneScreenId, TaskPlan, TaskStatus } from '../types/click';
import { PhoneSimulator } from './PhoneSimulator';
import { CompletionCard } from './Overlays';

interface LiveViewProps {
  plan: TaskPlan | null;
  status: TaskStatus;
  stepIndex: number;
  screenOverride: PhoneScreenId | null;
  durationSec: number;
  showFloatingOverlay: boolean;
  highContrastReticle: boolean;
  largeTargets: boolean;
  alreadySavedPlaybook: boolean;
  undone: boolean;
  onToggleFloatingOverlay: () => void;
  onPauseToggle: () => void;
  onStop: () => void;
  onResumeManual: () => void;
  onSavePlaybook: () => void;
  onUndo: () => void;
  onDone: () => void;
  onStartSample: () => void;
}

export function LiveView({
  plan,
  status,
  stepIndex,
  screenOverride,
  durationSec,
  showFloatingOverlay,
  highContrastReticle,
  largeTargets,
  alreadySavedPlaybook,
  undone,
  onToggleFloatingOverlay,
  onPauseToggle,
  onStop,
  onResumeManual,
  onSavePlaybook,
  onUndo,
  onDone,
  onStartSample,
}: LiveViewProps) {
  const btnHeight = largeTargets ? 'min-h-[56px]' : 'min-h-[48px]';
  const activeStep = plan ? plan.steps[Math.min(stepIndex, plan.steps.length - 1)] : null;
  const activeScreen: PhoneScreenId =
    screenOverride ?? activeStep?.screen ?? 'home';

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(320px,360px)_1fr] lg:items-start lg:gap-8 lg:py-8">
      {/* Left / Center: Simulated Phone Viewport */}
      <div className="flex flex-col items-center">
        <div className="mb-3 flex w-full max-w-[332px] items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium text-[#5F5046] tabular-nums dark:text-[#B8A89B]">
            {plan
              ? `Step ${Math.min(stepIndex + 1, plan.steps.length)} / ${plan.steps.length}`
              : 'Idle screen'}
          </span>
          <button
            type="button"
            onClick={onToggleFloatingOverlay}
            className={`flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
              showFloatingOverlay
                ? 'border-[#896B4F] bg-[#FAF7F4] text-[#211917] dark:border-[#B39374] dark:bg-[#2C2320] dark:text-[#ECE5DF]'
                : 'border-[#D3C7BC] bg-[#FAF7F4] text-[#5F5046] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#B8A89B]'
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-[#896B4F] dark:text-[#B39374]" />
            <span>Overlay bar {showFloatingOverlay ? 'on' : 'off'}</span>
          </button>
        </div>

        <PhoneSimulator
          screen={activeScreen}
          activeStep={activeStep}
          stepIndex={stepIndex}
          totalSteps={plan?.steps.length ?? 0}
          status={status}
          highContrastReticle={highContrastReticle}
          showFloatingOverlay={showFloatingOverlay}
          goal={plan?.goal ?? ''}
          onPauseToggle={onPauseToggle}
          onStop={onStop}
          onResumeManual={onResumeManual}
        />
      </div>

      {/* Right: Plain-English Narration, Step Timeline & Controls */}
      <div className="flex flex-col gap-5">
        {!plan ? (
          <div className="rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-6 dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <h1 className="font-display text-xl font-bold text-[#211917] dark:text-[#ECE5DF]">
              No active task
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5046] dark:text-[#B8A89B]">
              Type a goal on the Command screen—or launch the sample Instagram walkthrough below to
              watch Click tap through Settings step by step.
            </p>
            <button
              type="button"
              onClick={onStartSample}
              className={`mt-5 rounded-xl bg-[#702930] px-5 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55] ${btnHeight}`}
            >
              Run sample task
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-[#D3C7BC] pb-4 dark:border-[#3B2F2B]">
              <p className="text-xs font-medium text-[#5F5046] dark:text-[#B8A89B]">
                {status === 'running'
                  ? 'Running task'
                  : status === 'paused'
                    ? 'Paused by you'
                    : status === 'awaiting_confirmation'
                      ? 'Waiting for your confirmation'
                      : status === 'needs_help'
                        ? 'Paused — needs your help'
                        : status === 'completed'
                          ? 'Completed'
                          : 'Stopped'}
                {' · '}
                {plan.appName}
              </p>
              <h1 className="mt-1 font-display text-xl font-bold text-[#211917] dark:text-[#ECE5DF]">
                &ldquo;{plan.goal}&rdquo;
              </h1>
            </div>

            {/* Current narration when active */}
            {status !== 'completed' && activeStep && (
              <div className="rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]">
                <p className="text-xs font-semibold text-[#896B4F] dark:text-[#B39374]">
                  Current Step
                </p>
                <p className="mt-1 text-base font-semibold text-[#211917] dark:text-[#ECE5DF]">
                  {activeStep.title}
                </p>
                <p className="mt-1 text-sm text-[#5F5046] dark:text-[#B8A89B]">
                  {activeStep.narration}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E2D9D1] pt-3 text-xs text-[#5F5046] dark:border-[#3B2F2B] dark:text-[#B8A89B]">
                  <span>{activeStep.reasoning}</span>
                  <span className="font-mono tabular-nums">{activeStep.coordsLabel}</span>
                </div>
              </div>
            )}

            {/* Completion Summary */}
            {status === 'completed' && (
              <CompletionCard
                plan={plan}
                durationSec={durationSec}
                alreadySaved={alreadySavedPlaybook}
                undone={undone}
                onSavePlaybook={onSavePlaybook}
                onUndo={onUndo}
                onDone={onDone}
                btnHeight={btnHeight}
              />
            )}

            {/* Stopped notice */}
            {status === 'stopped' && (
              <div className="rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-5 dark:border-[#3B2F2B] dark:bg-[#221B19]">
                <p className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                  Task stopped safely
                </p>
                <p className="mt-1 text-sm text-[#5F5046] dark:text-[#B8A89B]">
                  Click released screen control immediately. Partial actions remain in Activity.
                </p>
                <button
                  type="button"
                  onClick={onDone}
                  className={`mt-4 w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55] ${btnHeight}`}
                >
                  Back to Command
                </button>
              </div>
            )}

            {/* Step Timeline */}
            <div>
              <h2 className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]">
                Execution Steps
              </h2>
              <ol className="mt-2 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
                {plan.steps.map((step, idx) => {
                  const isDone =
                    status === 'completed' || idx < stepIndex;
                  const isCurrent =
                    status !== 'completed' && idx === stepIndex;
                  return (
                    <li
                      key={step.id}
                      className={`flex items-start gap-3 px-4 py-3 ${
                        isCurrent ? 'bg-[#ECE5DF]/70 dark:bg-[#2C2320]' : ''
                      }`}
                    >
                      <span className="mt-0.5 shrink-0" aria-hidden="true">
                        {isDone ? (
                          <Check className="h-4 w-4 text-[#896B4F] dark:text-[#B39374]" />
                        ) : isCurrent ? (
                          <span className="block h-3.5 w-3.5 rounded-full border-2 border-[#702930] bg-[#702930]/20 dark:border-[#C26069]" />
                        ) : (
                          <Circle className="h-4 w-4 text-[#C5B7AB] dark:text-[#4D3F3A]" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm ${
                            isCurrent
                              ? 'font-semibold text-[#211917] dark:text-[#ECE5DF]'
                              : isDone
                                ? 'text-[#5F5046] dark:text-[#B8A89B]'
                                : 'text-[#896B4F]/65 dark:text-[#7A685B]'
                          }`}
                        >
                          <span className="mr-1.5 font-mono text-xs tabular-nums">
                            {idx + 1}.
                          </span>
                          {step.title}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Primary thumb controls when active */}
            {(status === 'running' ||
              status === 'paused' ||
              status === 'awaiting_confirmation' ||
              status === 'needs_help') && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={onPauseToggle}
                  className={`flex items-center justify-center gap-2 rounded-xl border border-[#896B4F]/45 bg-[#FAF7F4] px-4 text-sm font-semibold text-[#211917] transition-colors hover:bg-[#ECE5DF] dark:border-[#B39374]/45 dark:bg-[#221B19] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320] ${btnHeight}`}
                >
                  {status === 'paused' ? (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onStop}
                  className={`flex items-center justify-center gap-2 rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] transition-colors hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55] ${btnHeight}`}
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
