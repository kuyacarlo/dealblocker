import api, { route } from '@forge/api';
import { searchIssues } from '../lib/rest';

/**
 * Demo seeder — the demo IS the seed (shared CONSTRAINTS kill criterion).
 * Creates, idempotently (label `dealblocker-demo`):
 *   - 6 resolved cross-team approval issues
 *   - 2 Confluence policy pages
 *   - 1 stalled approval request (>48h old is simulated via backdated
 *     `updated` is NOT possible — instead the stalled issue is created and
 *     left in an indeterminate status; the 48h signal engages naturally
 *     after two days, so for the demo we also set labels that the stall
 *     detector reads: approval-pending + waiting-on-approver)
 *
 * Writes run asUser() — the installing user needs write:jira-work and
 * write:confluence-content (declared in manifest permissions).
 */

export const SEED_LABEL = 'dealblocker-demo';
const STALL_LABELS = [SEED_LABEL, 'approval-pending', 'waiting-on-approver'];

// Each resolved issue cites the policy page it relied on — that citation is
// what the deterministic "policy link" ranking signal keys on.
const POLICY_CITE =
  ' Decided per "Approval Policy — Security, Legal & Finance Exceptions".';

const RESOLVED_CORPUS = [
  {
    summary: 'Exception: EU data-retention terms in customer DPA',
    labels: ['security-review', 'legal-review', 'data-retention'],
    description:
      'Customer asked for 7-year retention override on EU personal data. ' +
      'Approved with standard contractual clauses.' + POLICY_CITE,
  },
  {
    summary: 'Custom subprocessors list for analytics vendor',
    labels: ['security-review', 'subprocessors'],
    description:
      'Vendor proposed 3 additional subprocessors in Ireland. Reviewed ' +
      'against the subprocessor policy and approved.' + POLICY_CITE,
  },
  {
    summary: 'Exception: discount > 25% requires finance sign-off',
    labels: ['finance-review', 'pricing-exception'],
    description:
      'Deal desk requested 30% discount for strategic account. Finance ' +
      'approved with quarterly review clause.' + POLICY_CITE,
  },
  {
    summary: 'SOC 2 report sharing under NDA with prospect',
    labels: ['security-review', 'compliance'],
    description:
      'Prospect requested SOC 2 Type II report. Approved for sharing under ' +
      'standard NDA per security policy.' + POLICY_CITE,
  },
  {
    summary: 'Custom liability cap for enterprise contract',
    labels: ['legal-review', 'liability'],
    description:
      'Customer negotiated liability cap at 2x fees. Legal approved cap ' +
      'with carve-outs per negotiation playbook.' + POLICY_CITE,
  },
  {
    summary: 'Data residency exception: UK hosting for EU customer',
    labels: ['security-review', 'data-residency'],
    description:
      'Customer required UK-only data residency. Approved via existing ' +
      'UK region with documented transfer assessment.' + POLICY_CITE,
  },
];

const POLICY_PAGES = [
  {
    title: 'Approval Policy — Security, Legal & Finance Exceptions',
    body:
      'Cross-team approval requests are reviewed against this policy. ' +
      'Covered exception types: data retention, data residency, subprocessors, ' +
      'liability caps, discount and pricing exceptions, compliance reporting ' +
      '(SOC 2), and custom contract terms. Each exception request cites the ' +
      'section it relies on; resolved precedents are indexed by DealBlocker ' +
      'Radar. Exceptions require named approver sign-off recorded on the ' +
      'request.',
  },
  {
    title: 'Subprocessor & Data-Residency Handling Rules',
    body:
      'New subprocessors and residency changes follow the checklist in this ' +
      'page. Data retention periods, UK and EU hosting residency exceptions, ' +
      'and transfer assessments are covered here. Approvals cite the ' +
      'checklist section they relied on.',
  },
];

const STALLED_REQUEST = {
  summary: 'Exception: custom EU data-retention terms for Acme renewal',
  labels: STALL_LABELS,
  description:
    'Renewal blocked on InfoSec approval for 10-year EU data retention. ' +
    'Similar to SEC precedent on DPA retention overrides.',
};

