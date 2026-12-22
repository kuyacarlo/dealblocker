import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installForge, restoreForge, ok, errRes, notFound, jqlParam, cqlParam } from './helpers/forge-mock.mjs';
import { buildPrecedentCard } from '../src/lib/precedentService.js';

// buildPrecedentCard orchestrates REST (always) + TWG (accelerator) + JSM
// (best effort). The forge mock scripts each product API by URL; tests assert
// the observable card: stall, precedents, notes, degraded, approvals.

const adf = (text) => ({
  type: 'doc',
  version: 1,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const rawIssue = (key, fields = {}) => ({
  id: `id-${key}`,
  key,
  fields: {
    summary: '',
    status: { name: 'Done', statusCategory: { key: 'done' } },
    issuetype: { name: 'Task' },
    labels: [],
    updated: '2026-11-20T00:00:00.000Z',
    created: '2026-11-01T00:00:00.000Z',
    assignee: null,
    reporter: { accountId: 'acct:requester' },
    project: { key: 'SEC' },
    description: adf(''),
    comment: { total: 0 },
    resolutiondate: '2026-11-15T00:00:00.000Z',
    ...fields,
  },
});

// The stalled issue under test: indeterminate status, 72h stale, one label.
const STALLED = rawIssue('SEC-1', {
  summary: 'EU data retention exception for Acme renewal',
  status: { name: 'Waiting for approval', statusCategory: { key: 'indeterminate' } },
  labels: ['sec-review', 'dealblocker-demo'],
  updated: '2026-12-03T00:00:00.000Z', // >48h before any plausible "now"
  description: adf('Renewal blocked on InfoSec approval for extended retention.'),
});

const SEARCH_DONE = { issues: [] };
const PAGE_SEARCH = { results: [] };
const PAGE_BODY = { body: { view: { value: '<p>Approval policy body</p>' } } };

/**
 * Build a jira router. `searchHandler(jql)` decides each /search response;
 * `issue` overrides the GET issue payload; `jsm` controls servicedeskapi.
 */
function jiraRouter({ issue = STALLED, searchHandler, jsm = '404' } = {}) {
  const searches = [];
  const router = (url, opts) => {
    if (url.includes('/rest/api/3/search')) {
      searches.push(jqlParam(url));
      // searchHandler may return a Response (ok/errRes) or a raw issues array.
      const r = searchHandler ? searchHandler(jqlParam(url), searches.length) : ok(SEARCH_DONE);
      return r && typeof r.ok === 'boolean' ? r : ok({ issues: r || [] });
    }
    if (url.includes('/rest/servicedeskapi/request/') && url.includes('/approval')) {
      return ok({ values: jsm === 'approvals' ? [
        { name: 'Sec Lead', approvalDecision: 'approved', completedDate: '2026-11-16T00:00:00.000Z' },
      ] : [] });
    }
    if (url.includes('/rest/servicedeskapi/request/')) {
      return jsm === 'jsm' || jsm === 'approvals' ? ok({ issueId: 'id-SEC-1' }) : notFound();
    }
    if (url.includes('/rest/api/3/issue/')) {
      return ok(issue);
    }
    return notFound();
  };
  router.searches = searches;
  return router;
}

function confluenceRouter(pages = [], bodies = {}) {
  return (url) => {
    if (url.includes('/rest/api/content/search')) return ok({ results: pages });
    const m = url.match(/\/rest\/api\/content\/(\d+)\?expand=body\.view/);
    if (m) return ok(bodies[m[1]] || PAGE_BODY);
    return notFound();
  };
}

function install({ issue, searchHandler, jsm, pages, bodies, twg } = {}) {
  const jira = jiraRouter({ issue, searchHandler, jsm });
  installForge({
    jira,
    confluence: confluenceRouter(pages, bodies),
    twg: twg || (() => ok({ data: { atlassianUserAssignedJiraWorkItems: { nodes: [] } } })),
  });
  return jira;
}

// ---------- happy path ----------

test('card: full happy path returns ranked card, no degradation', async () => {
  const strong = rawIssue('SEC-9', {
    summary: 'EU data-retention terms in customer DPA',
    labels: ['sec-review'],
    description: adf('Approved per retention override memo.'),
  });
  const jira = install({
    searchHandler: (jql, n) =>
      n === 1 ? ok({ issues: [strong, rawIssue('SEC-8'), rawIssue('SEC-7'), rawIssue('SEC-6')] }) : ok(SEARCH_DONE),
    pages: [{
      id: '101',
      title: 'Data retention exception policy',
      excerpt: 'covers data retention exceptions',
      _links: { webui: '/wiki/spaces/X/pages/101' },
    }],
    bodies: { '101': { body: { view: { value: '<p>data retention exception rules</p>' } } } },
  });
  const card = await buildPrecedentCard('SEC-1', '', 'https://team.atlassian.net');

  assert.equal(card.issueKey, 'SEC-1');
  assert.equal(card.issueTitle, STALLED.fields.summary);
  assert.equal(card.stall.isStalled, true);
  assert.equal(card.stall.statusCategory, 'indeterminate');
  assert.equal(card.degraded, false);
  assert.deepEqual(card.notes, []);
  assert.ok(card.generatedAt);

  // Primary JQL shape: same project + same type + done + excludes self.
  assert.equal(jira.searches.length, 1, 'no fallback when >=3 candidates');
  const jql = jira.searches[0];
  assert.ok(jql.includes('project = SEC'), jql);
  assert.ok(jql.includes('issuetype = "Task"'), jql);
  assert.ok(jql.includes('statusCategory = Done'), jql);
  assert.ok(jql.includes('key != SEC-1'), jql);

  const top = card.precedents[0];
  assert.equal(top.kind, 'issue');
  assert.equal(top.key, 'SEC-9');
  assert.equal(top.confidence, 'high'); // same type + labels + keyword overlap
  assert.equal(top.url, 'https://team.atlassian.net/browse/SEC-9');
  assert.ok(card.precedents.some((p) => p.kind === 'page'));
  assert.deepEqual(card.approvals, []);
});

test('card: siteUrl omitted -> relative precedent links', async () => {
  install({
    searchHandler: () => ok({ issues: [rawIssue('SEC-9', { summary: 'EU data retention exception renewal' })] }),
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(card.precedents[0].url, '/browse/SEC-9');
});

// ---------- site-wide fallback ----------

test('card: <3 own-project matches triggers site-wide OR fallback, deduped', async () => {
  const primary = rawIssue('SEC-9', { summary: 'EU data retention exception prior', labels: ['sec-review'] });
  const extra1 = rawIssue('FIN-2', { project: { key: 'FIN' }, summary: 'data retention exception finance', labels: ['sec-review'] });
  const extra2 = rawIssue('LEG-3', { project: { key: 'LEG' }, summary: 'retention exception legal', labels: [] });
  const dup = rawIssue('SEC-9', { summary: 'EU data retention exception prior', labels: ['sec-review'] }); // same key
  const jira = install({
    searchHandler: (jql, n) => {
      if (n === 1) return ok({ issues: [primary] });
      return ok({ issues: [extra1, extra2, dup] });
    },
  });
  const card = await buildPrecedentCard('SEC-1');

  assert.equal(jira.searches.length, 2, 'fallback search ran');
  const fb = jira.searches[1];
  assert.ok(fb.includes('statusCategory = Done'), fb);
  assert.ok(fb.includes('key != SEC-1'), fb);
  assert.ok(fb.includes('labels = "sec-review"'), 'non-demo label clause: ' + fb);
  assert.ok(!fb.includes('dealblocker-demo'), 'demo label excluded: ' + fb);
  assert.ok(fb.includes('summary ~ "data"'), 'summary token clause: ' + fb);
  assert.ok(fb.includes('summary ~ "retention"'), fb);
  assert.ok(!fb.includes('project ='), 'fallback is site-wide, no project clause');

  const keys = card.precedents.filter((p) => p.kind === 'issue').map((p) => p.key);
  assert.equal(new Set(keys).size, keys.length, 'no duplicate keys');
  assert.ok(keys.includes('FIN-2') && keys.includes('LEG-3'), `fallback precedents ranked: ${keys}`);
  assert.equal(card.degraded, false);
});

test('card: fallback search throwing is swallowed, primary results stand', async () => {
  const jira = install({
    searchHandler: (jql, n) => {
      if (n === 1) return ok({ issues: [rawIssue('SEC-9', { summary: 'EU data retention exception prior' })] });
      return errRes(500);
    },
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(jira.searches.length, 2);
  assert.ok(card.precedents.some((p) => p.key === 'SEC-9'));
  assert.equal(card.degraded, false, 'fallback failure does not degrade');
});

test('card: fallback skipped entirely when primary returns >=3', async () => {
  const jira = install({
    searchHandler: () => ok({ issues: [rawIssue('A-1'), rawIssue('A-2'), rawIssue('A-3'), rawIssue('A-4')] }),
  });
  await buildPrecedentCard('SEC-1');
  assert.equal(jira.searches.length, 1);
});

// ---------- degradation ----------

test('card: primary candidate search failure -> degraded + note, fallback still tries', async () => {
  const jira = install({
    searchHandler: (jql, n) => {
      if (n === 1) return errRes(500);
      return ok({ issues: [rawIssue('FIN-2', { project: { key: 'FIN' }, summary: 'EU data retention exception elsewhere' })] });
    },
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(jira.searches.length, 2, 'fallback attempted after primary failure');
  assert.equal(card.degraded, true);
  assert.ok(card.notes.some((n) => n.includes('candidate search failed')), card.notes);
  assert.ok(card.precedents.length > 0, 'fallback candidates still ranked');
});

test('card: both searches fail -> degraded, empty precedents, no crash', async () => {
  install({ searchHandler: () => errRes(503) });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(card.degraded, true);
  assert.equal(card.precedents.length, 0);
  assert.ok(card.notes.some((n) => n.includes('candidate search failed')));
});

test('card: policy page search failure -> degraded + note, issues still ranked', async () => {
  installForge({
    jira: jiraRouter({
      searchHandler: () => ok({ issues: [rawIssue('SEC-9', { summary: 'EU data retention exception prior' })] }),
    }),
    confluence: () => errRes(500),
    twg: () => ok({ data: {} }),
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(card.degraded, true);
  assert.ok(card.notes.some((n) => n.includes('policy page search failed')), card.notes);
  assert.ok(card.precedents.some((p) => p.kind === 'issue'));
});

// ---------- TWG degradation ----------

test('card: TWG HTTP failure -> note only, degraded stays false', async () => {
  let twgCalls = 0;
  install({
    searchHandler: () => ok({ issues: [rawIssue('SEC-9', { summary: 'EU data retention exception prior' })] }),
    twg: () => {
      twgCalls++;
      return errRes(500, { errors: [{ message: 'scope missing' }] });
    },
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(twgCalls, 1, 'non-transient error -> no retry');
  assert.equal(card.degraded, false, 'TWG is accelerator, not dependency');
  assert.ok(card.notes.some((n) => n.includes('TWG unavailable')), card.notes);
  assert.ok(card.notes.some((n) => n.includes('REST results shown')));
});

test('card: TWG transient 503 retries then notes failure', async () => {
  let twgCalls = 0;
  install({
    searchHandler: () => ok({ issues: [] }),
    twg: () => {
      twgCalls++;
      return errRes(503);
    },
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(twgCalls, 4, 'initial + 3 retries on transient status');
  assert.equal(card.degraded, false);
  assert.ok(card.notes.some((n) => n.includes('TWG unavailable')));
});

test('card: TWG throwing request -> note only, degraded false', async () => {
  install({
    searchHandler: () => ok({ issues: [] }),
    twg: () => {
      throw new Error('socket hangup');
    },
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(card.degraded, false);
  assert.ok(card.notes.some((n) => n.includes('TWG')));
});

// ---------- JSM enrichment ----------

test('card: JSM request + approvals enrich the card', async () => {
  install({
    searchHandler: () => ok({ issues: [rawIssue('SEC-9', { summary: 'EU data retention exception prior' })] }),
    jsm: 'approvals',
  });
  const card = await buildPrecedentCard('SEC-1');
  assert.equal(card.approvals.length, 1);
  assert.deepEqual(card.approvals[0], {
    name: 'Sec Lead',
    decision: 'approved',
    decidedAt: '2026-11-16T00:00:00.000Z',
  });
});

test('card: JSM request 404 -> approvals empty, no degradation', async () => {
  install({ searchHandler: () => ok({ issues: [] }) });
  const card = await buildPrecedentCard('SEC-1');
  assert.deepEqual(card.approvals, []);
  assert.equal(card.degraded, false);
});

// ---------- full-path integration (seeded corpus shape) ----------

test('integration: seeded-shaped corpus -> stalled card ranks retention precedent first, deterministically', async () => {
  // Shapes mirror the live seed output (CX-11..17): stalled request carries
  // approval-pending/waiting-on-approver labels; resolved corpus cites the
  // policy text. One end-to-end pass: stall → candidates → rank → citations.
  const stalled = rawIssue('CX-17', {
    summary: 'Exception: custom EU data-retention terms for Acme renewal',
    status: { name: 'Waiting for approval', statusCategory: { key: 'indeterminate' } },
    labels: ['approval-pending', 'dealblocker-demo', 'waiting-on-approver'],
    updated: '2026-11-20T00:00:00.000Z',
    description: adf('Renewal blocked on InfoSec approval for 10-year EU data retention.'),
  });
  const corpus = [
    rawIssue('CX-11', {
      summary: 'Exception: EU data-retention terms in customer DPA',
      labels: ['data-retention', 'dealblocker-demo', 'legal-review', 'security-review'],
      description: adf('Customer asked for 7-year retention override on EU personal data. Approved with standard contractual clauses. Decided per "Approval Policy — Security, Legal & Finance Exceptions".'),
      assignee: { accountId: 'acct:approver-11' },
    }),
    rawIssue('CX-12', {
      summary: 'Custom subprocessors list for analytics vendor',
      labels: ['dealblocker-demo', 'security-review', 'subprocessors'],
      description: adf('Vendor proposed 3 additional subprocessors in Ireland. Approved.'),
    }),
    rawIssue('CX-14', {
      summary: 'SOC 2 report sharing under NDA with prospect',
      labels: ['compliance', 'dealblocker-demo', 'security-review'],
      description: adf('Prospect requested SOC 2 Type II report. Approved for sharing under standard NDA.'),
    }),
  ];
  install({
    issue: stalled,
    searchHandler: () => ok({ issues: corpus }),
    pages: [{
      id: '5373953',
      title: 'Approval Policy — Security, Legal & Finance Exceptions',
      excerpt: 'data retention exceptions policy',
      _links: { webui: '/wiki/spaces/CC/pages/5373953' },
    }],
    bodies: { '5373953': { body: { view: { value: '<p>data retention exception rules</p>' } } } },
  });

  const first = await buildPrecedentCard('CX-17', '', 'https://team.atlassian.net');
  assert.equal(first.stall.isStalled, true);
  assert.ok(first.stall.signals.some((s) => s.includes('waiting-on-approver')), first.stall.signals.join(';'));
  assert.equal(first.degraded, false, first.notes.join(';'));
  const top = first.precedents[0];
  assert.equal(top.kind, 'issue');
  assert.equal(top.key, 'CX-11');
  assert.ok(top.url.startsWith('https://team.atlassian.net/browse/CX-11'), top.url);
  assert.ok(['high', 'medium', 'low'].includes(top.confidence));
  assert.ok(first.precedents.some((p) => p.kind === 'page'), 'policy page cited');

  // Determinism (G2 B6/B8): same corpus -> identical ranking on re-run.
  const second = await buildPrecedentCard('CX-17', '', 'https://team.atlassian.net');
  assert.deepEqual(
    second.precedents.map((p) => `${p.kind}:${p.key}:${p.confidence}`),
    first.precedents.map((p) => `${p.kind}:${p.key}:${p.confidence}`),
  );
});

// ---------- issue fetch failure ----------

test('card: getIssue failure rejects (resolver turns it into designed error)', async () => {
  installForge({ jira: () => errRes(404), confluence: () => ok({ results: [] }), twg: () => ok({ data: {} }) });
  await assert.rejects(() => buildPrecedentCard('GHOST-1'), /HTTP 404/);
});
