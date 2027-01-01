export type TabId = 'command' | 'live' | 'activity' | 'settings';

export type TaskStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'awaiting_confirmation'
  | 'needs_help'
  | 'completed'
  | 'stopped';

export type SensitivityCategory =
  | 'messages'
  | 'payments'
  | 'deletes'
  | 'security';

export type PhoneScreenId =
  | 'home'
  | 'settings_root'
  | 'settings_apps'
  | 'instagram_info'
  | 'instagram_data'
  | 'instagram_data_off'
  | 'settings_display'
  | 'settings_display_warm'
  | 'settings_display_popup'
  | 'expenses_home'
  | 'expenses_form'
  | 'expenses_saved'
  | 'messages_list'
  | 'messages_draft'
  | 'messages_sent'
  | 'mail_inbox'
  | 'mail_search'
  | 'mail_receipt';

export interface TapTarget {
  /** Normalized percentages inside phone viewport (0–100) */
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface ExecutionStep {
  id: string;
  screen: PhoneScreenId;
  title: string;
  narration: string;
  reasoning: string;
  actionType: 'open' | 'tap' | 'scroll' | 'type' | 'toggle' | 'verify';
  target?: TapTarget;
  coordsLabel: string;
  sensitive?: {
    category: SensitivityCategory;
    actionTitle: string;
    appName: string;
    summaryFields: Array<{ label: string; value: string }>;
    ctaLabel: string;
  };
  /** Optional simulated blocker popup triggered on this step */
  blocker?: {
    title: string;
    reason: string;
    popupScreen: PhoneScreenId;
    retryActionLabel: string;
  };
}

export interface TaskPlan {
  id: string;
  goal: string;
  appName: string;
  summaryResult: string;
  reversible: boolean;
  undoLabel?: string;
  beforeSnapshotLabel: string;
  beforeSnapshotValue: string;
  afterSnapshotLabel: string;
  afterSnapshotValue: string;
  estimatedCostUsd: number;
  steps: ExecutionStep[];
}

export type RunOutcome = 'completed' | 'stopped' | 'denied';

export interface RunRecord {
  id: string;
  goal: string;
  appName: string;
  outcome: RunOutcome;
  stepCount: number;
  durationSec: number;
  timestampIso: string;
  dateLabel: string;
  summaryResult: string;
  estimatedCostUsd: number;
  steps: Array<{
    title: string;
    actionType: ExecutionStep['actionType'];
    coordsLabel: string;
    narration: string;
  }>;
}

export interface Playbook {
  id: string;
  title: string;
  template: string;
  appName: string;
  description: string;
  usedCount: number;
  variables: Array<{ key: string; label: string; defaultValue: string }>;
}

export interface SafetyGates {
  messages: boolean;
  payments: boolean;
  deletes: boolean;
  security: boolean;
  volumeDownAbort: boolean;
}

export interface AccessibilityPrefs {
  largeTargets: boolean;
  highContrastReticle: boolean;
  readAloud: boolean;
  slowerPacing: boolean;
  theme: 'light' | 'dark' | 'system';
}

export interface PermissionsState {
  screenReading: boolean;
  accessibilityTaps: boolean;
  floatingOverlay: boolean;
}

export type ApiProvider = 'gemini' | 'openai' | 'anthropic';

export interface ApiSettings {
  provider: ApiProvider;
  maskedKey: string;
  keyVerified: boolean;
  model: string;
  maxStepsPerTask: number;
  maxCostPerRunUsd: number;
}

export type ScreenshotRetention = 'never' | 'session' | 'audit';

export interface AppSettings {
  api: ApiSettings;
  safety: SafetyGates;
  accessibility: AccessibilityPrefs;
  permissions: PermissionsState;
  screenshotRetention: ScreenshotRetention;
}

export interface QuickRoutine {
  id: string;
  goal: string;
  appName: string;
  meta: string;
  requiresConfirm?: boolean;
  simulatePopup?: boolean;
}
