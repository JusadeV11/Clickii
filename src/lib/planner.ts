import type {
  ExecutionStep,
  Playbook,
  QuickRoutine,
  RunOutcome,
  RunRecord,
  SafetyGates,
  SensitivityCategory,
  TaskPlan,
} from '../types/click';

export const QUICK_ROUTINES: QuickRoutine[] = [
  {
    id: 'qr-instagram',
    goal: 'Turn off background data for Instagram',
    appName: 'Settings',
    meta: 'Settings · 6 steps',
  },
  {
    id: 'qr-expense',
    goal: 'Log $18.50 lunch expense',
    appName: 'Expenses',
    meta: 'Expenses · 4 steps',
  },
  {
    id: 'qr-night',
    goal: 'Switch display to night warm mode',
    appName: 'Settings',
    meta: 'Settings · 4 steps · Popup demo',
    simulatePopup: true,
  },
  {
    id: 'qr-text-alex',
    goal: 'Text Alex "Running 10m late, see you soon!"',
    appName: 'Messages',
    meta: 'Messages · asks before sending',
    requiresConfirm: true,
  },
];

export const INITIAL_PLAYBOOKS: Playbook[] = [
  {
    id: 'pb-expense',
    title: 'Log an expense',
    template: 'Log {amount} expense for {item}',
    appName: 'Expenses',
    description: 'Opens Expenses, fills amount and merchant note, and saves the entry.',
    usedCount: 12,
    variables: [
      { key: 'amount', label: 'Amount', defaultValue: '$24.00' },
      { key: 'item', label: 'Item or merchant', defaultValue: 'Coffee & pastry' },
    ],
  },
  {
    id: 'pb-bedtime',
    title: 'Quiet bedtime display',
    template: 'Switch display to night warm mode at {brightness} brightness',
    appName: 'Settings',
    description: 'Enables warm color filter and lowers screen brightness for night reading.',
    usedCount: 28,
    variables: [{ key: 'brightness', label: 'Brightness', defaultValue: '15%' }],
  },
  {
    id: 'pb-bg-data',
    title: 'Trim app background data',
    template: 'Turn off background data for {app}',
    appName: 'Settings',
    description: 'Navigates to App Info and switches off background mobile data usage.',
    usedCount: 4,
    variables: [{ key: 'app', label: 'App name', defaultValue: 'Instagram' }],
  },
];

export const INITIAL_HISTORY: RunRecord[] = [
  {
    id: 'run-seed-1',
    goal: 'Enable Bluetooth audio',
    appName: 'Settings',
    outcome: 'completed',
    stepCount: 4,
    durationSec: 9.4,
    timestampIso: '2027-01-01T11:20:00.000Z',
    dateLabel: 'Today',
    summaryResult: 'Bluetooth turned on and reconnected to Studio Buds.',
    estimatedCostUsd: 0.006,
    steps: [
      { title: 'Opened Settings app', actionType: 'open', coordsLabel: '[24, 180, 140, 232]', narration: 'Launching Settings from the home screen.' },
      { title: 'Tapped Connected devices', actionType: 'tap', coordsLabel: '[20, 260, 370, 318]', narration: 'Locating Bluetooth menu option.' },
      { title: 'Switched Bluetooth on', actionType: 'toggle', coordsLabel: '[296, 198, 356, 232]', narration: 'Toggling Bluetooth radio to enabled.' },
      { title: 'Verified Studio Buds active', actionType: 'verify', coordsLabel: '[20, 340, 370, 396]', narration: 'Confirmed audio device status reads Connected.' },
    ],
  },
  {
    id: 'run-seed-2',
    goal: 'Find order #4821 receipt',
    appName: 'Mail',
    outcome: 'completed',
    stepCount: 5,
    durationSec: 13.8,
    timestampIso: '2026-12-31T18:45:00.000Z',
    dateLabel: 'Yesterday',
    summaryResult: 'Opened invoice #4821 from Harbor Supply ($64.20).',
    estimatedCostUsd: 0.008,
    steps: [
      { title: 'Opened Mail app', actionType: 'open', coordsLabel: '[210, 180, 326, 232]', narration: 'Opening Mail from app drawer.' },
      { title: 'Tapped Search bar', actionType: 'tap', coordsLabel: '[24, 108, 366, 152]', narration: 'Focusing inbox search field.' },
      { title: 'Typed "4821"', actionType: 'type', coordsLabel: '[24, 108, 366, 152]', narration: 'Entering order reference number.' },
      { title: 'Opened Harbor Supply email', actionType: 'tap', coordsLabel: '[20, 212, 370, 290]', narration: 'Selecting matching receipt thread.' },
      { title: 'Verified total $64.20 visible', actionType: 'verify', coordsLabel: '[20, 320, 370, 410]', narration: 'Receipt details confirmed on screen.' },
    ],
  },
];

