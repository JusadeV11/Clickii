import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onFinish: () => void;
  durationMs?: number;
}

const STAGES = [
  'Preparing your local workspace',
  'Verifying on-device safety gates',
  'Ready to act',
];

export function LoadingScreen({
  onFinish,
  durationMs = 1900,
}: LoadingScreenProps) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStageIndex(1), Math.floor(durationMs * 0.42));
    const t2 = window.setTimeout(() => setStageIndex(2), Math.floor(durationMs * 0.82));
    const done = window.setTimeout(() => onFinish(), durationMs);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(done);
    };
  }, [durationMs, onFinish]);

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-between bg-[#ECE5DF] px-6 py-10 text-[#211917] dark:bg-[#161110] dark:text-[#ECE5DF]"
      role="status"
      aria-live="polite"
      data-testid="loading-screen"
    >
      {/* Top quiet header spacer */}
      <div className="flex w-full max-w-sm items-center justify-end">
        <button
          type="button"
          onClick={onFinish}
          className="min-h-[40px] rounded-lg px-3 text-xs font-semibold text-[#5F5046] transition-colors hover:text-[#211917] dark:text-[#B8A89B] dark:hover:text-[#ECE5DF]"
        >
          Skip
        </button>
      </div>

      {/* Centered focal emblem & progress */}
      <div className="flex w-full max-w-xs flex-col items-center text-center">
        {/* Custom minimal phone + tap reticle mark in Burgundy & Bronze */}
        <div className="relative flex h-28 w-28 items-center justify-center">
          <div
            className="animate-reticle-lock absolute inset-2 rounded-[26px] border-2 border-[#896B4F]/55 dark:border-[#B39374]/50"
            aria-hidden="true"
          />
          <div className="relative flex h-[74px] w-[52px] items-center justify-center rounded-2xl border-[2.5px] border-[#211917] bg-[#FAF7F4] shadow-sm dark:border-[#ECE5DF] dark:bg-[#221B19]">
            <div className="h-6 w-6 rounded-lg border-2 border-[#702930] bg-[#702930]/12 dark:border-[#C26069] dark:bg-[#C26069]/15" />
            <span
              className="absolute bottom-1.5 h-1 w-5 rounded-full bg-[#896B4F]/60 dark:bg-[#B39374]/60"
              aria-hidden="true"
            />
          </div>
          {/* Corner framing ticks */}
          <span className="absolute left-0 top-0 h-3.5 w-3.5 rounded-tl-md border-l-2 border-t-2 border-[#702930] dark:border-[#C26069]" aria-hidden="true" />
          <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-tr-md border-r-2 border-t-2 border-[#702930] dark:border-[#C26069]" aria-hidden="true" />
          <span className="absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl-md border-b-2 border-l-2 border-[#702930] dark:border-[#C26069]" aria-hidden="true" />
          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-br-md border-b-2 border-r-2 border-[#702930] dark:border-[#C26069]" aria-hidden="true" />
        </div>

        <h1 className="mt-7 font-display text-4xl font-extrabold tracking-tight text-[#211917] dark:text-[#ECE5DF]">
          Click
        </h1>
        <p className="mt-2 text-sm text-[#5F5046] dark:text-[#B8A89B]">
          Autonomous phone control, on your terms.
        </p>

        {/* Smooth compositor-only progress bar */}
        <div
          className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-[#D9CEC4] dark:bg-[#2C2320]"
          aria-hidden="true"
        >
          <div className="animate-load-bar h-full w-full rounded-full bg-[#702930] dark:bg-[#9E3F48]" />
        </div>

        <p className="mt-3.5 min-h-[20px] font-mono text-xs text-[#5F5046] dark:text-[#B8A89B]">
          {STAGES[stageIndex]}
        </p>
      </div>

      {/* Bottom privacy line */}
      <p className="text-center text-xs text-[#5F5046] dark:text-[#B8A89B]">
        Local-first · Your key · No third-party relay
      </p>
    </div>
  );
}
