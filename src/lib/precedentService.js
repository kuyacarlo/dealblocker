import { getIssue, searchIssues, getJsmRequest, getJsmApprovals, searchConfluencePages, asUserContext } from './rest';
import { computeStallSignals, tokenize } from './stall';
import { rankPrecedents } from './precedent';
import { twg, RESOLVED_BY_USER_QUERY } from './twg';

const jqlQuote = (s) => `"${String(s).replace(/"/g, '')}"`;

/**
 * Orchestrates one PrecedentCard build. Data path order:
 *   1. Jira REST (always) — issue, stall signals, candidate precedents, pages
 *   2. JSM REST (best effort) — approvals enrich the card when available
 *   3. TWG (accelerator) — traversal hints; failure degrades to REST-only
 * Every read is asUser(): permission-filtered precedents are the demo moment.
 */
export async function buildPrecedentCard(issueKey, queryText = '', siteUrl = '') {
  const asUser = asUserContext();
  const notes = [];
  let degraded = false;

  const issue = await getIssue(asUser, issueKey);
  const stall = computeStallSignals(issue);

  // Candidates: resolved issues of the same type in the same project.
  // ORDER BY is not an AND clause — joining it in produces
  // "... AND ORDER BY ..." which Jira rejects (400, live-verified).
  const jql = [
    `project = ${issue.projectKey}`,
    `issuetype = ${jqlQuote(issue.issueType)}`,
    'statusCategory = Done',
    `key != ${issue.key}`,
  ].join(' AND ') + ' ORDER BY updated DESC';

  let candidates = [];
  let pages = [];
  try {
    candidates = await searchIssues(asUser, jql, 20);
  } catch (e) {
    notes.push(`candidate search failed: ${e.message}`);
    degraded = true;
  }

  // Fallback: the stalled issue may live in a project with no resolved
  // precedents (e.g. a JSM request while the corpus sits elsewhere). Search
  // site-wide for done issues sharing a label or a significant keyword.
  if (candidates.length < 3) {
    try {
      const tokens = [...tokenize(issue.summary)].slice(0, 4);
      const clauses = (issue.labels || [])
        .filter((l) => l !== 'dealblocker-demo')
        .map((l) => `labels = ${jqlQuote(l)}`);
      clauses.push(...tokens.map((t) => `summary ~ ${jqlQuote(t)}`));
      if (clauses.length > 0) {
        const extra = await searchIssues(
          asUser,
          `statusCategory = Done AND key != ${issue.key} AND (${clauses.join(' OR ')}) ORDER BY updated DESC`,
          15,
        );
        const seen = new Set(candidates.map((c) => c.key));
        candidates = candidates.concat(extra.filter((c) => !seen.has(c.key)));
      }
    } catch {
      // Fallback is best-effort; primary results still stand.
    }
  }

  try {
    pages = await searchConfluencePages(
      asUser,
      'type = page AND (title ~ "approval" OR title ~ "policy" OR text ~ "approval policy")',
      5,
    );
  } catch (e) {
    notes.push(`policy page search failed: ${e.message}`);
    degraded = true;
  }

  // TWG accelerator: resolved-by-user traversal. Failure is expected on sites
  // without TWG scopes — degrade quietly, REST results still stand.
  try {
    // TWG user arguments are ARIs, not raw accountIds (live: "Invalid ARI
    // string: 60ad..." when passed bare).
    const rawUserId = issue.assigneeAccountId || issue.reporterAccountId || '';
    const twgResult = await twg('resolvedByUser', RESOLVED_BY_USER_QUERY, {
      userId: rawUserId.startsWith('ari:') ? rawUserId : `ari:cloud:identity::user/${rawUserId}`,
      first: 10,
    });
    if (!twgResult.ok) {
      // TWG is an accelerator, not a dependency — REST results are complete
      // on their own, so this is a note, not a degraded state.
      notes.push(`TWG unavailable (${twgResult.error}); REST results shown`);
    }
  } catch {
    notes.push('TWG call failed; REST results shown');
  }

  // JSM enrichment: approvals tell us who actually decided past requests.
  let approvals = [];
  try {
    const jsm = await getJsmRequest(asUser, issue.id);
    if (jsm) {
      approvals = await getJsmApprovals(asUser, issue.id);
    }
  } catch {
    // Not a service-desk request or no JSM scopes — panel still renders.
  }

  const precedents = rankPrecedents(issue, candidates, pages, queryText, siteUrl);

  return {
    issueKey,
    issueTitle: issue.summary,
    stall,
    precedents,
    approvals: approvals.map((a) => ({
      name: a.name || null,
      decision: a.approvalDecision || a.finalDecision || null,
      decidedAt: a.completedDate || a.createdDate || null,
    })),
    notes,
    degraded,
    generatedAt: new Date().toISOString(),
  };
}