export function extractAmountAndItem(goal: string): { amount: string; item: string } {
  const amountMatch = goal.match(/\$?\d+(?:\.\d{1,2})?/);
  const amount = amountMatch
    ? amountMatch[0].startsWith('$')
      ? amountMatch[0]
      : `$${amountMatch[0]}`
    : '$18.50';

  const forMatch = goal.match(/for\s+(.+)$/i);
  if (forMatch && forMatch[1].trim()) {
    return { amount, item: forMatch[1].trim() };
  }

  const cleaned = goal
    .replace(/log|add|record|expense|spent/gi, '')
    .replace(/\$?\d+(?:\.\d{1,2})?/, '')
    .trim();

  return { amount, item: cleaned || 'Lunch' };
}

export function extractMessageDetails(goal: string): { recipient: string; message: string } {
  const quoteMatch = goal.match(/["']([^"']+)["']/);
  const nameMatch = goal.match(/(?:text|message|sms|send)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
  const recipient = nameMatch ? nameMatch[1].replace(/\b(to|that|saying)\b/i, '').trim() || 'Alex' : 'Alex';
  const message = quoteMatch ? quoteMatch[1] : 'Running 10m late, see you soon!';
  return { recipient, message };
}

export function interpolatePlaybook(
  template: string,
  values: Record<string, string>
): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const val = values[key]?.trim();
    return val ? val : `{${key}}`;
  });
}

export function shouldRequireConfirmation(
  step: ExecutionStep,
  safety: SafetyGates
): boolean {
  if (!step.sensitive) return false;
  const cat: SensitivityCategory = step.sensitive.category;
  return Boolean(safety[cat]);
}

