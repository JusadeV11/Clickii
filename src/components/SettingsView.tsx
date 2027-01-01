import { useState } from 'react';
import { Download, Eye, EyeOff, RotateCw, Trash2 } from 'lucide-react';
import type {
  ApiProvider,
  AppSettings,
  ScreenshotRetention,
} from '../types/click';
import { maskApiKey } from '../lib/planner';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onExportPlaybooks: () => void;
  onClearHistory: () => void;
  onReopenOnboarding: () => void;
  onPreviewLoading: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onExportPlaybooks,
  onClearHistory,
  onReopenOnboarding,
  onPreviewLoading,
}: SettingsViewProps) {
  const [newKeyInput, setNewKeyInput] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keyNotice, setKeyNotice] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSaveKey = () => {
    if (!newKeyInput.trim()) {
      setKeyNotice('Enter a key first to update your local vault.');
      return;
    }
    onUpdateSettings({
      ...settings,
      api: {
        ...settings.api,
        maskedKey: maskApiKey(newKeyInput),
        keyVerified: true,
      },
    });
    setNewKeyInput('');
    setKeyNotice('Saved locally on this device.');
  };

  const handleRemoveKey = () => {
    onUpdateSettings({
      ...settings,
      api: {
        ...settings.api,
        maskedKey: '',
        keyVerified: false,
      },
    });
    setKeyNotice('Key removed. Click is now in Demo Mode.');
  };

  const readyPerms = [
    settings.permissions.screenReading,
    settings.permissions.accessibilityTaps,
    settings.permissions.floatingOverlay,
  ].filter(Boolean).length;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-7 px-4 py-6 sm:px-6 lg:py-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#211917] dark:text-[#ECE5DF]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#5F5046] dark:text-[#B8A89B]">
          Manage your local key, confirmation gates, and accessibility preferences.
        </p>
      </div>

      {/* API Connection */}
      <section aria-labelledby="api-settings-heading">
        <h2
          id="api-settings-heading"
          className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]"
        >
          AI Connection (Your Own Key)
        </h2>
        <div className="mt-2 space-y-4 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] p-4 dark:border-[#3B2F2B] dark:bg-[#221B19]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">
                Provider
              </p>
              <p className="font-mono text-xs text-[#5F5046] dark:text-[#B8A89B]">
                {settings.api.maskedKey
                  ? `${settings.api.maskedKey} · Stored locally`
                  : 'No key saved · Demo Mode'}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-[#E2D9D1] p-1 dark:bg-[#2C2320]">
              {(['gemini', 'openai', 'anthropic'] as ApiProvider[]).map((prov) => (
                <button
                  key={prov}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      api: { ...settings.api, provider: prov },
                    })
                  }
                  className={`min-h-[36px] rounded-lg px-2.5 text-xs font-semibold capitalize ${
                    settings.api.provider === prov
                      ? 'bg-[#FAF7F4] text-[#211917] shadow-sm dark:bg-[#221B19] dark:text-[#ECE5DF]'
                      : 'text-[#5F5046] dark:text-[#B8A89B]'
                  }`}
                >
                  {prov}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#D3C7BC] px-3 focus-within:border-[#896B4F] dark:border-[#3B2F2B]">
              <label htmlFor="settings-key-input" className="sr-only">
                Replace API key
              </label>
              <input
                id="settings-key-input"
                type={showKeyInput ? 'text' : 'password'}
                value={newKeyInput}
                onChange={(e) => {
                  setNewKeyInput(e.target.value);
                  setKeyNotice(null);
                }}
                placeholder="Enter new key to store locally"
                className="min-h-[42px] w-full bg-transparent font-mono text-xs outline-none placeholder:text-[#896B4F]/65"
              />
              <button
                type="button"
                onClick={() => setShowKeyInput((s) => !s)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5F5046] hover:bg-[#ECE5DF] dark:hover:bg-[#2C2320]"
                aria-label={showKeyInput ? 'Hide key' : 'Show key'}
              >
                {showKeyInput ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="button"
              onClick={handleSaveKey}
              className="min-h-[44px] rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48]"
            >
              Save Key
            </button>
            {settings.api.maskedKey && (
              <button
                type="button"
                onClick={handleRemoveKey}
                className="min-h-[44px] rounded-xl border border-[#D3C7BC] px-3 text-xs font-semibold text-[#5F5046] hover:bg-[#ECE5DF] dark:border-[#3B2F2B] dark:text-[#B8A89B] dark:hover:bg-[#2C2320]"
              >
                Clear
              </button>
            )}
          </div>

          {keyNotice && (
            <p className="text-xs font-medium text-[#6F553D] dark:text-[#B39374]">
              {keyNotice}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-[#E2D9D1] pt-3 dark:border-[#3B2F2B]">
            <label className="text-xs font-medium text-[#5F5046] dark:text-[#B8A89B]">
              Max steps per task
              <select
                value={settings.api.maxStepsPerTask}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    api: {
                      ...settings.api,
                      maxStepsPerTask: Number(e.target.value),
                    },
                  })
                }
                className="mt-1 block min-h-[40px] w-full rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-3 font-mono text-sm text-[#211917] tabular-nums dark:border-[#3B2F2B] dark:bg-[#1B1513] dark:text-[#ECE5DF]"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
              </select>
            </label>
            <label className="text-xs font-medium text-[#5F5046] dark:text-[#B8A89B]">
              Max est. cost / run
              <select
                value={settings.api.maxCostPerRunUsd}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    api: {
                      ...settings.api,
                      maxCostPerRunUsd: Number(e.target.value),
                    },
                  })
                }
                className="mt-1 block min-h-[40px] w-full rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-3 font-mono text-sm text-[#211917] tabular-nums dark:border-[#3B2F2B] dark:bg-[#1B1513] dark:text-[#ECE5DF]"
              >
                <option value={0.02}>$0.02</option>
                <option value={0.05}>$0.05</option>
                <option value={0.1}>$0.10</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Safety & Confirmations */}
      <section aria-labelledby="safety-heading">
        <h2
          id="safety-heading"
          className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]"
        >
          Safety &amp; Confirmations
        </h2>
        <div className="mt-2 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
          <ToggleRow
            label="Payments & purchases"
            checked={settings.safety.payments}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                safety: { ...settings.safety, payments: checked },
              })
            }
          />
          <ToggleRow
            label="Sending messages / emails"
            checked={settings.safety.messages}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                safety: { ...settings.safety, messages: checked },
              })
            }
          />
          <ToggleRow
            label="Deleting files or accounts"
            checked={settings.safety.deletes}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                safety: { ...settings.safety, deletes: checked },
              })
            }
          />
          <ToggleRow
            label="Security & OS permissions"
            checked={settings.safety.security}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                safety: { ...settings.safety, security: checked },
              })
            }
          />
          <ToggleRow
            label="Double-press V / Vol Down emergency stop"
            checked={settings.safety.volumeDownAbort}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                safety: { ...settings.safety, volumeDownAbort: checked },
              })
            }
          />
        </div>
      </section>

      {/* Accessibility */}
      <section aria-labelledby="a11y-heading">
        <h2
          id="a11y-heading"
          className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]"
        >
          Accessibility
        </h2>
        <div className="mt-2 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
          <ToggleRow
            label="Large touch targets (56px)"
            checked={settings.accessibility.largeTargets}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                accessibility: { ...settings.accessibility, largeTargets: checked },
              })
            }
          />
          <ToggleRow
            label="High-contrast tap reticle"
            checked={settings.accessibility.highContrastReticle}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                accessibility: { ...settings.accessibility, highContrastReticle: checked },
              })
            }
          />
          <ToggleRow
            label="Read each step aloud"
            checked={settings.accessibility.readAloud}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                accessibility: { ...settings.accessibility, readAloud: checked },
              })
            }
          />
          <ToggleRow
            label="Slower pacing (2.4s / step)"
            checked={settings.accessibility.slowerPacing}
            onChange={(checked) =>
              onUpdateSettings({
                ...settings,
                accessibility: { ...settings.accessibility, slowerPacing: checked },
              })
            }
          />
          <div className="flex items-center justify-between gap-4 px-4 py-3.5">
            <span className="text-sm font-medium text-[#211917] dark:text-[#ECE5DF]">
              Appearance
            </span>
            <div className="flex items-center gap-1 rounded-xl bg-[#E2D9D1] p-1 dark:bg-[#2C2320]">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      accessibility: { ...settings.accessibility, theme: t },
                    })
                  }
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold capitalize ${
                    settings.accessibility.theme === t
                      ? 'bg-[#FAF7F4] text-[#211917] shadow-sm dark:bg-[#221B19] dark:text-[#ECE5DF]'
                      : 'text-[#5F5046] dark:text-[#B8A89B]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Data */}
      <section aria-labelledby="privacy-heading">
        <h2
          id="privacy-heading"
          className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]"
        >
          Privacy &amp; Device Data
        </h2>
        <div className="mt-2 divide-y divide-[#D3C7BC] rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] dark:divide-[#3B2F2B] dark:border-[#3B2F2B] dark:bg-[#221B19]">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5">
            <span className="text-sm font-medium text-[#211917] dark:text-[#ECE5DF]">
              Save screenshots
            </span>
            <select
              value={settings.screenshotRetention}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  screenshotRetention: e.target.value as ScreenshotRetention,
                })
              }
              aria-label="Screenshot retention policy"
              className="min-h-[38px] rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-3 text-xs font-semibold dark:border-[#3B2F2B] dark:bg-[#1B1513]"
            >
              <option value="never">Never save</option>
              <option value="session">Session only</option>
              <option value="audit">Keep for audit</option>
            </select>
          </div>
          <button
            type="button"
            onClick={onPreviewLoading}
            className="flex min-h-[48px] w-full items-center justify-between px-4 text-left text-sm font-medium text-[#211917] hover:bg-[#ECE5DF]/55 dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
          >
            <span>Replay loading screen</span>
            <RotateCw className="h-4 w-4 text-[#896B4F] dark:text-[#B39374]" />
          </button>
          <button
            type="button"
            onClick={onReopenOnboarding}
            className="flex min-h-[48px] w-full items-center justify-between px-4 text-left text-sm font-medium text-[#211917] hover:bg-[#ECE5DF]/55 dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
          >
            <span>Device permissions &amp; setup guide</span>
            <span className="font-mono text-xs text-[#896B4F] tabular-nums dark:text-[#B39374]">
              {readyPerms} of 3 ready
            </span>
          </button>
          <button
            type="button"
            onClick={onExportPlaybooks}
            className="flex min-h-[48px] w-full items-center justify-between px-4 text-left text-sm font-medium text-[#211917] hover:bg-[#ECE5DF]/55 dark:text-[#ECE5DF] dark:hover:bg-[#2C2320]"
          >
            <span>Export playbooks (JSON)</span>
            <Download className="h-4 w-4 text-[#896B4F] dark:text-[#B39374]" />
          </button>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            {confirmClear ? (
              <>
                <span className="text-xs font-medium text-[#702930] dark:text-[#E28A92]">
                  Clear all saved runs?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[36px] rounded-lg border border-[#D3C7BC] px-3 text-xs font-semibold dark:border-[#3B2F2B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClear(false);
                    }}
                    className="min-h-[36px] rounded-lg bg-[#702930] px-3 text-xs font-semibold text-[#FAF7F4] hover:bg-[#581F25]"
                  >
                    Confirm
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex min-h-[40px] w-full items-center justify-between text-left text-sm font-medium text-[#702930] hover:opacity-80 dark:text-[#E28A92]"
              >
                <span>Clear all history</span>
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-4 px-4 py-2.5">
      <span className="text-sm font-medium text-[#211917] dark:text-[#ECE5DF]">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#702930] ${
          checked ? 'bg-[#702930] dark:bg-[#9E3F48]' : 'bg-[#D3C7BC] dark:bg-[#3B2F2B]'
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-[#FAF7F4] shadow transition-transform ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  );
}
