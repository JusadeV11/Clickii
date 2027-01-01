import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPlanForGoal,
  extractAmountAndItem,
  extractMessageDetails,
  filterHistory,
  formatDuration,
  INITIAL_HISTORY,
  interpolatePlaybook,
  maskApiKey,
  shouldRequireConfirmation,
} from './planner';
import { DEFAULT_SETTINGS } from './storage';

test('buildPlanForGoal generates Instagram background data plan', () => {
  const plan = buildPlanForGoal('Turn off background data for Instagram');
  assert.equal(plan.appName, 'Settings');
  assert.equal(plan.steps.length, 6);
  assert.equal(plan.reversible, true);
  assert.equal(plan.afterSnapshotValue, 'OFF');
});

test('buildPlanForGoal extracts expense amount and merchant note', () => {
  const { amount, item } = extractAmountAndItem('Log $18.50 expense for Tacos');
  assert.equal(amount, '$18.50');
  assert.equal(item, 'Tacos');

  const plan = buildPlanForGoal('Log $18.50 lunch expense');
  assert.equal(plan.appName, 'Expenses');
  assert.match(plan.summaryResult, /\$18\.50/);
});

test('buildPlanForGoal marks outgoing message with confirmation gate', () => {
  const details = extractMessageDetails('Text Maya "See you at 5"');
  assert.equal(details.recipient, 'Maya');
  assert.equal(details.message, 'See you at 5');

  const plan = buildPlanForGoal('Text Alex "Running 10m late"');
  const gatedStep = plan.steps.find((step) => step.sensitive);
  assert.ok(gatedStep, 'Expected a sensitive confirmation step');
  assert.equal(shouldRequireConfirmation(gatedStep, DEFAULT_SETTINGS.safety), true);
  assert.equal(
    shouldRequireConfirmation(gatedStep, { ...DEFAULT_SETTINGS.safety, messages: false }),
    false
  );
});

test('buildPlanForGoal supports simulated popup blocker for display task', () => {
  const withPopup = buildPlanForGoal('Switch display to night warm mode', {
    simulatePopup: true,
  });
  assert.ok(withPopup.steps.some((step) => step.blocker));

  const withoutPopup = buildPlanForGoal('Switch display to night warm mode', {
    simulatePopup: false,
  });
  assert.equal(withoutPopup.steps.some((step) => step.blocker), false);
});

test('interpolatePlaybook fills variable slots cleanly', () => {
  const result = interpolatePlaybook('Log {amount} expense for {item}', {
    amount: '$12.25',
    item: 'Matcha',
  });
  assert.equal(result, 'Log $12.25 expense for Matcha');
});

test('filterHistory filters by outcome and search query', () => {
  const all = filterHistory(INITIAL_HISTORY, 'all', '');
  assert.equal(all.length, 2);

  const byQuery = filterHistory(INITIAL_HISTORY, 'completed', '4821');
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].appName, 'Mail');

  const stopped = filterHistory(INITIAL_HISTORY, 'stopped', '');
  assert.equal(stopped.length, 0);
});

test('maskApiKey keeps only last four chars visible', () => {
  assert.equal(maskApiKey('AIzaSyTestKey123456'), '••••••••••••3456');
  assert.equal(maskApiKey('short'), '••••••');
  assert.equal(maskApiKey(''), '');
});

test('formatDuration produces crisp human labels', () => {
  assert.equal(formatDuration(0.4), '<1s');
  assert.equal(formatDuration(14.2), '14.2s');
  assert.equal(formatDuration(75), '1m 15s');
});
