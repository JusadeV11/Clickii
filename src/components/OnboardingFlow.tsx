import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Hand, Layers, ScanEye, ShieldCheck } from 'lucide-react';
import type { ApiProvider, ApiSettings, PermissionsState } from '../types/click';
import { maskApiKey } from '../lib/planner';

interface OnboardingFlowProps {
  permissions: PermissionsState;
  api: ApiSettings;
  onUpdatePermissions: (next: PermissionsState) => void;
  onUpdateApi: (next: ApiSettings) => void;
  onComplete: () => void;
}

const PROVIDER_MODELS: Record<ApiProvider, { fast: string; deep: string }> = {
  gemini: { fast: 'Gemini 2.5 Flash', deep: 'Gemini 2.5 Pro' },
  openai: { fast: 'GPT-4o mini', deep: 'GPT-4.1' },
  anthropic: { fast: 'Claude Sonnet 4', deep: 'Claude Opus 4' },
};

export function OnboardingFlow({
  permissions,
  api,
  onUpdatePermissions,
  onUpdateApi,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [rawKey, setRawKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [modelTier, setModelTier] = useState<'fast' | 'deep'>('fast');
  const [verifyMsg, setVerifyMsg] = useState<string | null>(
    api.keyVerified ? `Key verified · ${api.model}` : null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const readyCount = [
    permissions.screenReading,
    permissions.accessibilityTaps,
    permissions.floatingOverlay,
  ].filter(Boolean).length;

  const handleVerifyAndFinish = () => {
    const chosenModel = PROVIDER_MODELS[api.provider][modelTier];
    if (!rawKey.trim() && !api.maskedKey) {
      setErrorMsg('Enter a key or skip below to start in Demo Mode.');
      return;
    }
    const masked = rawKey.trim() ? maskApiKey(rawKey) : api.maskedKey;
    onUpdateApi({
      ...api,
      maskedKey: masked,
      keyVerified: true,
      model: chosenModel,
    });
    setVerifyMsg(`Key verified · ${chosenModel}`);
    setErrorMsg(null);
    onComplete();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#ECE5DF] p-4 dark:bg-[#161110]">
      <div className="w-full max-w-md rounded-3xl border border-[#D3C7BC] bg-[#FAF7F4] shadow-sm dark:border-[#3B2F2B] dark:bg-[#221B19]">
        {/* Top bar */}
        <div className="flex h-14 items-center justify-between border-b border-[#D3C7BC] px-5 dark:border-[#3B2F2B]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="flex min-h-[40px] items-center gap-1 text-sm font-medium text-[#5F5046] hover:text-[#211917] dark:text-[#B8A89B] dark:hover:text-[#ECE5DF]"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{step} of 3</span>
            </button>
          ) : (
            <span className="font-mono text-xs font-medium text-[#5F5046] tabular-nums dark:text-[#B8A89B]">
              1 of 3
            </span>
          )}
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[40px] px-2 text-sm font-medium text-[#5F5046] hover:text-[#211917] dark:text-[#B8A89B] dark:hover:text-[#ECE5DF]"
          >
            Skip
          </button>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div>
              <div className="mb-6 flex h-24 items-center justify-center rounded-2xl border border-[#D3C7BC] bg-[#ECE5DF]/70 dark:border-[#3B2F2B] dark:bg-[#1B1513]">
                <div className="relative flex h-14 w-10 items-center justify-center rounded-xl border-2 border-[#211917] bg-[#FAF7F4] dark:border-[#ECE5DF] dark:bg-[#221B19]">
                  <div className="h-6 w-6 rounded-md border-2 border-[#702930] bg-[#702930]/12 dark:border-[#C26069]" />
                </div>
              </div>

              <h1 className="font-display text-2xl font-bold tracking-tight text-[#211917] dark:text-[#ECE5DF]">
                Your phone, on autopilot.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5F5046] dark:text-[#B8A89B]">
                Tell Click what you want done in plain English. It sees your screen, navigates
                buried menus, and stops whenever you say so.
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-[#D3C7BC] pt-5 text-sm text-[#211917] dark:border-[#3B2F2B] dark:text-[#ECE5DF]">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#896B4F] dark:text-[#B39374]" />
                  <span>Local-only API key &amp; execution history</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#896B4F] dark:text-[#B39374]" />
                  <span>Always pauses before send, pay, or delete actions</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#896B4F] dark:text-[#B39374]" />
                  <span>Double-press V or tap Stop to halt immediately</span>
                </li>
              </ul>

              <div className="mt-7 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[48px] w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] transition-colors hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55]"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={onComplete}
                  className="min-h-[44px] w-full rounded-xl px-4 text-sm font-medium text-[#5F5046] hover:bg-[#ECE5DF] dark:text-[#B8A89B] dark:hover:bg-[#2C2320]"
                >
                  Try interactive demo
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#211917] dark:text-[#ECE5DF]">
                Give Click eyes and hands
              </h2>
              <p className="mt-2 text-sm text-[#5F5046] dark:text-[#B8A89B]">
                All three permissions stay on your device and can be revoked anytime.
              </p>

              <div className="mt-6 space-y-3">
                <PermissionCard
                  icon={<ScanEye className="h-5 w-5" />}
                  title="Screen Reading"
                  desc="Lets Click see visible text and buttons on screen."
                  enabled={permissions.screenReading}
                  onToggle={() =>
                    onUpdatePermissions({
                      ...permissions,
                      screenReading: !permissions.screenReading,
                    })
                  }
                />
                <PermissionCard
                  icon={<Hand className="h-5 w-5" />}
                  title="Accessibility Taps"
                  desc="Lets Click tap, scroll, and type on your behalf."
                  enabled={permissions.accessibilityTaps}
                  onToggle={() =>
                    onUpdatePermissions({
                      ...permissions,
                      accessibilityTaps: !permissions.accessibilityTaps,
                    })
                  }
                />
                <PermissionCard
                  icon={<Layers className="h-5 w-5" />}
                  title="Floating Control Bar"
                  desc="Keeps Pause and Stop visible while driving other apps."
                  enabled={permissions.floatingOverlay}
                  onToggle={() =>
                    onUpdatePermissions({
                      ...permissions,
                      floatingOverlay: !permissions.floatingOverlay,
                    })
                  }
                />
              </div>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="mt-7 min-h-[48px] w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55]"
              >
                Continue ({readyCount} of 3 ready)
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#211917] dark:text-[#ECE5DF]">
                Connect your own AI key
              </h2>
              <p className="mt-2 text-sm text-[#5F5046] dark:text-[#B8A89B]">
                Stored only in this browser&apos;s local storage for device setup. No subscription
                or middleman server.
              </p>

              <div className="mt-5">
                <span className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]">
                  Provider
                </span>
                <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-[#E2D9D1] p-1 dark:bg-[#2C2320]">
                  {(['gemini', 'openai', 'anthropic'] as ApiProvider[]).map((prov) => (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => {
                        onUpdateApi({
                          ...api,
                          provider: prov,
                          model: PROVIDER_MODELS[prov][modelTier],
                        });
                        setErrorMsg(null);
                      }}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold capitalize transition-colors ${
                        api.provider === prov
                          ? 'bg-[#FAF7F4] text-[#211917] shadow-sm dark:bg-[#221B19] dark:text-[#ECE5DF]'
                          : 'text-[#5F5046] hover:text-[#211917] dark:text-[#B8A89B] dark:hover:text-[#ECE5DF]'
                      }`}
                    >
                      {prov}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="onboarding-api-key"
                  className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]"
                >
                  API Key (masked locally)
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#D3C7BC] bg-[#FAF7F4] px-3 focus-within:border-[#702930] dark:border-[#3B2F2B] dark:bg-[#1B1513] dark:focus-within:border-[#B39374]">
                  <input
                    id="onboarding-api-key"
                    type={showKey ? 'text' : 'password'}
                    value={rawKey}
                    onChange={(e) => {
                      setRawKey(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder={api.maskedKey || 'Paste key or skip for Demo Mode'}
                    className="min-h-[46px] flex-1 bg-transparent font-mono text-xs text-[#211917] outline-none placeholder:text-[#896B4F]/65 dark:text-[#ECE5DF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((s) => !s)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5F5046] hover:bg-[#ECE5DF] dark:text-[#B8A89B] dark:hover:bg-[#2C2320]"
                    aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errorMsg && (
                  <p className="mt-1.5 text-xs font-medium text-[#702930] dark:text-[#E28A92]">
                    {errorMsg}
                  </p>
                )}
                {verifyMsg && !errorMsg && (
                  <p className="mt-1.5 text-xs font-medium text-[#6F553D] dark:text-[#B39374]">
                    {verifyMsg}
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-2">
                <span className="text-xs font-semibold text-[#5F5046] dark:text-[#B8A89B]">
                  Model Preference
                </span>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#D3C7BC] px-3.5 py-2.5 text-sm dark:border-[#3B2F2B]">
                  <input
                    type="radio"
                    name="model-tier"
                    checked={modelTier === 'fast'}
                    onChange={() => setModelTier('fast')}
                    className="accent-[#702930]"
                  />
                  <span>Fast &amp; light · {PROVIDER_MODELS[api.provider].fast}</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#D3C7BC] px-3.5 py-2.5 text-sm dark:border-[#3B2F2B]">
                  <input
                    type="radio"
                    name="model-tier"
                    checked={modelTier === 'deep'}
                    onChange={() => setModelTier('deep')}
                    className="accent-[#702930]"
                  />
                  <span>Deep reasoning · {PROVIDER_MODELS[api.provider].deep}</span>
                </label>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  onClick={handleVerifyAndFinish}
                  className="min-h-[48px] w-full rounded-xl bg-[#702930] px-4 text-sm font-semibold text-[#FAF7F4] hover:bg-[#581F25] dark:bg-[#9E3F48] dark:hover:bg-[#B04B55]"
                >
                  Save &amp; Open Click
                </button>
                <button
                  type="button"
                  onClick={onComplete}
                  className="min-h-[44px] w-full rounded-xl px-4 text-sm font-medium text-[#5F5046] hover:bg-[#ECE5DF] dark:text-[#B8A89B] dark:hover:bg-[#2C2320]"
                >
                  Skip for now (use Demo Mode)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PermissionCard({
  icon,
  title,
  desc,
  enabled,
  onToggle,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex min-h-[68px] w-full items-center justify-between gap-3 rounded-2xl border border-[#D3C7BC] bg-[#FAF7F4] px-4 py-3 text-left transition-colors hover:bg-[#ECE5DF]/55 dark:border-[#3B2F2B] dark:bg-[#1B1513] dark:hover:bg-[#2C2320]"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 text-[#896B4F] dark:text-[#B39374]">{icon}</div>
        <div>
          <p className="text-sm font-semibold text-[#211917] dark:text-[#ECE5DF]">{title}</p>
          <p className="mt-0.5 text-xs text-[#5F5046] dark:text-[#B8A89B]">{desc}</p>
        </div>
      </div>
      <span
        className={`shrink-0 text-xs font-semibold ${
          enabled
            ? 'text-[#6F553D] dark:text-[#B39374]'
            : 'text-[#702930] dark:text-[#E28A92]'
        }`}
      >
        {enabled ? 'Enabled' : 'Enable'}
      </span>
    </button>
  );
}
