import { STALL_THRESHOLD_HOURS } from './types';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'for', 'on', 'with',
  'is', 'are', 'was', 'were', 'be', 'been', 'it', 'this', 'that', 'we',
  'our', 'can', 'could', 'would', 'should', 'please', 'request', 'approval',
]);

/** Lowercase alphanumeric tokens of length >= 3, minus stopwords. */
export function tokenize(text) {
  if (!text) return new Set();
  return new Set(
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/[\s-]+/)
      .filter((t) => t.length >= 3 && !STOPWORDS.has(t)),
  );
}

/**
 * Deterministic stall evaluation. Pure function — no I/O, no LLM.
 * @param {object} issue  normalized issue: { key, statusCategory, updated, labels, summary }
 * @param {number} [now]  epoch ms, injectable for tests
 * @returns {import('./types').StallSignals}
 */
export function computeStallSignals(issue, now = Date.now()) {
  const signals = [];
  const updatedMs = issue.updated ? Date.parse(issue.updated) : NaN;
  const ageHours = Number.isFinite(updatedMs)
    ? Math.max(0, (now - updatedMs) / 3_600_000)
    : null;

  const statusCategory = issue.statusCategory || 'indeterminate';
  const done = statusCategory === 'done';

  if (ageHours !== null && ageHours > STALL_THRESHOLD_HOURS) {
    signals.push(`no activity for ${Math.floor(ageHours)}h (> ${STALL_THRESHOLD_HOURS}h)`);
  }
  if ((issue.labels || []).includes('approval-pending')) {
    signals.push('label approval-pending is set');
  }
  if ((issue.labels || []).includes('waiting-on-approver')) {
    signals.push('label waiting-on-approver is set');
  }
  if (signals.length > 0 && statusCategory === 'indeterminate') {
    signals.push('status is in an indeterminate (waiting) state');
  }

  return {
    issueKey: issue.key,
    isStalled: !done && signals.length > 0,
    ageHours: ageHours === null ? null : Math.round(ageHours * 10) / 10,
    statusCategory,
    signals,
    lastActor: issue.lastActorAccountId || null,
  };
}
