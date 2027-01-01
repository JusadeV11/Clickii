/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  History,
  Settings as SettingsIcon,
  Terminal,
} from 'lucide-react';
import type {
  AppSettings,
  PhoneScreenId,
  Playbook,
  RunOutcome,
  RunRecord,
  SensitivityCategory,
  TabId,
  TaskPlan,
  TaskStatus,
} from './types/click';
import {
  QUICK_ROUTINES,
  buildPlanForGoal,
  shouldRequireConfirmation,
} from './lib/planner';
import {
  loadHistory,
  loadOnboardingDone,
  loadPlaybooks,
  loadSettings,
  saveHistory,
  saveOnboardingDone,
  savePlaybooks,
  saveSettings,
} from './lib/storage';
import { LoadingScreen } from './components/LoadingScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { CommandView } from './components/CommandView';
import { LiveView } from './components/LiveView';
import { ActivityView } from './components/ActivityView';
import { SettingsView } from './components/SettingsView';
import {
  ConfirmationGateSheet,
  ErrorRecoverySheet,
  RunAuditSheet,
} from './components/Overlays';

function getInitialShowLoading(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('loading') === '1') return true;
  if (params.get('autostart') === '1') return false;
  return true;
}

export default function App() {
  const [showLoading, setShowLoading] = useState<boolean>(() =>
    getInitialShowLoading()
  );
  const [onboardingDone, setOnboardingDone] = useState<boolean>(() =>
    loadOnboardingDone()
  );
  const [activeTab, setActiveTab] = useState<TabId>('command');
  const [history, setHistory] = useState<RunRecord[]>(() => loadHistory());
  const [playbooks, setPlaybooks] = useState<Playbook[]>(() => loadPlaybooks());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  // Task execution state
  const [goalInput, setGoalInput] = useState('');
  const [activePlan, setActivePlan] = useState<TaskPlan | null>(null);
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('idle');
  const [stepIndex, setStepIndex] = useState(0);
  const [screenOverride, setScreenOverride] = useState<PhoneScreenId | null>(null);
  const [showFloatingOverlay, setShowFloatingOverlay] = useState(true);
  const [runDurationSec, setRunDurationSec] = useState(0);
  const [savedPlaybookForPlanId, setSavedPlaybookForPlanId] = useState<string | null>(null);
  const [undone, setUndone] = useState(false);

  const approvedStepsRef = useRef<Set<string>>(new Set());
  const clearedBlockersRef = useRef<Set<string>>(new Set());
  const runStartTimeRef = useRef<number>(0);
  const loggedPlanIdsRef = useRef<Set<string>>(new Set());
  const lastVPressRef = useRef<number>(0);

  const [inspectedRun, setInspectedRun] = useState<RunRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    savePlaybooks(playbooks);
  }, [playbooks]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  // Apply light / dark theme cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      const mode = settings.accessibility.theme;
      const shouldDark =
        mode === 'dark' ||
        (mode === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', shouldDark);
    };
    applyTheme();
    if (settings.accessibility.theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [settings.accessibility.theme]);

  const speakNarration = useCallback(
    (text: string) => {
      if (!settings.accessibility.readAloud) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = settings.accessibility.slowerPacing ? 0.9 : 1.05;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech API errors
      }
    },
    [settings.accessibility.readAloud, settings.accessibility.slowerPacing]
  );

  const recordRunOutcome = useCallback(
    (plan: TaskPlan, outcome: RunOutcome, stepsExecuted: number) => {
      if (loggedPlanIdsRef.current.has(plan.id)) return;
      loggedPlanIdsRef.current.add(plan.id);
      const elapsed = Math.max(
        0.6,
        (Date.now() - runStartTimeRef.current) / 1000
      );
      setRunDurationSec(elapsed);
      const rec: RunRecord = {
        id: `run-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        goal: plan.goal,
        appName: plan.appName,
        outcome,
        stepCount: Math.max(1, stepsExecuted),
        durationSec: elapsed,
        timestampIso: new Date().toISOString(),
        dateLabel: 'Today',
        summaryResult:
          outcome === 'completed'
            ? plan.summaryResult
            : outcome === 'denied'
              ? 'Stopped at confirmation gate by your choice.'
              : 'Stopped manually before finishing.',
        estimatedCostUsd: plan.estimatedCostUsd,
        steps: plan.steps.slice(0, Math.max(1, stepsExecuted)).map((s) => ({
          title: s.title,
          actionType: s.actionType,
          coordsLabel: s.coordsLabel,
          narration: s.narration,
        })),
      };
      setHistory((prev) => [rec, ...prev]);
    },
    []
  );

  const startTask = useCallback(
    (goal: string, opts?: { simulatePopup?: boolean }) => {
      const plan = buildPlanForGoal(goal, opts);
      approvedStepsRef.current = new Set();
      clearedBlockersRef.current = new Set();
      runStartTimeRef.current = Date.now();
      setActivePlan(plan);
      setStepIndex(0);
      setScreenOverride(null);
      setSavedPlaybookForPlanId(null);
      setUndone(false);
      setRunDurationSec(0);
      setTaskStatus('running');
      setActiveTab('live');
      if (plan.steps[0]) {
        speakNarration(plan.steps[0].narration);
      }
    },
    [speakNarration]
  );

  const stopTask = useCallback(
    (outcome: 'stopped' | 'denied' = 'stopped') => {
      if (!activePlan) return;
      if (
        taskStatus === 'completed' ||
        taskStatus === 'stopped' ||
        taskStatus === 'idle'
      ) {
        return;
      }
      setScreenOverride(null);
      setTaskStatus('stopped');
      recordRunOutcome(activePlan, outcome, stepIndex + 1);
      showToast(outcome === 'denied' ? 'Action canceled.' : 'Task stopped safely.');
    },
    [activePlan, recordRunOutcome, showToast, stepIndex, taskStatus]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!settings.safety.volumeDownAbort) return;
      const isTaskActive =
        taskStatus === 'running' ||
        taskStatus === 'paused' ||
        taskStatus === 'awaiting_confirmation' ||
        taskStatus === 'needs_help';
      if (!isTaskActive) return;
      if (e.key === 'Escape') {
        stopTask('stopped');
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'v') {
        const now = Date.now();
        if (now - lastVPressRef.current < 450) {
          stopTask('stopped');
          lastVPressRef.current = 0;
        } else {
          lastVPressRef.current = now;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settings.safety.volumeDownAbort, stopTask, taskStatus]);

  useEffect(() => {
    if (taskStatus !== 'running' || !activePlan) return;
    const step = activePlan.steps[stepIndex];
    if (!step) {
      setTaskStatus('completed');
      recordRunOutcome(activePlan, 'completed', activePlan.steps.length);
      return;
    }

    if (step.blocker && !clearedBlockersRef.current.has(step.id)) {
      const t = window.setTimeout(() => {
        setScreenOverride(step.blocker!.popupScreen);
        setTaskStatus('needs_help');
        speakNarration(step.blocker!.title);
      }, 850);
      return () => window.clearTimeout(t);
    }

    if (
      shouldRequireConfirmation(step, settings.safety) &&
      !approvedStepsRef.current.has(step.id)
    ) {
      const t = window.setTimeout(() => {
        setTaskStatus('awaiting_confirmation');
        speakNarration(`Waiting for your confirmation to ${step.sensitive?.actionTitle}`);
      }, 750);
      return () => window.clearTimeout(t);
    }

    const delay = settings.accessibility.slowerPacing ? 2400 : 1250;
    const timer = window.setTimeout(() => {
      const nextIdx = stepIndex + 1;
      if (nextIdx >= activePlan.steps.length) {
        setTaskStatus('completed');
        recordRunOutcome(activePlan, 'completed', activePlan.steps.length);
        speakNarration('Task completed.');
      } else {
        setStepIndex(nextIdx);
        speakNarration(activePlan.steps[nextIdx].narration);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    activePlan,
    recordRunOutcome,
    settings.accessibility.slowerPacing,
    settings.safety,
    speakNarration,
    stepIndex,
    taskStatus,
  ]);

  const activeStep = activePlan
    ? activePlan.steps[Math.min(stepIndex, activePlan.steps.length - 1)]
    : null;

  const activeGatesCount = useMemo(
    () =>
      [
        settings.safety.messages,
        settings.safety.payments,
        settings.safety.deletes,
        settings.safety.security,
      ].filter(Boolean).length,
    [settings.safety]
  );

  const btnHeight = settings.accessibility.largeTargets ? 'min-h-[56px]' : 'min-h-[48px]';
  const demoMode = !settings.api.maskedKey;

  const handleFinishLoading = useCallback(() => {
    setShowLoading(false);
  }, []);

  if (showLoading) {
    return <LoadingScreen onFinish={handleFinishLoading} />;
  }

  if (!onboardingDone) {
    return (
      <OnboardingFlow
        permissions={settings.permissions}
        api={settings.api}
        onUpdatePermissions={(permissions) =>
          setSettings((prev) => ({ ...prev, permissions }))
        }
        onUpdateApi={(api) => setSettings((prev) => ({ ...prev, api }))}
        onComplete={() => {
          saveOnboardingDone(true);
          setOnboardingDone(true);
        }}
      />
    );
  }

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'command', label: 'Command', icon: <Terminal className="h-5 w-5" /> },
    { id: 'live', label: 'Live', icon: <Activity className="h-5 w-5" /> },
    { id: 'activity', label: 'Activity', icon: <History className="h-5 w-5" /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon className="h-5 w-5" /> },
  ];

  const handleSaveAsPlaybook = () => {
    if (!activePlan) return;
    const newPb: Playbook = {
      id: `pb-${Date.now()}`,
      title: activePlan.goal.slice(0, 36),
      template: activePlan.goal,
      appName: activePlan.appName,
      description: activePlan.summaryResult,
      usedCount: 1,
      variables: [],
    };
    setPlaybooks((prev) => [newPb, ...prev]);
    setSavedPlaybookForPlanId(activePlan.id);
    showToast('Saved to Playbooks.');
  };

  const handleUndo = () => {
    if (!activePlan) return;
    setUndone(true);
    if (activePlan.appName === 'Settings' && activePlan.goal.toLowerCase().includes('instagram')) {
      setScreenOverride('instagram_data');
    } else if (activePlan.appName === 'Settings' && activePlan.goal.toLowerCase().includes('night')) {
      setScreenOverride('settings_display');
    } else if (activePlan.appName === 'Expenses') {
      setScreenOverride('expenses_home');
    }
    showToast('Last change undone.');
  };

  const handleExportPlaybooks = () => {
    const blob = new Blob([JSON.stringify(playbooks, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'click-playbooks.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Playbooks exported as JSON.');
  };

  return (
    <div
      className="flex min-h-screen flex-col bg-[#ECE5DF] text-[#211917] dark:bg-[#161110] dark:text-[#ECE5DF]"
      data-task-status={taskStatus}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between gap-8 border-b border-[#D3C7BC] bg-[#FAF7F4]/95 px-4 backdrop-blur-md dark:border-[#3B2F2B] dark:bg-[#1B1513]/95 sm:h-14 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('command')}
          className="whitespace-nowrap shrink-0 font-display text-lg font-extrabold tracking-tight text-[#702930] dark:text-[#ECE5DF]"
        >
          Click
        </button>

        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-4 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#702930] text-[#211917] dark:border-[#C26069] dark:text-[#ECE5DF]'
                    : 'border-transparent text-[#5F5046] hover:text-[#211917] dark:text-[#B8A89B] dark:hover:text-[#ECE5DF]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className="min-h-[36px] shrink-0 whitespace-nowrap rounded-lg border border-[#896B4F]/45 bg-[#FAF7F4] px-3 text-xs font-semibold text-[#211917] transition-colors hover:bg-[#ECE5DF] dark:border-[#B39374]/40 dark:bg-[#221B19] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
        >
          {demoMode ? 'API Key' : 'Key Saved'}
        </button>
      </header>

      {/* Main layout: desktop sidebar + active workspace */}
      <div className="flex flex-1 pb-20 md:pb-0">
        {/* Desktop left sidebar */}
        <aside
          className="hidden w-64 shrink-0 flex-col border-r border-[#D3C7BC] bg-[#FAF7F4] px-4 py-6 dark:border-[#3B2F2B] dark:bg-[#1B1513] lg:flex"
          aria-label="Quick routines and privacy summary"
        >
          <p className="px-2 text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]">
            Quick Routines
          </p>
          <div className="mt-2 space-y-1">
            {QUICK_ROUTINES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setGoalInput(r.goal);
                  startTask(r.goal, { simulatePopup: r.simulatePopup });
                }}
                className="w-full rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#211917] transition-colors hover:bg-[#ECE5DF] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
              >
                <span className="line-clamp-2">{r.goal}</span>
              </button>
            ))}
          </div>

          <p className="mt-7 px-2 text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]">
            Saved Playbooks
          </p>
          <div className="mt-2 space-y-1">
            {playbooks.slice(0, 4).map((pb) => (
              <button
                key={pb.id}
                type="button"
                onClick={() => setActiveTab('activity')}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#211917] transition-colors hover:bg-[#ECE5DF] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
              >
                <span className="truncate">{pb.title}</span>
                <span className="ml-2 font-mono text-[11px] text-[#896B4F] tabular-nums dark:text-[#B39374]">
                  {pb.usedCount}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-auto space-y-1 border-t border-[#D3C7BC] px-2 pt-4 text-xs text-[#5F5046] dark:border-[#3B2F2B] dark:text-[#B8A89B]">
            <p className="font-semibold text-[#211917] dark:text-[#ECE5DF]">
              Privacy Summary
            </p>
            <p>{demoMode ? 'Mode: Demo (local)' : 'Key: Stored locally'}</p>
            <p className="font-mono tabular-nums">{activeGatesCount} safety gates active</p>
            <p>
              Captures:{' '}
              {settings.screenshotRetention === 'never'
                ? 'Never saved'
                : settings.screenshotRetention === 'session'
                  ? 'Session only'
                  : 'Keep for audit'}
            </p>
          </div>
        </aside>

        {/* Active View */}
        <main className="min-w-0 flex-1">
          {activeTab === 'command' && (
            <CommandView
              goalInput={goalInput}
              onChangeGoal={setGoalInput}
              onSubmitGoal={startTask}
              recentRuns={history}
              onViewAllHistory={() => setActiveTab('activity')}
              onInspectRun={(run) => setInspectedRun(run)}
              demoMode={demoMode}
              activeGatesCount={activeGatesCount}
              largeTargets={settings.accessibility.largeTargets}
            />
          )}

          {activeTab === 'live' && (
            <LiveView
              plan={activePlan}
              status={taskStatus}
              stepIndex={stepIndex}
              screenOverride={screenOverride}
              durationSec={runDurationSec}
              showFloatingOverlay={showFloatingOverlay}
              highContrastReticle={settings.accessibility.highContrastReticle}
              largeTargets={settings.accessibility.largeTargets}
              alreadySavedPlaybook={
                Boolean(activePlan) && savedPlaybookForPlanId === activePlan?.id
              }
              undone={undone}
              onToggleFloatingOverlay={() =>
                setShowFloatingOverlay((prev) => !prev)
              }
              onPauseToggle={() => {
                if (taskStatus === 'running') {
                  setTaskStatus('paused');
                  showToast('Task paused.');
                } else if (taskStatus === 'paused') {
                  setTaskStatus('running');
                  showToast('Resumed task.');
                }
              }}
              onStop={() => stopTask('stopped')}
              onResumeManual={() => {
                setTaskStatus('paused');
                showToast('You have manual control. Tap Resume when ready.');
              }}
              onSavePlaybook={handleSaveAsPlaybook}
              onUndo={handleUndo}
              onDone={() => {
                setActivePlan(null);
                setTaskStatus('idle');
                setScreenOverride(null);
                setActiveTab('command');
              }}
              onStartSample={() =>
                startTask('Turn off background data for Instagram')
              }
            />
          )}

          {activeTab === 'activity' && (
            <ActivityView
              history={history}
              playbooks={playbooks}
              largeTargets={settings.accessibility.largeTargets}
              onInspectRun={(run) => setInspectedRun(run)}
              onRunPlaybookGoal={(resolvedGoal, pbId) => {
                setPlaybooks((prev) =>
                  prev.map((p) =>
                    p.id === pbId ? { ...p, usedCount: p.usedCount + 1 } : p
                  )
                );
                setGoalInput(resolvedGoal);
                startTask(resolvedGoal);
              }}
              onAddPlaybook={(pb) => {
                setPlaybooks((prev) => [
                  { ...pb, id: `pb-${Date.now()}`, usedCount: 0 },
                  ...prev,
                ]);
                showToast('Playbook created.');
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={setSettings}
              onExportPlaybooks={handleExportPlaybooks}
              onClearHistory={() => {
                setHistory([]);
                showToast('History cleared.');
              }}
              onReopenOnboarding={() => {
                saveOnboardingDone(false);
                setOnboardingDone(false);
              }}
              onPreviewLoading={() => setShowLoading(true)}
            />
          )}
        </main>
      </div>

      {/* Mobile fixed bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 grid h-[60px] grid-cols-4 items-center border-t border-[#D3C7BC] bg-[#FAF7F4]/95 backdrop-blur-md dark:border-[#3B2F2B] dark:bg-[#1B1513]/95 md:hidden"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                active
                  ? 'text-[#702930] dark:text-[#E28A92]'
                  : 'text-[#5F5046] dark:text-[#B8A89B]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Confirmation Gate Modal */}
      {taskStatus === 'awaiting_confirmation' && activeStep?.sensitive && (
        <ConfirmationGateSheet
          step={activeStep}
          alwaysAsk={settings.safety[activeStep.sensitive.category]}
          onToggleAlwaysAsk={(cat: SensitivityCategory, next: boolean) =>
            setSettings((prev) => ({
              ...prev,
              safety: { ...prev.safety, [cat]: next },
            }))
          }
          onApprove={() => {
            approvedStepsRef.current.add(activeStep.id);
            setTaskStatus('running');
            showToast('Approved. Finishing step…');
          }}
          onEditGoal={() => {
            setGoalInput(activePlan?.goal ?? '');
            setActivePlan(null);
            setTaskStatus('idle');
            setActiveTab('command');
          }}
          onCancel={() => stopTask('denied')}
          btnHeight={btnHeight}
        />
      )}

      {/* Popup / Error Recovery Modal */}
      {taskStatus === 'needs_help' && activeStep?.blocker && (
        <ErrorRecoverySheet
          step={activeStep}
          onDismissAndRetry={() => {
            clearedBlockersRef.current.add(activeStep.id);
            setScreenOverride(null);
            setTaskStatus('running');
            showToast('Popup dismissed. Retrying step…');
          }}
          onManualHandoff={() => {
            clearedBlockersRef.current.add(activeStep.id);
            setScreenOverride(null);
            setTaskStatus('paused');
            showToast('Ready when you are. Tap Resume to continue.');
          }}
          onAbort={() => stopTask('stopped')}
          btnHeight={btnHeight}
        />
      )}

      {/* Run Replay & Audit Sheet */}
      {inspectedRun && (
        <RunAuditSheet
          record={inspectedRun}
          onClose={() => setInspectedRun(null)}
          onRerun={(goal) => {
            setGoalInput(goal);
            startTask(goal);
          }}
          onDelete={(id) => {
            setHistory((prev) => prev.filter((r) => r.id !== id));
            showToast('Run deleted from history.');
          }}
        />
      )}

      {/* Subtle transient feedback toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#211917] px-4 py-2.5 text-xs font-medium text-[#FAF7F4] shadow-lg dark:bg-[#ECE5DF] dark:text-[#211917] md:bottom-6"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
