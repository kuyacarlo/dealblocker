import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStallSignals, tokenize } from '../src/lib/stall.js';
import { STALL_THRESHOLD_HOURS } from '../src/lib/types.js';

const H = 3_600_000;
const NOW = Date.parse('2026-12-06T12:00:00.000Z');
const ago = (hours) => new Date(NOW - hours * H).toISOString();

// ---------- tokenize ----------

test('tokenize: returns a Set of lowercase alphanumeric tokens', () => {
  const t = tokenize('EU Data-Retention DPA v2');
  assert.ok(t instanceof Set);
  assert.deepEqual([...t].sort(), ['data', 'dpa', 'retention']);
});

test('tokenize: null, undefined, empty, non-string input -> empty set', () => {
  for (const v of [null, undefined, '', 0, false]) {
    assert.equal(tokenize(v).size, 0, `input ${v}`);
  }
});

test('tokenize: stopwords and short tokens removed', () => {
  const t = tokenize('the and for we can it is to approval request');
  assert.equal(t.size, 0);
});

test('tokenize: non-stopword 3+ char words survive', () => {
  const t = tokenize('you all');
  assert.deepEqual([...t].sort(), ['all', 'you']); // neither is a stopword
});

test('tokenize: words under 3 chars dropped, digits kept', () => {
  const t = tokenize('go to EU region 360');
  assert.deepEqual([...t].sort(), ['360', 'region']);
});

test('tokenize: punctuation stripped, hyphens split', () => {
  const t = tokenize('data-retention (override)! SOC2,report');
  assert.ok(t.has('data') && t.has('retention') && t.has('override'));
  assert.ok(t.has('soc2') && t.has('report'));
});

// ---------- computeStallSignals: age threshold ----------

test('stall: fresh open issue is not stalled', () => {
  const r = computeStallSignals(
    { key: 'A-1', statusCategory: 'new', updated: ago(1), labels: [] },
    NOW,
  );
  assert.equal(r.isStalled, false);
  assert.equal(r.signals.length, 0);
  assert.equal(r.ageHours, 1);
});

test('stall: activity older than 48h stalls an open issue', () => {
  const r = computeStallSignals(
    { key: 'A-2', statusCategory: 'indeterminate', updated: ago(72), labels: [] },
    NOW,
  );
  assert.equal(r.isStalled, true);
  assert.ok(r.signals.some((s) => s.includes('no activity for 72h')));
  assert.ok(r.signals.some((s) => s.includes('indeterminate')));
});

test('stall: exactly 48h is NOT stalled (strict >)', () => {
  const r = computeStallSignals(
    { key: 'A-3', statusCategory: 'new', updated: ago(STALL_THRESHOLD_HOURS), labels: [] },
    NOW,
  );
  assert.equal(r.isStalled, false);
  assert.equal(r.signals.length, 0);
});

test('stall: 48h + 1 minute IS stalled', () => {
  const updated = new Date(NOW - STALL_THRESHOLD_HOURS * H - 60_000).toISOString();
  const r = computeStallSignals({ key: 'A-4', statusCategory: 'new', updated, labels: [] }, NOW);
  assert.equal(r.isStalled, true);
});

test('stall: <1h old issue still stalls on waiting labels', () => {
  // The "waiting on approver" case: brand-new request, no 48h signal yet.
  const r = computeStallSignals(
    {
      key: 'A-5',
      statusCategory: 'indeterminate',
      updated: ago(0.5),
      labels: ['approval-pending', 'waiting-on-approver'],
    },
    NOW,
  );
  assert.equal(r.isStalled, true);
  assert.equal(r.ageHours, 0.5);
  assert.ok(!r.signals.some((s) => s.includes('no activity')), 'no age signal under 1h');
  assert.ok(r.signals.some((s) => s.includes('approval-pending')));
  assert.ok(r.signals.some((s) => s.includes('waiting-on-approver')));
});

test('stall: sub-hour age rounds to one decimal', () => {
  const r = computeStallSignals(
    { key: 'A-6', statusCategory: 'new', updated: ago(0.26), labels: [] },
    NOW,
  );
  assert.equal(r.ageHours, 0.3);
});

// ---------- status / done ----------

test('stall: done issue is never stalled even when old and labeled', () => {
  const r = computeStallSignals(
    {
      key: 'A-7',
      statusCategory: 'done',
      updated: ago(240),
      labels: ['approval-pending', 'waiting-on-approver'],
    },
    NOW,
  );
  assert.equal(r.isStalled, false);
  // Signals are still computed (observability), only isStalled is gated.
  assert.ok(r.signals.length >= 3);
});

test('stall: fresh indeterminate issue is NOT stalled without age or label trigger', () => {
  const r = computeStallSignals({ key: 'A-8', updated: ago(1), labels: [] }, NOW);
  assert.equal(r.statusCategory, 'indeterminate');
  assert.deepEqual(r.signals, []);
  assert.equal(r.isStalled, false);
});

// ---------- missing / malformed fields ----------

test('stall: missing updated -> ageHours null, label signals still work', () => {
  const r = computeStallSignals(
    { key: 'A-9', statusCategory: 'new', labels: ['approval-pending'] },
    NOW,
  );
  assert.equal(r.ageHours, null);
  assert.equal(r.isStalled, true);
  assert.ok(r.signals.some((s) => s.includes('approval-pending')));
});

test('stall: unparseable updated -> ageHours null', () => {
  const r = computeStallSignals(
    { key: 'A-10', statusCategory: 'new', updated: 'not-a-date', labels: [] },
    NOW,
  );
  assert.equal(r.ageHours, null);
  assert.equal(r.isStalled, false);
});

test('stall: future updated clamps ageHours to 0', () => {
  const r = computeStallSignals(
    { key: 'A-11', statusCategory: 'new', updated: ago(-5), labels: [] },
    NOW,
  );
  assert.equal(r.ageHours, 0);
  assert.equal(r.isStalled, false);
});

test('stall: no labels, no updated, missing status -> not stalled', () => {
  const r = computeStallSignals({ key: 'A-12' }, NOW);
  assert.equal(r.isStalled, false);
  assert.deepEqual(r.signals, []);
});

test('stall: lastActorAccountId passthrough', () => {
  const withActor = computeStallSignals(
    { key: 'A-13', statusCategory: 'new', updated: ago(1), labels: [], lastActorAccountId: 'acct:123' },
    NOW,
  );
  assert.equal(withActor.lastActor, 'acct:123');
  const without = computeStallSignals(
    { key: 'A-14', statusCategory: 'new', updated: ago(1), labels: [] },
    NOW,
  );
  assert.equal(without.lastActor, null);
});

test('stall: non-stall labels do not fire', () => {
  const r = computeStallSignals(
    { key: 'A-15', statusCategory: 'new', updated: ago(1), labels: ['security-review', 'dealblocker-demo'] },
    NOW,
  );
  assert.equal(r.isStalled, false);
  assert.equal(r.signals.length, 0);
});
