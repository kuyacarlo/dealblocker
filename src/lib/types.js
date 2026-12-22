/**
 * Core data shapes for DealBlocker Radar.
 *
 * Design rule (CONSTRAINTS.md): "similar" is advisory. Every precedent carries
 * a confidence label computed from deterministic signals only — labels, request
 * type, keyword overlap, policy-page links. The LLM may explain a result but
 * never creates or ranks one.
 */

/**
 * @typedef {'high'|'medium'|'low'} Confidence
 *   high   = same request type + shared labels + keyword overlap
 *   medium = two of the three deterministic signals match
 *   low    = single weak signal (keyword overlap only)
 */

/**
 * @typedef {Object} StallSignals
 * @property {string} issueKey
 * @property {boolean} isStalled        true when age > STALL_THRESHOLD_HOURS and not done
 * @property {number} ageHours          hours since last activity (updated field)
 * @property {string} statusCategory    Jira statusCategory key: new|indeterminate|done
 * @property {string[]} signals          human-readable reasons it stalled
 * @property {string|null} lastActor     accountId of last visible actor, if known
 */

/**
 * @typedef {Object} Precedent
 * @property {'issue'|'page'} kind
 * @property {string} key               issue key (SEC-12) or page id
 * @property {string} title
 * @property {string} url               link to source object
 * @property {Confidence} confidence
 * @property {number} score             deterministic score, higher = better
 * @property {string[]} matchedSignals  which deterministic signals fired
 * @property {string|null} approverAccountId  accountId credited on the resolved issue, if visible
 * @property {string|null} decidedAt    ISO timestamp of resolution, if known
 */

/**
 * @typedef {Object} PrecedentCard
 * @property {string} issueKey
 * @property {StallSignals} stall
 * @property {Precedent[]} precedents   ranked, permission-filtered, advisory
 * @property {string[]} notes           e.g. "TWG unavailable, REST fallback used"
 * @property {string} generatedAt       ISO timestamp
 * @property {boolean} degraded         true when a data source failed open
 */

export const STALL_THRESHOLD_HOURS = 48;