async function findProjectKey(asUser, hintKey) {
  let hintProjectKey = null;
  if (hintKey) {
    const res = await asUser.requestJira(
      route`/rest/api/3/issue/${hintKey}?fields=project`,
    );
    if (res.ok) {
      const body = await res.json();
      const proj = body.fields?.project;
      if (proj?.key && proj?.projectTypeKey === 'software') {
        return proj.key;
      }
      hintProjectKey = proj?.key || null;
    }
  }
  const res = await asUser.requestJira(route`/rest/api/3/project/search?maxResults=50`);
  if (!res.ok) return hintProjectKey;
  const body = await res.json();
  const projects = body.values || [];
  // Prefer a software project: jira:issuePanel renders there AND Done
  // transitions work via /rest/api/3. Explicitly avoid product_discovery
  // (Polaris) where jira:issuePanel does not render.
  const software = projects.find((p) => p.projectTypeKey === 'software');
  if (software?.key) return software.key;
  if (hintProjectKey) return hintProjectKey;
  const usable = projects.find(
    (p) => p.projectTypeKey !== 'service_desk' && p.projectTypeKey !== 'product_discovery',
  );
  return (usable || projects[0])?.key || null;
}

async function getCallerAccountId(asUser) {
  try {
    const res = await asUser.requestJira(route`/rest/api/3/myself`);
    if (!res.ok) return null;
    const me = await res.json();
    return me?.accountId || null;
  } catch {
    return null;
  }
}

/** Pick a creatable, non-epic issue type for the project (cached per seed). */
async function pickIssueType(asUser, projectKey) {
  const res = await asUser.requestJira(
    route`/rest/api/3/issue/createmeta?projectKeys=${projectKey}&expand=projects.issuetypes`,
  );
  if (!res.ok) return 'Task';
  const body = await res.json();
  const types = body.projects?.[0]?.issuetypes || [];
  const usable = types.find(
    (t) => !t.subtask && !/epic/i.test(t.name) && !/request/i.test(t.name),
  );
  return usable?.name || types[0]?.name || 'Task';
}

async function createIssue(asUser, projectKey, spec, issueTypeName, assigneeAccountId = null) {
  const fields = {
    project: { key: projectKey },
    summary: spec.summary,
    description: {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: spec.description }],
        },
      ],
    },
    labels: spec.labels,
    issuetype: { name: issueTypeName },
  };
  if (assigneeAccountId) {
    fields.assignee = { accountId: assigneeAccountId };
  }
  const res = await asUser.requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok && assigneeAccountId) {
    // Some projects restrict assigning at create time; retry without assignee.
    delete fields.assignee;
    const retry = await asUser.requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    if (retry.ok) return retry.json();
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`createIssue failed: HTTP ${res.status} ${detail.slice(0, 200)}`);
  }
  return res.json();
}

async function transitionToDone(asUser, issueKey) {
  const res = await asUser.requestJira(
    route`/rest/api/3/issue/${issueKey}/transitions`,
  );
  if (!res.ok) return false;
  const { transitions = [] } = await res.json();
  const done = transitions.find((t) =>
    /done|resolve|close|complete/i.test(`${t.name} ${t.to?.name || ''}`),
  );
  if (!done) return false;
  const post = await asUser.requestJira(
    route`/rest/api/3/issue/${issueKey}/transitions`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transition: { id: done.id } }),
    },
  );
  return post.ok;
}

async function seedConfluence(asUser) {
  // Space lookup probes v2 then v1 (DecisionGuard-proven pattern): endpoint
  // availability/scopes differ per site, and a thrown auth error on one must
  // not kill the seed before trying the other.
  const tried = [];
  let space = null;
  for (const [label, fn] of [
    ['v2', () => asUser.requestConfluence(route`/wiki/api/v2/spaces?limit=1`)],
    ['v1', () => asUser.requestConfluence(route`/wiki/rest/api/space?limit=1`)],
  ]) {
    try {
      const r = await fn();
      if (!r.ok) { tried.push(`${label} HTTP ${r.status}`); continue; }
      const first = ((await r.json()).results || [])[0];
      if (first?.key) { space = { id: first.id, key: first.key }; break; }
      tried.push(`${label} empty`);
    } catch (e) {
      tried.push(`${label} ${e.message}`);
    }
  }
  if (!space) throw new Error(`no Confluence space visible to user (${tried.join('; ')})`);

  let existingPages = [];
  try {
    const existing = await asUser.requestConfluence(
      route`/wiki/rest/api/content/search?cql=${`type = page AND label = "${SEED_LABEL}"`}&limit=10`,
    );
    existingPages = existing.ok ? (await existing.json()).results || [] : [];
  } catch { /* fall through to create; title check below still applies via search */ }
  if (existingPages.length >= POLICY_PAGES.length) return existingPages;

  for (const page of POLICY_PAGES) {
    const exists = existingPages.some((p) => p.title === page.title);
    if (exists) continue;
    const html = `<p>${page.body}</p><p><em>Seeded by DealBlocker Radar (${SEED_LABEL}).</em></p>`;
    // v2 create first (proven on this site via DecisionGuard), v1 fallback.
    let created = false;
    try {
      const r = await asUser.requestConfluence(route`/wiki/api/v2/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spaceId: space.id,
          title: page.title,
          body: { representation: 'storage', value: html },
        }),
      });
      if (r.ok) {
        created = true;
        const createdPage = await r.json().catch(() => null);
        if (createdPage?.id) {
          for (const name of [SEED_LABEL, 'policy']) {
            await asUser.requestConfluence(route`/wiki/api/v2/pages/${createdPage.id}/labels`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prefix: 'global', name }),
            }).catch(() => {});
          }
        }
      } else {
        tried.push(`create v2 HTTP ${r.status}`);
      }
    } catch (e) {
      tried.push(`create v2 ${e.message}`);
    }
    if (!created) {
      const body = {
        type: 'page',
        title: page.title,
        space: { key: space.key },
        ancestors: [],
        body: { storage: { value: html, representation: 'storage' } },
        metadata: { labels: [{ name: SEED_LABEL }, { name: 'policy' }] },
      };
      const r = await asUser.requestConfluence(route`/wiki/rest/api/content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!r.ok) tried.push(`create v1 HTTP ${r.status}`);
    }
  }
  return searchConfluenceSeeded(asUser);
}

