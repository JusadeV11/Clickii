import { useState } from 'react';
import {
  Battery,
  Camera,
  ChevronRight,
  Globe,
  Mail,
  MessageSquare,
  Pause,
  Play,
  Receipt,
  Search,
  Settings as SettingsIcon,
  ShieldAlert,
  Square,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import type {
  ExecutionStep,
  PhoneScreenId,
  TaskStatus,
} from '../types/click';

interface PhoneSimulatorProps {
  screen: PhoneScreenId;
  activeStep: ExecutionStep | null;
  stepIndex: number;
  totalSteps: number;
  status: TaskStatus;
  highContrastReticle: boolean;
  showFloatingOverlay: boolean;
  goal: string;
  onPauseToggle: () => void;
  onStop: () => void;
  onResumeManual: () => void;
}

interface ReticleStyle {
  show: boolean;
  confirmGate: boolean;
  highContrast: boolean;
  running: boolean;
  label: string;
  stepId: string;
}

export function PhoneSimulator({
  screen,
  activeStep,
  stepIndex,
  totalSteps,
  status,
  highContrastReticle,
  showFloatingOverlay,
  goal,
  onPauseToggle,
  onStop,
  onResumeManual,
}: PhoneSimulatorProps) {
  const [overlayExpanded, setOverlayExpanded] = useState(false);

  const isRunningOverlay =
    showFloatingOverlay &&
    (status === 'running' ||
      status === 'paused' ||
      status === 'awaiting_confirmation' ||
      status === 'needs_help');

  const isWarm = screen === 'settings_display_warm';

  const reticle: ReticleStyle = {
    show:
      Boolean(activeStep?.target) &&
      (status === 'running' ||
        status === 'paused' ||
        status === 'awaiting_confirmation'),
    confirmGate: status === 'awaiting_confirmation',
    highContrast: highContrastReticle,
    running: status === 'running',
    label: activeStep?.target?.label ?? '',
    stepId: activeStep?.id ?? '',
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[332px] select-none rounded-[38px] border-[6px] border-[#211917] bg-[#FAF7F4] shadow-xl shadow-[#211917]/15 dark:border-[#3B2F2B] dark:bg-[#221B19]"
      data-testid="phone-simulator"
      data-screen={screen}
    >
      {/* Inner clipped screen */}
      <div
        className={`relative h-[560px] w-full overflow-hidden rounded-[32px] transition-colors duration-300 ${
          isWarm
            ? 'bg-[#E8D5C1] text-[#2B1F16] dark:bg-[#291E16] dark:text-[#F2E5D7]'
            : 'bg-[#ECE5DF] text-[#211917] dark:bg-[#191311] dark:text-[#ECE5DF]'
        }`}
      >
        {/* Top OS status bar */}
        <div className="flex h-9 items-center justify-between px-5 text-[11px] font-semibold tracking-tight text-[#5F5046] dark:text-[#B8A89B]">
          <span className="font-mono tabular-nums">9:41</span>
          <div className="h-4 w-16 rounded-full bg-[#211917] dark:bg-[#3B2F2B]" aria-hidden="true" />
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <Wifi className="h-3.5 w-3.5" />
            <Battery className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Optional collapsed 44px system floating overlay bar */}
        {isRunningOverlay && !overlayExpanded && (
          <div className="absolute left-2 right-2 top-10 z-30 flex h-11 items-center justify-between gap-2 rounded-xl border border-[#D3C7BC] bg-[#FAF7F4]/95 px-2.5 shadow-md backdrop-blur-md dark:border-[#3B2F2B] dark:bg-[#221B19]/95">
            <button
              type="button"
              onClick={() => setOverlayExpanded(true)}
              className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-medium text-[#211917] dark:text-[#ECE5DF]"
              aria-label="Expand floating control bar"
            >
              <span className="font-mono text-[11px] font-semibold text-[#896B4F] tabular-nums dark:text-[#B39374]">
                {Math.min(stepIndex + 1, totalSteps)}/{totalSteps}
              </span>
              <span className="truncate">{activeStep?.title ?? 'Working'}</span>
            </button>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onPauseToggle}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D3C7BC] text-[#5F5046] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
                aria-label={status === 'paused' ? 'Resume task' : 'Pause task'}
              >
                {status === 'paused' ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onStop}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#702930] text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48]"
                aria-label="Stop task from floating bar"
              >
                <Square className="h-3 w-3 fill-current" />
              </button>
            </div>
          </div>
        )}

        {/* Screen Content — reticle anchored directly to the real target element */}
        <div
          className={`h-[calc(100%-36px)] w-full px-4 pb-6 transition-[padding] duration-200 ${
            isRunningOverlay && !overlayExpanded ? 'pt-14' : 'pt-2'
          }`}
        >
          {renderScreenContent(screen, reticle)}
        </div>

        {/* Expanded floating overlay sheet inside phone */}
        {isRunningOverlay && overlayExpanded && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-[#211917]/45 backdrop-blur-[1px]">
            <div className="animate-sheet-in rounded-t-3xl border-t border-[#D3C7BC] bg-[#FAF7F4] px-4 pb-5 pt-2.5 shadow-2xl dark:border-[#3B2F2B] dark:bg-[#221B19]">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#C5B7AB] dark:bg-[#4D3F3A]" />
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                    {goal}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[#5F5046] tabular-nums dark:text-[#B8A89B]">
                    Step {Math.min(stepIndex + 1, totalSteps)} of {totalSteps}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOverlayExpanded(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5F5046] hover:bg-[#ECE5DF] dark:hover:bg-[#2C2320]"
                  aria-label="Collapse floating sheet"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#5F5046] dark:text-[#B8A89B]">
                {activeStep?.narration ?? 'Ready to continue.'}
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOverlayExpanded(false);
                    onResumeManual();
                  }}
                  className="min-h-[40px] rounded-lg border border-[#D3C7BC] px-2 text-xs font-semibold text-[#211917] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
                >
                  Take Over
                </button>
                <button
                  type="button"
                  onClick={onPauseToggle}
                  className="min-h-[40px] rounded-lg border border-[#D3C7BC] px-2 text-xs font-semibold text-[#211917] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
                >
                  {status === 'paused' ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOverlayExpanded(false);
                    onStop();
                  }}
                  className="min-h-[40px] rounded-lg bg-[#702930] px-2 text-xs font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48]"
                >
                  Stop
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Home indicator bar */}
        <div
          className="pointer-events-none absolute bottom-2 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-[#211917]/20 dark:bg-[#ECE5DF]/25"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/** Wraps any simulated UI element so the reticle hugs it pixel-for-pixel */
function ReticleBox({
  reticle,
  active,
  rounded = 'rounded-xl',
  labelPosition = 'right',
  children,
}: {
  reticle: ReticleStyle;
  active: boolean;
  rounded?: string;
  labelPosition?: 'right' | 'top';
  children: React.ReactNode;
}) {
  const showRing = active && reticle.show;
  return (
    <div className="relative">
      {children}
      {showRing && (
        <div
          key={`${reticle.stepId}-${reticle.confirmGate ? 'gate' : 'act'}`}
          className={`pointer-events-none absolute -inset-[2px] z-20 ${rounded} border-2 transition-opacity ${
            reticle.confirmGate
              ? 'border-[#702930] bg-[#702930]/12 dark:border-[#C26069] dark:bg-[#C26069]/15'
              : reticle.highContrast
                ? 'border-[#896B4F] bg-[#896B4F]/10 ring-2 ring-[#FAF7F4]/80 dark:border-[#B39374] dark:bg-[#B39374]/14 dark:ring-[#161110]/75'
                : 'border-[#896B4F] bg-[#896B4F]/8'
          }`}
          aria-hidden="true"
        >
          <span
            className={`absolute whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-semibold leading-none tracking-tight text-[#FAF7F4] shadow-sm ${
              reticle.confirmGate
                ? 'bg-[#702930] dark:bg-[#9E3F48]'
                : 'bg-[#896B4F] dark:bg-[#6F553D]'
            } ${
              labelPosition === 'top'
                ? '-top-5 left-1/2 -translate-x-1/2'
                : '-top-2.5 right-2'
            }`}
          >
            {reticle.label}
          </span>
          {reticle.running && (
            <span className="animate-tap-ripple absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#702930]/70 dark:border-[#C26069]/75" />
          )}
        </div>
      )}
    </div>
  );
}

function renderScreenContent(screen: PhoneScreenId, reticle: ReticleStyle) {
  const targetLower = reticle.label.toLowerCase();

  switch (screen) {
    case 'home':
      return (
        <div className="flex h-full flex-col pt-4">
          <div className="mb-8 px-1">
            <p className="font-mono text-2xl font-semibold tracking-tight text-[#211917] tabular-nums dark:text-[#ECE5DF]">
              Fri, Jan 1
            </p>
            <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">
              San Francisco · 58° Clear
            </p>
          </div>
          <div className="grid grid-cols-3 gap-x-4 gap-y-6 px-1">
            <ReticleBox reticle={reticle} active={targetLower.includes('settings')} rounded="rounded-2xl" labelPosition="top">
              <AppIconTile icon={<SettingsIcon className="h-5 w-5" />} label="Settings" tone="bg-[#E2D9D1] text-[#211917] dark:bg-[#2C2320] dark:text-[#ECE5DF]" />
            </ReticleBox>
            <ReticleBox reticle={reticle} active={targetLower.includes('expenses')} rounded="rounded-2xl" labelPosition="top">
              <AppIconTile icon={<Receipt className="h-5 w-5" />} label="Expenses" tone="bg-[#DFD2C4] text-[#6F553D] dark:bg-[#33271F] dark:text-[#B39374]" />
            </ReticleBox>
            <ReticleBox reticle={reticle} active={targetLower.includes('messages')} rounded="rounded-2xl" labelPosition="top">
              <AppIconTile icon={<MessageSquare className="h-5 w-5" />} label="Messages" tone="bg-[#EAD8D9] text-[#702930] dark:bg-[#381E21] dark:text-[#E28A92]" />
            </ReticleBox>
            <ReticleBox reticle={reticle} active={targetLower.includes('mail')} rounded="rounded-2xl" labelPosition="top">
              <AppIconTile icon={<Mail className="h-5 w-5" />} label="Mail" tone="bg-[#E6DCD2] text-[#5F5046] dark:bg-[#2C2320] dark:text-[#D1C2B4]" />
            </ReticleBox>
            <AppIconTile icon={<Camera className="h-5 w-5" />} label="Instagram" tone="bg-[#EBD5D7] text-[#702930] dark:bg-[#381E21] dark:text-[#E28A92]" />
            <AppIconTile icon={<Globe className="h-5 w-5" />} label="Browser" tone="bg-[#E2D9D1] text-[#5F5046] dark:bg-[#2C2320] dark:text-[#B8A89B]" />
          </div>
          <div className="mt-auto rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] px-4 py-3 text-center text-xs text-[#5F5046] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#B8A89B]">
            Ready to drive any app on screen
          </div>
        </div>
      );

    case 'settings_root':
      return (
        <div className="pt-2">
          <h4 className="mb-4 px-1 font-display text-xl font-bold">Settings</h4>
          <div className="divide-y divide-[#E2D9D1] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <PhoneRow title="Network & internet" subtitle="Wi-Fi, mobile data" />
            <PhoneRow title="Connected devices" subtitle="Bluetooth, cast" />
            <ReticleBox reticle={reticle} active={targetLower.includes('apps')} rounded="rounded-none">
              <PhoneRow title="Apps" subtitle="Permissions & data" highlighted={targetLower.includes('apps')} />
            </ReticleBox>
            <ReticleBox reticle={reticle} active={targetLower.includes('display')} rounded="rounded-none">
              <PhoneRow title="Display" subtitle="Brightness, Night Warm" highlighted={targetLower.includes('display')} />
            </ReticleBox>
            <PhoneRow title="Battery" subtitle="84% · 14h left" />
          </div>
        </div>
      );

    case 'settings_apps':
      return (
        <div className="pt-2">
          <p className="mb-1 px-1 text-xs text-[#5F5046] dark:text-[#B8A89B]">Settings</p>
          <h4 className="mb-4 px-1 font-display text-xl font-bold">Apps</h4>
          <div className="divide-y divide-[#E2D9D1] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <PhoneRow title="Calendar" subtitle="14 MB · Today" />
            <ReticleBox reticle={reticle} active={true} rounded="rounded-none">
              <PhoneRow title="Instagram" subtitle="482 MB · Used 18m ago" highlighted />
            </ReticleBox>
            <PhoneRow title="Maps" subtitle="210 MB · Yesterday" />
            <PhoneRow title="Messages" subtitle="46 MB · Today" />
            <PhoneRow title="Expenses" subtitle="19 MB · 2 days ago" />
          </div>
        </div>
      );

    case 'instagram_info':
      return (
        <div className="pt-2">
          <p className="mb-1 px-1 text-xs text-[#5F5046] dark:text-[#B8A89B]">Apps</p>
          <div className="mb-4 flex items-center gap-3 px-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAD8D9] text-[#702930] dark:bg-[#381E21] dark:text-[#E28A92]">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-display text-lg font-bold leading-tight">Instagram</h4>
              <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">Installed · v318</p>
            </div>
          </div>
          <div className="divide-y divide-[#E2D9D1] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <PhoneRow title="Notifications" subtitle="Allowed" />
            <PhoneRow title="Permissions" subtitle="Camera, Photos" />
            <PhoneRow title="Storage & cache" subtitle="482 MB used" />
            <ReticleBox reticle={reticle} active={true} rounded="rounded-none">
              <PhoneRow title="Mobile data & Wi-Fi" subtitle="1.24 GB since Dec 1" highlighted />
            </ReticleBox>
            <PhoneRow title="App battery usage" subtitle="Optimized" />
          </div>
        </div>
      );

    case 'instagram_data':
    case 'instagram_data_off': {
      const enabled = screen === 'instagram_data';
      return (
        <div className="pt-2">
          <p className="mb-1 px-1 text-xs text-[#5F5046] dark:text-[#B8A89B]">
            Instagram · App info
          </p>
          <h4 className="mb-4 px-1 font-display text-lg font-bold">Mobile data &amp; Wi-Fi</h4>
          <div className="mb-4 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">Total usage this cycle</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">1.24 GB</p>
            <p className="mt-0.5 text-xs text-[#5F5046] dark:text-[#B8A89B]">
              Foreground 820 MB · Background 420 MB
            </p>
          </div>
          <ReticleBox reticle={reticle} active={true} rounded="rounded-2xl">
            <div className="rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] px-4 py-3.5 dark:border-[#3B2F2B] dark:bg-[#221B19]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Background data</p>
                  <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">
                    {enabled ? 'Allowed while app is closed' : 'Disabled · saves data'}
                  </p>
                </div>
                <ToggleVisual checked={enabled} />
              </div>
            </div>
          </ReticleBox>
        </div>
      );
    }

    case 'settings_display':
    case 'settings_display_warm':
    case 'settings_display_popup': {
      const warmOn = screen === 'settings_display_warm';
      const showPopup = screen === 'settings_display_popup';
      return (
        <div className="relative h-full pt-2">
          <p className="mb-1 px-1 text-xs text-[#5F5046] dark:text-[#B8A89B]">Settings</p>
          <h4 className="mb-4 px-1 font-display text-xl font-bold">Display</h4>
          <div className="mb-4 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4]/90 p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <div className="mb-2 flex items-center justify-between text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <Sun className="h-3.5 w-3.5 text-[#896B4F] dark:text-[#B39374]" /> Brightness
              </span>
              <span className="font-mono tabular-nums">{warmOn ? '15%' : '68%'}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E2D9D1] dark:bg-[#2C2320]">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  warmOn ? 'w-[15%] bg-[#896B4F]' : 'w-[68%] bg-[#702930]'
                }`}
              />
            </div>
          </div>
          <ReticleBox reticle={reticle} active={!showPopup} rounded="rounded-2xl">
            <div className="rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4]/90 px-4 py-3.5 dark:border-[#3B2F2B] dark:bg-[#221B19]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Night Warm mode</p>
                  <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">
                    {warmOn ? 'Warm paper tint active' : 'Standard daylight tint'}
                  </p>
                </div>
                <ToggleVisual checked={warmOn} />
              </div>
            </div>
          </ReticleBox>

          {showPopup && (
            <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-[#211917]/45 p-4 backdrop-blur-[1px]">
              <div className="w-full rounded-2xl border border-[#896B4F] bg-[#FAF7F4] p-4 shadow-xl dark:border-[#B39374] dark:bg-[#221B19]">
                <div className="mb-2 flex items-center gap-2 text-[#702930] dark:text-[#E28A92]">
                  <ShieldAlert className="h-4 w-4" />
                  <span className="text-xs font-semibold">System tip popup</span>
                </div>
                <p className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                  Try Adaptive Brightness?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5F5046] dark:text-[#B8A89B]">
                  This unexpected dialog is covering the Night Warm toggle underneath.
                </p>
                <div className="mt-3 flex justify-end gap-2">
                  <span className="rounded-lg border border-[#D3C7BC] px-3 py-1.5 text-xs font-medium text-[#5F5046] dark:border-[#3B2F2B] dark:text-[#B8A89B]">
                    Not now
                  </span>
                  <span className="rounded-lg bg-[#702930] px-3 py-1.5 text-xs font-medium text-[#FAF7F4]">
                    Turn on
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    case 'expenses_home':
      return (
        <div className="flex h-full flex-col pt-2">
          <h4 className="mb-3 px-1 font-display text-xl font-bold">Expenses</h4>
          <div className="mb-4 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">January spending</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">$412.00</p>
          </div>
          <div className="divide-y divide-[#E2D9D1] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <ExpenseRow title="Market Fresh" meta="Groceries · Yesterday" amount="$42.10" />
            <ExpenseRow title="Transit Pass" meta="Commute · Dec 29" amount="$15.00" />
          </div>
          <div className="mt-auto">
            <ReticleBox reticle={reticle} active={true} rounded="rounded-xl" labelPosition="top">
              <div className="rounded-xl bg-[#702930] py-3 text-center text-sm font-semibold text-[#FAF7F4]">
                + Add expense
              </div>
            </ReticleBox>
          </div>
        </div>
      );

    case 'expenses_form':
      return (
        <div className="pt-2">
          <h4 className="mb-4 px-1 font-display text-xl font-bold">New Expense</h4>
          <ReticleBox reticle={reticle} active={true} rounded="rounded-2xl">
            <div className="space-y-3 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]">
              <div>
                <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">Amount</p>
                <p className="mt-1 rounded-lg border border-[#896B4F] bg-[#ECE5DF]/70 px-3 py-2 font-mono text-lg font-semibold tabular-nums dark:bg-[#2C2320]">
                  $18.50
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">Merchant / Note</p>
                <p className="mt-1 rounded-lg border border-[#D3C7BC] px-3 py-2 text-sm font-medium dark:border-[#3B2F2B]">
                  Lunch
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">Category</p>
                <p className="mt-1 rounded-lg border border-[#D3C7BC] px-3 py-2 text-sm dark:border-[#3B2F2B]">
                  Food &amp; Dining
                </p>
              </div>
            </div>
          </ReticleBox>
        </div>
      );

    case 'expenses_saved':
      return (
        <div className="pt-2">
          <h4 className="mb-3 px-1 font-display text-xl font-bold">Expenses</h4>
          <div className="mb-4 rounded-2xl border border-[#896B4F]/45 bg-[#E6DDD4] p-4 dark:border-[#B39374]/40 dark:bg-[#2C2320]">
            <p className="text-xs font-medium text-[#6F553D] dark:text-[#B39374]">
              Entry saved · January total
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#211917] tabular-nums dark:text-[#ECE5DF]">
              $430.50
            </p>
          </div>
          <ReticleBox reticle={reticle} active={true} rounded="rounded-2xl">
            <div className="divide-y divide-[#E2D9D1] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
              <ExpenseRow title="Lunch" meta="Food & Dining · Just now" amount="$18.50" />
              <ExpenseRow title="Market Fresh" meta="Groceries · Yesterday" amount="$42.10" />
            </div>
          </ReticleBox>
        </div>
      );

    case 'messages_list':
      return (
        <div className="pt-2">
          <h4 className="mb-4 px-1 font-display text-xl font-bold">Messages</h4>
          <div className="divide-y divide-[#E2D9D1] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <ReticleBox reticle={reticle} active={true} rounded="rounded-t-2xl">
              <PhoneRow title="Alex Chen" subtitle="Are we still on for lunch?" highlighted />
            </ReticleBox>
            <PhoneRow title="Samira Patel" subtitle="Sent the receipt link" />
            <PhoneRow title="Mom" subtitle="Call whenever you're free" />
          </div>
        </div>
      );

    case 'messages_draft':
    case 'messages_sent': {
      const sent = screen === 'messages_sent';
      return (
        <div className="flex h-full flex-col pt-2">
          <div className="mb-4 border-b border-[#D3C7BC] pb-3 dark:border-[#3B2F2B]">
            <p className="text-sm font-bold">Alex Chen</p>
            <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">Mobile</p>
          </div>
          <div className="space-y-3">
            <div className="max-w-[82%] rounded-2xl rounded-tl-md bg-[#E2D9D1] px-3.5 py-2.5 text-xs text-[#211917] dark:bg-[#2C2320] dark:text-[#ECE5DF]">
              Are we still on for lunch around 12:30?
            </div>
            {sent && (
              <ReticleBox reticle={reticle} active={true} rounded="rounded-2xl" labelPosition="top">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-[#702930] px-3.5 py-2.5 text-xs text-[#FAF7F4] dark:bg-[#9E3F48]">
                  Running 10m late, see you soon!
                  <p className="mt-1 text-right text-[10px] text-[#ECE5DF]/80">Delivered</p>
                </div>
              </ReticleBox>
            )}
          </div>
          <div className="mt-auto flex items-center gap-2 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-2.5 dark:border-[#3B2F2B] dark:bg-[#221B19]">
            <p className="flex-1 truncate text-xs text-[#211917] dark:text-[#ECE5DF]">
              {sent ? 'Message...' : 'Running 10m late, see you soon!'}
            </p>
            <ReticleBox reticle={reticle} active={!sent} rounded="rounded-xl" labelPosition="top">
              <span
                className={`block rounded-xl px-3 py-1.5 text-xs font-semibold text-[#FAF7F4] ${
                  sent ? 'bg-[#C5B7AB] dark:bg-[#3B2F2B]' : 'bg-[#702930] dark:bg-[#9E3F48]'
                }`}
              >
                Send
              </span>
            </ReticleBox>
          </div>
        </div>
      );
    }

    case 'mail_inbox':
    case 'mail_search':
    case 'mail_receipt':
      return (
        <div className="pt-2">
          <h4 className="mb-3 px-1 font-display text-xl font-bold">Mail</h4>
          <ReticleBox reticle={reticle} active={screen === 'mail_inbox'} rounded="rounded-xl">
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-3 py-2 text-xs text-[#5F5046] dark:border-[#3B2F2B] dark:bg-[#221B19] dark:text-[#B8A89B]">
              <Search className="h-3.5 w-3.5" />
              <span>{screen === 'mail_inbox' ? 'Search mail' : '4821'}</span>
            </div>
          </ReticleBox>
          {screen === 'mail_receipt' ? (
            <ReticleBox reticle={reticle} active={true} rounded="rounded-2xl">
              <div className="rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]">
                <p className="text-xs text-[#5F5046] dark:text-[#B8A89B]">Harbor Supply</p>
                <p className="mt-1 text-sm font-bold">Order #4821 Receipt</p>
                <p className="mt-3 font-mono text-2xl font-semibold tabular-nums">$64.20</p>
                <p className="mt-1 text-xs text-[#5F5046] dark:text-[#B8A89B]">
                  Paid Dec 28 · Visa •••• 4910
                </p>
              </div>
            </ReticleBox>
          ) : (
            <div className="divide-y divide-[#E2D9D1] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
              <ReticleBox reticle={reticle} active={screen === 'mail_search'} rounded="rounded-t-2xl">
                <PhoneRow title="Harbor Supply" subtitle="Your receipt for order #4821" highlighted={screen === 'mail_search'} />
              </ReticleBox>
              <PhoneRow title="City Power" subtitle="Monthly statement ready" />
            </div>
          )}
        </div>
      );
  }
}

function AppIconTile({
  icon,
  label,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  tone: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 py-1">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
        {icon}
      </div>
      <span className="text-[11px] font-medium text-[#211917] dark:text-[#ECE5DF]">
        {label}
      </span>
    </div>
  );
}

function PhoneRow({
  title,
  subtitle,
  highlighted,
}: {
  title: string;
  subtitle: string;
  highlighted?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2 px-3.5 py-3 ${
        highlighted ? 'bg-[#ECE5DF]/70 dark:bg-[#2C2320]' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-[#211917] dark:text-[#ECE5DF]">
          {title}
        </p>
        <p className="truncate text-[11px] text-[#5F5046] dark:text-[#B8A89B]">
          {subtitle}
        </p>
      </div>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#896B4F] dark:text-[#B39374]" />
    </div>
  );
}

function ExpenseRow({
  title,
  meta,
  amount,
}: {
  title: string;
  meta: string;
  amount: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 px-3.5 py-3">
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold">{title}</p>
        <p className="truncate text-[11px] text-[#5F5046] dark:text-[#B8A89B]">{meta}</p>
      </div>
      <span className="font-mono text-xs font-semibold tabular-nums">{amount}</span>
    </div>
  );
}

function ToggleVisual({ checked }: { checked: boolean }) {
  return (
    <div
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#702930] dark:bg-[#9E3F48]' : 'bg-[#D3C7BC] dark:bg-[#3B2F2B]'
      }`}
      aria-hidden="true"
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-[#FAF7F4] shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </div>
  );
}
