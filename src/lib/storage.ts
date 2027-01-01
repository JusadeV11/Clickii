import type { AppSettings, Playbook, RunRecord } from '../types/click';
import { INITIAL_HISTORY, INITIAL_PLAYBOOKS } from './planner';

export const STORAGE_KEYS = {
  onboardingDone: 'click_onboarding_done_v1',
  history: 'click_history_v1',
  playbooks: 'click_playbooks_v1',
  settings: 'click_settings_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  api: {
    provider: 'gemini',
    maskedKey: '',
    keyVerified: false,
    model: 'Gemini 2.5 Flash',
    maxStepsPerTask: 15,
    maxCostPerRunUsd: 0.05,
  },
  safety: {
    messages: true,
    payments: true,
    deletes: true,
    security: true,
    volumeDownAbort: true,
  },
  accessibility: {
    largeTargets: false,
    highContrastReticle: true,
    readAloud: false,
    slowerPacing: false,
    theme: 'light',
  },
  permissions: {
    screenReading: true,
    accessibilityTaps: true,
    floatingOverlay: true,
  },
  screenshotRetention: 'session',
};

function safeGet(key: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore quota or private mode errors
  }
}

export function loadOnboardingDone(): boolean {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return true;
  }
  return safeGet(STORAGE_KEYS.onboardingDone) === 'true';
}

export function saveOnboardingDone(done: boolean): void {
  safeSet(STORAGE_KEYS.onboardingDone, done ? 'true' : 'false');
}

export function loadHistory(): RunRecord[] {
  const raw = safeGet(STORAGE_KEYS.history);
  if (!raw) return INITIAL_HISTORY;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as RunRecord[]) : INITIAL_HISTORY;
  } catch {
    return INITIAL_HISTORY;
  }
}

export function saveHistory(records: RunRecord[]): void {
  safeSet(STORAGE_KEYS.history, JSON.stringify(records));
}

export function loadPlaybooks(): Playbook[] {
  const raw = safeGet(STORAGE_KEYS.playbooks);
  if (!raw) return INITIAL_PLAYBOOKS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Playbook[]) : INITIAL_PLAYBOOKS;
  } catch {
    return INITIAL_PLAYBOOKS;
  }
}

export function savePlaybooks(playbooks: Playbook[]): void {
  safeSet(STORAGE_KEYS.playbooks, JSON.stringify(playbooks));
}

export function loadSettings(): AppSettings {
  const raw = safeGet(STORAGE_KEYS.settings);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      api: { ...DEFAULT_SETTINGS.api, ...(parsed.api ?? {}) },
      safety: { ...DEFAULT_SETTINGS.safety, ...(parsed.safety ?? {}) },
      accessibility: {
        ...DEFAULT_SETTINGS.accessibility,
        ...(parsed.accessibility ?? {}),
      },
      permissions: { ...DEFAULT_SETTINGS.permissions, ...(parsed.permissions ?? {}) },
      screenshotRetention:
        parsed.screenshotRetention ?? DEFAULT_SETTINGS.screenshotRetention,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  safeSet(STORAGE_KEYS.settings, JSON.stringify(settings));
}