async function searchConfluenceSeeded(asUser) {
  // Label search first; title search as well — v2 label POSTs can fail
  // silently, and re-seed idempotency keys off finding these pages.
  const found = new Map();
  for (const cql of [
    `type = page AND label = "${SEED_LABEL}"`,
    ...POLICY_PAGES.map((p) => `type = page AND title ~ "${p.title.split('—')[0].trim()}"`),
  ]) {
    try {
      const res = await asUser.requestConfluence(
        route`/wiki/rest/api/content/search?cql=${cql}&limit=10`,
      );
      if (!res.ok) continue;
      for (const p of (await res.json()).results || []) {
        if (!POLICY_PAGES.some((sp) => sp.title === p.title)) continue;
        found.set(String(p.id), {
          kind: 'page',
          key: String(p.id),
          title: p.title,
          url: p._links?.webui || null,
        });
      }
    } catch { /* try next query */ }
  }
  return [...found.values()];
}

export async function runSeed(req) {
  const asUser = api.asUser();
  const hintKey = req.payload?.issueKey;
  const projectKey = await findProjectKey(asUser, hintKey);
  if (!projectKey) {
    return { error: 'No project visible to create demo issues in' };
  }

  // Idempotency: bail if the corpus already exists.
  const existing = await searchIssues(
    asUser,
    `project = ${projectKey} AND labels = "${SEED_LABEL}"`,
    50,
  ).catch(() => []);
  const resolvedCount = existing.filter((i) => i.statusCategory === 'done').length;
  const stalledCount = existing.filter((i) => i.statusCategory !== 'done').length;

  const created = { issues: [], transitioned: 0, pages: [] };

  const issueTypeName = await pickIssueType(asUser, projectKey);
  const callerAccountId = await getCallerAccountId(asUser);
  const existingStalled = existing.find((i) => i.summary === STALLED_REQUEST.summary);
  let stalledIssueKey = existingStalled?.key || null;

  if (resolvedCount < RESOLVED_CORPUS.length || stalledCount < 1) {
    for (const spec of RESOLVED_CORPUS) {
      if (existing.some((i) => i.summary === spec.summary)) continue;
      const { key } = await createIssue(
        asUser,
        projectKey,
        { ...spec, labels: [...spec.labels, SEED_LABEL] },
        issueTypeName,
        callerAccountId,
      );
      created.issues.push(key);
      if (await transitionToDone(asUser, key)) created.transitioned++;
    }
    if (!stalledIssueKey) {
      const { key } = await createIssue(asUser, projectKey, STALLED_REQUEST, issueTypeName);
      created.issues.push(key);
      stalledIssueKey = key;
    }
  }

  try {
    created.pages = await seedConfluence(asUser);
  } catch (e) {
    created.pageError = e.message;
  }

  return {
    projectKey,
    stalledIssueKey,
    created,
    alreadySeeded: created.issues.length === 0,
    message:
      created.issues.length === 0
        ? 'Demo corpus already present.'
        : `Seeded ${created.issues.length} issues into ${projectKey}.`,
  };
}