export function buildPlanForGoal(
  rawGoal: string,
  options?: { simulatePopup?: boolean }
): TaskPlan {
  const goal = rawGoal.trim();
  const lower = goal.toLowerCase();
  const id = `plan-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // 1. Instagram / App background data
  if (lower.includes('background data') || lower.includes('instagram')) {
    const appMatch = goal.match(/for\s+([A-Za-z0-9]+)/i);
    const targetApp = appMatch ? appMatch[1] : 'Instagram';
    return {
      id,
      goal,
      appName: 'Settings',
      summaryResult: `Background data is now turned off for ${targetApp}.`,
      reversible: true,
      undoLabel: `Turn ${targetApp} background data back on`,
      beforeSnapshotLabel: 'Background data',
      beforeSnapshotValue: 'ON',
      afterSnapshotLabel: 'Background data',
      afterSnapshotValue: 'OFF',
      estimatedCostUsd: 0.009,
      steps: [
        {
          id: 'ig-1',
          screen: 'home',
          title: 'Open Settings app',
          narration: 'Tapping Settings from your home screen.',
          reasoning: 'Matched icon label "Settings" in upper dock grid.',
          actionType: 'open',
          coordsLabel: '[14, 30, 32, 46]',
          target: { x: 10, y: 26, w: 24, h: 15, label: 'Open Settings' },
        },
        {
          id: 'ig-2',
          screen: 'settings_root',
          title: 'Tap Apps menu',
          narration: 'Navigating to Apps inside system settings.',
          reasoning: 'Located row labeled "Apps" with subtitle "Permissions & data".',
          actionType: 'tap',
          coordsLabel: '[6, 38, 94, 51]',
          target: { x: 5, y: 39, w: 90, h: 13, label: 'Next tap: Apps' },
        },
        {
          id: 'ig-3',
          screen: 'settings_apps',
          title: `Select ${targetApp}`,
          narration: `Scrolling app list and selecting ${targetApp}.`,
          reasoning: `Found matching entry "${targetApp}" in recently used apps.`,
          actionType: 'tap',
          coordsLabel: '[6, 26, 94, 39]',
          target: { x: 5, y: 26, w: 90, h: 13, label: `Select ${targetApp}` },
        },
        {
          id: 'ig-4',
          screen: 'instagram_info',
          title: 'Tap Mobile data & Wi-Fi',
          narration: 'Opening network usage options for this app.',
          reasoning: 'Reading menu labels to locate background data toggle.',
          actionType: 'tap',
          coordsLabel: '[6, 52, 94, 65]',
          target: { x: 5, y: 52, w: 90, h: 13, label: 'Next tap: Mobile data' },
        },
        {
          id: 'ig-5',
          screen: 'instagram_data',
          title: 'Toggle Background data off',
          narration: `Switching off background mobile data for ${targetApp}.`,
          reasoning: 'Toggle state reads ON; dispatching single tap to disable.',
          actionType: 'toggle',
          coordsLabel: '[72, 42, 94, 53]',
          target: { x: 6, y: 40, w: 88, h: 14, label: 'Toggle OFF' },
        },
        {
          id: 'ig-6',
          screen: 'instagram_data_off',
          title: 'Verify switch is disabled',
          narration: `Confirmed ${targetApp} background data is now off.`,
          reasoning: 'Screen re-read confirms switch value = OFF.',
          actionType: 'verify',
          coordsLabel: '[72, 42, 94, 53]',
          target: { x: 6, y: 40, w: 88, h: 14, label: 'Verified: OFF' },
        },
      ],
    };
  }

  // 2. Expense logging
  if (lower.includes('expense') || lower.includes('lunch') || lower.includes('spent') || lower.includes('$')) {
    const { amount, item } = extractAmountAndItem(goal);
    return {
      id,
      goal,
      appName: 'Expenses',
      summaryResult: `Saved ${amount} expense under Food & Dining ("${item}").`,
      reversible: true,
      undoLabel: `Delete ${amount} entry`,
      beforeSnapshotLabel: 'Month total',
      beforeSnapshotValue: '$412.00',
      afterSnapshotLabel: 'Month total',
      afterSnapshotValue: amount === '$18.50' ? '$430.50' : `+${amount}`,
      estimatedCostUsd: 0.007,
      steps: [
        {
          id: 'ex-1',
          screen: 'home',
          title: 'Open Expenses app',
          narration: 'Launching Expenses from your home screen.',
          reasoning: 'Matched launcher icon label "Expenses".',
          actionType: 'open',
          coordsLabel: '[38, 26, 62, 41]',
          target: { x: 38, y: 26, w: 24, h: 15, label: 'Open Expenses' },
        },
        {
          id: 'ex-2',
          screen: 'expenses_home',
          title: 'Tap Add expense',
          narration: 'Opening the new entry form.',
          reasoning: 'Primary button labeled "+ Add expense" anchored at bottom.',
          actionType: 'tap',
          coordsLabel: '[12, 76, 88, 86]',
          target: { x: 8, y: 74, w: 84, h: 12, label: 'Add expense' },
        },
        {
          id: 'ex-3',
          screen: 'expenses_form',
          title: `Enter ${amount} & "${item}"`,
          narration: `Typing ${amount} into amount and "${item}" into note.`,
          reasoning: 'Detected labeled Amount and Merchant inputs.',
          actionType: 'type',
          coordsLabel: '[8, 26, 92, 54]',
          target: { x: 6, y: 26, w: 88, h: 28, label: `Type ${amount}` },
        },
        {
          id: 'ex-4',
          screen: 'expenses_saved',
          title: 'Save & verify entry',
          narration: `Saved "${item}" (${amount}) and verified list updated.`,
          reasoning: 'Top transaction row now displays matching amount and label.',
          actionType: 'verify',
          coordsLabel: '[6, 40, 94, 54]',
          target: { x: 6, y: 40, w: 88, h: 14, label: 'Verified saved' },
        },
      ],
    };
  }

  // 3. Messages / Texting (triggers Confirmation Gate!)
  if (lower.includes('text ') || lower.includes('message ') || lower.includes('sms') || lower.includes('alex')) {
    const { recipient, message } = extractMessageDetails(goal);
    return {
      id,
      goal,
      appName: 'Messages',
      summaryResult: `Sent "${message}" to ${recipient}.`,
      reversible: false,
      beforeSnapshotLabel: 'Message status',
      beforeSnapshotValue: 'Draft only',
      afterSnapshotLabel: 'Message status',
      afterSnapshotValue: 'Sent',
      estimatedCostUsd: 0.008,
      steps: [
        {
          id: 'msg-1',
          screen: 'home',
          title: 'Open Messages app',
          narration: 'Opening Messages from your home screen.',
          reasoning: 'Found icon labeled "Messages" in dock.',
          actionType: 'open',
          coordsLabel: '[66, 26, 90, 41]',
          target: { x: 66, y: 26, w: 24, h: 15, label: 'Open Messages' },
        },
        {
          id: 'msg-2',
          screen: 'messages_list',
          title: `Open chat with ${recipient}`,
          narration: `Selecting the recent thread with ${recipient}.`,
          reasoning: `Matched contact row "${recipient} Chen".`,
          actionType: 'tap',
          coordsLabel: '[6, 24, 94, 38]',
          target: { x: 6, y: 24, w: 88, h: 14, label: `Chat: ${recipient}` },
        },
        {
          id: 'msg-3',
          screen: 'messages_draft',
          title: 'Draft message & pause to confirm',
          narration: `Prepared "${message}". Waiting for your approval before tapping Send.`,
          reasoning: 'Outgoing message detected; paused under Messages safety gate.',
          actionType: 'tap',
          coordsLabel: '[66, 75, 92, 85]',
          target: { x: 64, y: 74, w: 28, h: 11, label: 'Confirm Send' },
          sensitive: {
            category: 'messages',
            actionTitle: 'Send a message in Messages',
            appName: 'Messages',
            summaryFields: [
              { label: 'Recipient', value: `${recipient} Chen` },
              { label: 'Message', value: `"${message}"` },
            ],
            ctaLabel: 'Approve & Send',
          },
        },
        {
          id: 'msg-4',
          screen: 'messages_sent',
          title: 'Confirm message delivered',
          narration: `Message to ${recipient} shows Delivered.`,
          reasoning: 'Outgoing bubble visible with timestamp and receipt.',
          actionType: 'verify',
          coordsLabel: '[22, 54, 92, 68]',
          target: { x: 18, y: 54, w: 76, h: 15, label: 'Delivered' },
        },
      ],
    };
  }

  // 4. Display / Night warm / Brightness (includes optional popup recovery!)
  if (lower.includes('display') || lower.includes('night') || lower.includes('warm') || lower.includes('brightness') || lower.includes('bedtime')) {
    const withPopup = options?.simulatePopup ?? true;
    return {
      id,
      goal,
      appName: 'Settings',
      summaryResult: 'Display switched to Night Warm mode with eye-comfort filter enabled.',
      reversible: true,
      undoLabel: 'Restore daylight display',
      beforeSnapshotLabel: 'Night Warm',
      beforeSnapshotValue: 'OFF',
      afterSnapshotLabel: 'Night Warm',
      afterSnapshotValue: 'ON',
      estimatedCostUsd: 0.007,
      steps: [
        {
          id: 'ds-1',
          screen: 'home',
          title: 'Open Settings app',
          narration: 'Opening system Settings.',
          reasoning: 'Matched icon "Settings".',
          actionType: 'open',
          coordsLabel: '[10, 26, 34, 41]',
          target: { x: 10, y: 26, w: 24, h: 15, label: 'Open Settings' },
        },
        {
          id: 'ds-2',
          screen: 'settings_root',
          title: 'Tap Display',
          narration: 'Opening Display & brightness preferences.',
          reasoning: 'Located row labeled "Display".',
          actionType: 'tap',
          coordsLabel: '[5, 53, 95, 66]',
          target: { x: 5, y: 53, w: 90, h: 13, label: 'Next tap: Display' },
        },
        {
          id: 'ds-3',
          screen: 'settings_display',
          title: 'Toggle Night Warm filter',
          narration: 'Enabling warmer screen tint for low-light reading.',
          reasoning: 'Target toggle sits beside "Night Warm mode".',
          actionType: 'toggle',
          coordsLabel: '[6, 40, 94, 54]',
          target: { x: 6, y: 40, w: 88, h: 14, label: 'Toggle Night Warm' },
          blocker: withPopup
            ? {
                title: 'Paused — unexpected popup',
                reason: 'A system tip prompt covered the Night Warm toggle Click expected to tap.',
                popupScreen: 'settings_display_popup',
                retryActionLabel: 'Dismiss popup & retry step',
              }
            : undefined,
        },
        {
          id: 'ds-4',
          screen: 'settings_display_warm',
          title: 'Verify Night Warm active',
          narration: 'Confirmed Night Warm filter is now turned on.',
          reasoning: 'Switch state reads ON and warm tint active.',
          actionType: 'verify',
          coordsLabel: '[6, 40, 94, 54]',
          target: { x: 6, y: 40, w: 88, h: 14, label: 'Verified: ON' },
        },
      ],
    };
  }

  // 5. Fallback / Mail / General goal
  return {
    id,
    goal,
    appName: lower.includes('mail') || lower.includes('receipt') || lower.includes('order') ? 'Mail' : 'Settings',
    summaryResult: `Completed "${goal}" and verified the updated screen state.`,
    reversible: false,
    beforeSnapshotLabel: 'Task state',
    beforeSnapshotValue: 'Pending',
    afterSnapshotLabel: 'Task state',
    afterSnapshotValue: 'Verified',
    estimatedCostUsd: 0.008,
    steps: [
      {
        id: 'gen-1',
        screen: 'home',
        title: 'Open Mail app',
        narration: `Starting "${goal}" by opening the matching app.`,
        reasoning: 'Selected best matching launcher icon for this goal.',
        actionType: 'open',
        coordsLabel: '[10, 48, 34, 62]',
        target: { x: 10, y: 48, w: 24, h: 14, label: 'Open Mail' },
      },
      {
        id: 'gen-2',
        screen: 'mail_inbox',
        title: 'Tap Search field',
        narration: 'Focusing search to locate relevant items quickly.',
        reasoning: 'Detected accessible search bar at top of inbox.',
        actionType: 'tap',
        coordsLabel: '[6, 16, 94, 26]',
        target: { x: 6, y: 16, w: 88, h: 10, label: 'Search' },
      },
      {
        id: 'gen-3',
        screen: 'mail_search',
        title: 'Open top matching result',
        narration: 'Reviewing matching thread for your request.',
        reasoning: 'Top result matches keywords with highest confidence.',
        actionType: 'tap',
        coordsLabel: '[6, 30, 94, 44]',
        target: { x: 6, y: 30, w: 88, h: 14, label: 'Open result' },
      },
      {
        id: 'gen-4',
        screen: 'mail_receipt',
        title: 'Confirm details on screen',
        narration: 'Verified requested information is visible.',
        reasoning: 'Final screen read matches user intent.',
        actionType: 'verify',
        coordsLabel: '[6, 26, 94, 56]',
        target: { x: 6, y: 26, w: 88, h: 30, label: 'Verified' },
      },
    ],
  };
}

export function filterHistory(
  records: RunRecord[],
  filter: 'all' | RunOutcome,
  query: string
): RunRecord[] {
  const q = query.trim().toLowerCase();
  return records.filter((rec) => {
    const matchesStatus = filter === 'all' ? true : rec.outcome === filter;
    if (!matchesStatus) return false;
    if (!q) return true;
    return (
      rec.goal.toLowerCase().includes(q) ||
      rec.appName.toLowerCase().includes(q) ||
      rec.summaryResult.toLowerCase().includes(q)
    );
  });
}

export function formatDuration(seconds: number): string {
  if (seconds < 1) return '<1s';
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return `${mins}m ${rem}s`;
}

export function maskApiKey(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 6) return '••••••';
  return `${'•'.repeat(12)}${trimmed.slice(-4)}`;
}
