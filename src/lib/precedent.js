import { tokenize } from './stall';

/**
 * Deterministic precedent ranking. No LLM anywhere in this file.
 *
 * Signals (all boolean/countable):
 *  1. requestTypeMatch  — candidate issue type equals the stalled request's
 *  2. labelOverlap      — shared labels between stalled request and candidate
 *  3. keywordOverlap    — token intersection of summaries/descriptions
 *  4. policyLink        — candidate references a Confluence policy page id
 *
 * Confidence is derived ONLY from how many independent signal classes fired:
 *   high   = requestType + (labelOverlap or keywordOverlap) + at least one more
 *   medium = exactly two signal classes
 *   low    = one signal class
 */

const WEIGHTS = {
  requestTypeMatch: 3,
  labelOverlap: 2,
  policyLink: 2,
};

function overlapRatio(a, b) {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const t of a) if (b.has(t)) shared++;
  return shared / Math.min(a.size, b.size);
}

/**
 * @param {object} stalled   normalized stalled issue (see lib/rest normalizeIssue)
 * @param {object[]} candidates resolved issues (normalized)
 * @param {object[]} pages    Confluence policy pages {key,title,url,excerpt}
 * @param {string} [queryText] extra query text (e.g. agent-supplied query)
 * @param {string} [siteUrl]  e.g. https://site.atlassian.net — makes links absolute
 * @returns {import('./types').Precedent[]}
 */
export function rankPrecedents(stalled, candidates, pages = [], queryText = '', siteUrl = '') {
  const stalledTokens = tokenize(
    [stalled.summary, stalled.description, stalled.issueType, queryText].join(' '),
  );
  const stalledLabels = new Set(stalled.labels || []);

  const issuePrecedents = (candidates || [])
    .filter((c) => c.statusCategory === 'done' || c.resolutiondate)
    .map((c) => scoreIssue(c, stalled, stalledTokens, stalledLabels, pages, siteUrl))
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const pagePrecedents = (pages || [])
    .map((p) => scorePage(p, stalledTokens, siteUrl))
    .filter((p) => p !== null && p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return [...issuePrecedents, ...pagePrecedents];
}

function scoreIssue(candidate, stalled, stalledTokens, stalledLabels, pages, siteUrl) {
  const matchedSignals = [];
  let score = 0;

  if (stalled.issueType && candidate.issueType === stalled.issueType) {
    matchedSignals.push('same request type');
    score += WEIGHTS.requestTypeMatch;
  }

  const sharedLabels = (candidate.labels || []).filter((l) => stalledLabels.has(l));
  if (sharedLabels.length > 0) {
    matchedSignals.push(`shared labels: ${sharedLabels.join(', ')}`);
    score += WEIGHTS.labelOverlap;
  }

  const candidateTokens = tokenize(
    [candidate.summary, candidate.description, candidate.issueType].join(' '),
  );
  const kwRatio = overlapRatio(stalledTokens, candidateTokens);
  if (kwRatio >= 0.2) {
    matchedSignals.push(`keyword overlap ${Math.round(kwRatio * 100)}%`);
    // Tiered: strong overlap earns more than a passing resemblance.
    score += kwRatio >= 0.6 ? 3 : kwRatio >= 0.35 ? 2 : 1;
  }

  // Policy-link signal: candidate text mentions a seeded policy page id/title.
  const candidateText = `${candidate.summary} ${candidate.description}`.toLowerCase();
  const linkedPage = (pages || []).find(
    (p) =>
      (p.key && candidateText.includes(String(p.key))) ||
      (p.title && candidateText.includes(p.title.toLowerCase())),
  );
  if (linkedPage) {
    matchedSignals.push(`links policy page ${linkedPage.title}`);
    score += WEIGHTS.policyLink;
  }

  return {
    kind: 'issue',
    key: candidate.key,
    title: candidate.summary,
    url: siteUrl ? `${siteUrl}/browse/${candidate.key}` : `/browse/${candidate.key}`,
    confidence: confidenceFor(matchedSignals, score),
    score,
    matchedSignals,
    approverAccountId: candidate.assigneeAccountId || null,
    approverName: candidate.assigneeDisplayName || null,
    decidedAt: candidate.resolutiondate || candidate.updated || null,
  };
}

function scorePage(page, stalledTokens, siteUrl) {
  const pageTokens = tokenize(`${page.title} ${page.excerpt || ''}`);
  const ratio = overlapRatio(stalledTokens, pageTokens);
  if (ratio < 0.15) return null;
  const rel = page.url || '';
  const url =
    siteUrl && rel.startsWith('/wiki/')
      ? `${siteUrl}${rel}`
      : siteUrl && rel.startsWith('/')
        ? `${siteUrl}/wiki${rel}`
        : rel || null;
  return {
    kind: 'page',
    key: page.key,
    title: page.title,
    url,
    confidence: ratio >= 0.4 ? 'medium' : 'low',
    score: Math.round(ratio * 10),
    matchedSignals: [`keyword overlap ${Math.round(ratio * 100)}% with policy page`],
    approverAccountId: null,
    decidedAt: null,
  };
}

function confidenceFor(matchedSignals, score) {
  const hasType = matchedSignals.some((s) => s.includes('request type'));
  const hasLabel = matchedSignals.some((s) => s.includes('shared labels'));
  const hasKw = matchedSignals.some((s) => s.includes('keyword'));
  const count = [hasType, hasLabel, hasKw].filter(Boolean).length;
  // Same request type + substantive keyword overlap is a strong precedent.
  if (score >= 6 && count >= 2) return 'high';
  if (score >= 4 || count >= 2) return 'medium';
  return 'low';
}
