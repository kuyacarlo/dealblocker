import { buildPrecedentCard } from '../lib/precedentService';
import { asUserContext, searchIssues, searchConfluencePages } from '../lib/rest';
import { rankPrecedents } from '../lib/precedent';
import { tokenize } from '../lib/stall';

const q = (s) => `"${String(s).replace(/"/g, '')}"`;

const DISCLAIMER =
  'Precedents are advisory and permission-filtered. ' +
  'Similar is not identical — verify against the source ticket.';

/**
 * Rovo action `find_precedent` (GET verb — safe for automation agents).
 * Forge action modules invoke plain async (payload, context) handlers directly.
 * Advisory only: every precedent carries a confidence label and the matched
 * deterministic signals that produced it.
 */
export async function handler(rawPayload, context = {}) {
  const payload = rawPayload?.payload || rawPayload || {};
  const { query, issueKey } = payload;
  const siteUrl = payload.siteUrl || context?.siteUrl || '';
  if (!query && !issueKey) {
    return { error: 'Provide query or issueKey' };
  }
  try {
    if (issueKey) {
      const card = await buildPrecedentCard(issueKey, query || '', siteUrl);
      return {
        issueKey: card.issueKey,
        stalled: card.stall.isStalled,
        stallAgeHours: card.stall.ageHours,
        precedents: card.precedents,
        notes: card.notes,
        degraded: card.degraded,
        disclaimer: DISCLAIMER,
      };
    }
    // No issue key: rank against a synthetic "issue" built from the query.
    const synthetic = {
      key: '(query)',
      summary: query,
      description: '',
      issueType: '',
      labels: [],
      statusCategory: 'indeterminate',
      updated: new Date().toISOString(),
      projectKey: '',
    };
    const asUser = asUserContext();
    // OR-ed significant tokens — a quoted phrase in JQL misses paraphrases.
    const tokens = [...tokenize(query)].slice(0, 5);
    const textClause =
      tokens.length > 0
        ? tokens.map((t) => `text ~ ${q(t)}`).join(' OR ')
        : `text ~ ${q(query)}`;
    const candidates = await searchIssues(
      asUser,
      `statusCategory = Done AND (${textClause}) ORDER BY updated DESC`,
      20,
    );
    const pages = await searchConfluencePages(
      asUser,
      `type = page AND (${tokens.length ? tokens.map((t) => `text ~ ${q(t)}`).join(' OR ') : `text ~ ${q(query)}`})`,
      5,
    );
    return {
      precedents: rankPrecedents(synthetic, candidates, pages, query, siteUrl),
      disclaimer: DISCLAIMER,
    };
  } catch (e) {
    return { error: `find_precedent failed: ${e.message}` };
  }
}
