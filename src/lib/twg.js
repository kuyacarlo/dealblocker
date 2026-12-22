import api from '@forge/api';

/**
 * Teamwork Graph wrapper. Curated field-name queries only (no raw Cypher).
 * Per FORGE-VERIFY: missing scopes return empty results silently, so callers
 * must surface "TWG degraded" rather than treat empty as "no precedents".
 *
 * Signature (verified 2026-12): api.asUser().requestTeamworkGraph(query,
 * variables?, operationName?) -> Response-like { status, json() }.
 * Exact curated query field names for "issues resolved by approvals in other
 * teams" are UNVERIFIED — validate against the TWG explorer on the
 * provisioned site before relying on this path.
 */

const TRANSIENT = /rate.?limit|timeout|503|502|ECONN|RATE_LIMIT/i;

/**
 * @param {string} opName   short tag folded into the operation name
 * @param {string} query    GraphQL document; must contain `query OP`
 * @param {object} [variables]
 * @returns {Promise<{ok:boolean, data:object|null, error:string|null}>}
 */
export async function twg(opName, query, variables) {
  const operationName = `DBR_${opName}`;
  const text = query.replace('query OP', `query ${operationName}`);
  for (let attempt = 0; ; attempt++) {
    let status = 0;
    let json = null;
    try {
      const res = await api.asUser().requestTeamworkGraph(text, variables, operationName);
      status = res.status;
      json = await res.json().catch(() => null);
    } catch (e) {
      json = { errors: [{ message: String(e?.message || e) }] };
    }
    const errors = Array.isArray(json?.errors) ? json.errors : [];
    const firstError = errors[0]
      ? `${errors[0].extensions?.classification || errors[0].extensions?.errorType || 'error'}: ${String(errors[0].message).slice(0, 160)}`
      : status >= 400
        ? `http-${status}`
        : null;
    if (!firstError && json?.data) {
      return { ok: true, data: json.data, error: null };
    }
    if (attempt < 3 && TRANSIENT.test(`${firstError} ${status}`)) {
      await new Promise((r) => setTimeout(r, Math.min(1200, 200 * 2 ** attempt)));
      continue;
    }
    return { ok: false, data: json?.data || null, error: firstError || 'no-data' };
  }
}

/**
 * Curated query: issues a user resolved/approved recently.
 * UNVERIFIED field name — check https://developer.atlassian.com/platform/teamwork-graph/curated-queries/
 * and replace `atlassianUserAssignedJiraWorkItems` (or the approval-specific
 * field) with the correct curated query before MVP.
 */
export const RESOLVED_BY_USER_QUERY = `
query OP($userId: ID!, $first: Int) {
  atlassianUserAssignedJiraWorkItems(userId: $userId, first: $first) {
    edges { node { __typename } }
    pageInfo { hasNextPage }
  }
}
`;
// NOTE: `nodes { issueKey ... }` (previous shape) fails GraphQL validation
// live — AtlassianUserAssignedJiraWorkItemsConnection has no `nodes` field.
// The result data is not consumed downstream today; this query is the TWG
// reachability/scopes probe. Revisit field selection when TWG traversal
// actually feeds ranking.

/** Curated query: Confluence pages a user contributed to (policy memos). */
export const USER_CONTRIBUTED_PAGES_QUERY = `
query OP($userId: ID!, $first: Int) {
  confluencePageContributors(userId: $userId, first: $first) {
    nodes {
      pageId
      title
      spaceKey
    }
  }
}
`;
