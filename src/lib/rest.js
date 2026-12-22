import api, { route } from '@forge/api';

/**
 * Thin wrappers over Atlassian REST APIs. Every call runs asUser() so
 * permission-filtering is enforced by the platform, never by us.
 * JSM-specific endpoints use /rest/servicedeskapi/* via requestJira —
 * verify this path resolves on the provisioned site (see docs/FORGE-VERIFY).
 */

const ISSUE_FIELDS = [
  'summary', 'status', 'issuetype', 'labels', 'updated', 'created',
  'assignee', 'reporter', 'project', 'description', 'comment', 'issuelinks',
  'resolutiondate',
].join(',');


async function errDetail(res) {
  try { return (await res.text()).slice(0, 300); } catch { return ''; }
}

/** @param {string} key e.g. SEC-12 */
export async function getIssue(asUser, key) {
  const res = await asUser.requestJira(
    route`/rest/api/3/issue/${key}?fields=${ISSUE_FIELDS}`,
  );
  if (!res.ok) {
    throw new Error(`getIssue ${key}: HTTP ${res.status} ${await errDetail(res)}`);
  }
  return normalizeIssue(await res.json());
}

/**
 * JQL search for resolved approval-type issues.
 * @param {string} jql
 * @param {number} maxResults
 */
export async function searchIssues(asUser, jql, maxResults = 20) {
  // /rest/api/3/search is removed on current sites (410); use /search/jql.
  const res = await asUser.requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&maxResults=${maxResults}&fields=${ISSUE_FIELDS}`,
  );
  if (!res.ok) {
    throw new Error(`searchIssues: HTTP ${res.status} ${await errDetail(res)}`);
  }
  const body = await res.json();
  return (body.issues || []).map(normalizeIssue);
}

/**
 * JSM request detail (approvals, participants, request type).
 * Requires the numeric issue id, not the key.
 * @param {string|number} issueId
 */
export async function getJsmRequest(asUser, issueId) {
  const res = await asUser.requestJira(
    route`/rest/servicedeskapi/request/${issueId}`,
  );
  if (res.status === 404) return null; // not a JSM request — expected for Jira issues
  if (!res.ok) {
    throw new Error(`getJsmRequest ${issueId}: HTTP ${res.status}`);
  }
  return res.json();
}

/** JSM approvals for a request (who approved/denied, when). */
export async function getJsmApprovals(asUser, issueId) {
  const res = await asUser.requestJira(
    route`/rest/servicedeskapi/request/${issueId}/approval`,
  );
  if (!res.ok) return []; // permission-filtered or unsupported — degrade quietly
  const body = await res.json();
  return body.values || [];
}

/** Confluence pages matching a CQL query (policy memos). */
export async function searchConfluencePages(asUser, cql, maxResults = 5) {
  const res = await asUser.requestConfluence(
    route`/wiki/rest/api/content/search?cql=${cql}&limit=${maxResults}`,
  );
  if (!res.ok) {
    throw new Error(`searchConfluencePages: HTTP ${res.status} ${await errDetail(res)}`);
  }
  const body = await res.json();
  const results = body.results || [];
  // Search excerpts are match fragments; fetch body.view so keyword ranking
  // sees the page's real vocabulary. Best-effort per page.
  return Promise.all(
    results.map(async (p) => {
      let excerpt = stripHtml(p.excerpt || '');
      try {
        const full = await asUser.requestConfluence(
          route`/wiki/rest/api/content/${p.id}?expand=body.view`,
        );
        if (full.ok) {
          const detail = await full.json();
          const text = stripHtml(detail?.body?.view?.value || '');
          if (text.length > excerpt.length) excerpt = text.slice(0, 4000);
        }
      } catch {
        // excerpt fallback is fine
      }
      return {
        kind: 'page',
        key: String(p.id),
        title: p.title,
        // _links.webui is site-relative (e.g. /spaces/X/pages/123); the caller
        // prefixes siteUrl + /wiki when building absolute links.
        url: p._links?.webui || null,
        excerpt,
      };
    }),
  );
}

function stripHtml(html) {
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Flatten a Jira REST issue into the shape the ranking engine consumes. */
function normalizeIssue(raw) {
  const f = raw.fields || {};
  return {
    key: raw.key,
    id: raw.id,
    summary: f.summary || '',
    statusCategory: f.status?.statusCategory?.key || 'indeterminate',
    statusName: f.status?.name || '',
    issueType: f.issuetype?.name || '',
    labels: f.labels || [],
    updated: f.updated || null,
    created: f.created || null,
    assigneeAccountId: f.assignee?.accountId || null,
    assigneeDisplayName: f.assignee?.displayName || null,
    reporterAccountId: f.reporter?.accountId || null,
    lastActorAccountId: f.assignee?.accountId || f.reporter?.accountId || null,
    projectKey: f.project?.key || '',
    description: extractText(f.description),
    commentCount: f.comment?.total || 0,
    resolutiondate: f.resolutiondate || null,
  };
}

/** Jira Cloud description is ADF; pull plain text out of text nodes. */
function extractText(adf) {
  if (!adf) return '';
  if (typeof adf === 'string') return adf;
  const parts = [];
  const walk = (node) => {
    if (node?.type === 'text' && node.text) parts.push(node.text);
    (node?.content || []).forEach(walk);
  };
  walk(adf);
  return parts.join(' ');
}

/** Convenience: the asUser context every resolver passes down. */
export function asUserContext() {
  return api.asUser();
}
