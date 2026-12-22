import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getIssue,
  searchIssues,
  getJsmRequest,
  getJsmApprovals,
  searchConfluencePages,
} from '../src/lib/rest.js';

// rest.js functions take the asUser context as a parameter, so tests pass a
// scripted fake — no @forge/api mocking needed here.

const calls = { jira: [], confluence: [] };

function fakeAsUser(handlers = {}) {
  return {
    requestJira: async (route, opts) => {
      const url = String(route?.value ?? route);
      calls.jira.push({ url, opts });
      const h = handlers.jira?.(url, opts);
      if (h) return h;
      return { ok: false, status: 404, json: async () => ({}), text: async () => 'nf' };
    },
    requestConfluence: async (route, opts) => {
      const url = String(route?.value ?? route);
      calls.confluence.push({ url, opts });
      const h = handlers.confluence?.(url, opts);
      if (h) return h;
      return { ok: false, status: 404, json: async () => ({}), text: async () => 'nf' };
    },
  };
}

const okJson = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
const errRes = (status, body = {}) => ({ ok: false, status, json: async () => body, text: async () => JSON.stringify(body) });

const adf = (text) => ({
  type: 'doc',
  version: 1,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const rawIssue = (over = {}) => ({
  id: '10001',
  key: 'SEC-12',
  fields: {
    summary: 'EU data-retention exception',
    status: { name: 'Waiting', statusCategory: { key: 'indeterminate' } },
    issuetype: { name: 'Task' },
    labels: ['sec', 'dealblocker-demo'],
    updated: '2026-12-01T00:00:00.000Z',
    created: '2026-11-30T00:00:00.000Z',
    assignee: { accountId: 'acct:approver' },
    reporter: { accountId: 'acct:requester' },
    project: { key: 'SEC' },
    description: adf('Renewal blocked on InfoSec approval.'),
    comment: { total: 3 },
    resolutiondate: '2026-11-15T00:00:00.000Z',
    ...over.fields,
  },
  ...over.top,
});

// ---------- getIssue ----------

test('getIssue: requests issue endpoint with full field list incl resolutiondate', async () => {
  calls.jira.length = 0;
  const asUser = fakeAsUser({ jira: () => okJson(rawIssue()) });
  await getIssue(asUser, 'SEC-12');
  assert.equal(calls.jira.length, 1);
  const url = calls.jira[0].url;
  assert.ok(url.startsWith('/rest/api/3/issue/SEC-12?fields='), url);
  assert.ok(url.includes('resolutiondate'), 'resolutiondate requested');
  assert.ok(url.includes('status'), 'status requested');
});

test('getIssue: normalizes statusCategory, ADF description, ids, labels', async () => {
  const asUser = fakeAsUser({ jira: () => okJson(rawIssue()) });
  const issue = await getIssue(asUser, 'SEC-12');
  assert.equal(issue.key, 'SEC-12');
  assert.equal(issue.id, '10001');
  assert.equal(issue.statusCategory, 'indeterminate');
  assert.equal(issue.statusName, 'Waiting');
  assert.equal(issue.issueType, 'Task');
  assert.deepEqual(issue.labels, ['sec', 'dealblocker-demo']);
  assert.equal(issue.description, 'Renewal blocked on InfoSec approval.');
  assert.equal(issue.assigneeAccountId, 'acct:approver');
  assert.equal(issue.reporterAccountId, 'acct:requester');
  assert.equal(issue.projectKey, 'SEC');
  assert.equal(issue.commentCount, 3);
  assert.equal(issue.resolutiondate, '2026-11-15T00:00:00.000Z');
});

test('getIssue: missing fields normalize to safe defaults', async () => {
  const asUser = fakeAsUser({
    jira: () => okJson({ key: 'MIN-1', fields: {} }),
  });
  const issue = await getIssue(asUser, 'MIN-1');
  assert.equal(issue.summary, '');
  assert.equal(issue.statusCategory, 'indeterminate');
  assert.equal(issue.issueType, '');
  assert.deepEqual(issue.labels, []);
  assert.equal(issue.description, '');
  assert.equal(issue.assigneeAccountId, null);
  assert.equal(issue.resolutiondate, null);
});

test('getIssue: HTTP error throws with status', async () => {
  const asUser = fakeAsUser({ jira: () => errRes(404) });
  await assert.rejects(() => getIssue(asUser, 'NOPE-1'), /HTTP 404/);
});

test('getIssue: key goes through route tag (prod runtime encodes it)', async () => {
  calls.jira.length = 0;
  const asUser = fakeAsUser({ jira: () => okJson(rawIssue({ top: { key: 'A B' } })) });
  await getIssue(asUser, 'A B');
  // Plain-Node route tag leaves the value raw; the Forge runtime encodes
  // interpolations on the wire. What we own: the key reaches the route.
  assert.ok(calls.jira[0].url.includes('/issue/A B?'), calls.jira[0].url);
});

// ---------- searchIssues ----------

test('searchIssues: passes JQL + maxResults + fields, normalizes results', async () => {
  calls.jira.length = 0;
  const asUser = fakeAsUser({
    jira: () => okJson({ issues: [rawIssue(), rawIssue({ top: { key: 'SEC-13' } })] }),
  });
  const out = await searchIssues(asUser, 'project = SEC AND statusCategory = Done', 7);
  assert.equal(out.length, 2);
  assert.equal(out[1].key, 'SEC-13');
  const url = calls.jira[0].url;
  assert.ok(url.startsWith('/rest/api/3/search/jql?'));
  const params = new URL(`https://t${url}`).searchParams;
  assert.equal(params.get('jql'), 'project = SEC AND statusCategory = Done');
  assert.equal(params.get('maxResults'), '7');
  assert.ok(params.get('fields').includes('resolutiondate'));
});

test('searchIssues: empty result set -> []', async () => {
  const asUser = fakeAsUser({ jira: () => okJson({ issues: [] }) });
  assert.deepEqual(await searchIssues(asUser, 'project = X'), []);
});

test('searchIssues: permission-filtered 403 throws (caller decides degradation)', async () => {
  const asUser = fakeAsUser({ jira: () => errRes(403, { errorMessages: ['no permission'] }) });
  await assert.rejects(() => searchIssues(asUser, 'project = SEC'), /HTTP 403/);
});

// ---------- JSM ----------

test('getJsmRequest: 404 -> null (plain Jira issue, expected)', async () => {
  const asUser = fakeAsUser({ jira: (url) => (url.includes('/servicedeskapi/request/') ? errRes(404) : okJson({})) });
  assert.equal(await getJsmRequest(asUser, '10001'), null);
});

test('getJsmRequest: 200 -> parsed request body', async () => {
  const asUser = fakeAsUser({
    jira: () => okJson({ issueId: '10001', requestTypeId: 'rt-1', serviceDeskId: 'sd-1' }),
  });
  const req = await getJsmRequest(asUser, '10001');
  assert.equal(req.requestTypeId, 'rt-1');
});

test('getJsmRequest: 500 -> throws', async () => {
  const asUser = fakeAsUser({ jira: () => errRes(500) });
  await assert.rejects(() => getJsmRequest(asUser, '10001'), /HTTP 500/);
});

test('getJsmApprovals: non-ok -> [] (degrade quietly)', async () => {
  const asUser = fakeAsUser({ jira: () => errRes(403) });
  assert.deepEqual(await getJsmApprovals(asUser, '10001'), []);
});

test('getJsmApprovals: ok -> values array; missing values -> []', async () => {
  const withValues = fakeAsUser({
    jira: () => okJson({ values: [{ name: 'Sec Lead', approvalDecision: 'approved' }] }),
  });
  assert.equal((await getJsmApprovals(withValues, '1')).length, 1);
  const empty = fakeAsUser({ jira: () => okJson({}) });
  assert.deepEqual(await getJsmApprovals(empty, '1'), []);
});

// ---------- searchConfluencePages ----------

test('searchConfluencePages: HTTP error throws', async () => {
  const asUser = fakeAsUser({ confluence: () => errRes(500) });
  await assert.rejects(() => searchConfluencePages(asUser, 'type = page'), /HTTP 500/);
});

test('searchConfluencePages: maps results and fetches body.view per page (<= limit)', async () => {
  calls.confluence.length = 0;
  const searchBody = {
    results: [
      { id: '101', title: 'Approval Policy', excerpt: '<p>match <b>fragment</b></p>', _links: { webui: '/wiki/spaces/X/pages/101' } },
      { id: '102', title: 'Subprocessor Rules', excerpt: 'short', _links: { webui: '/wiki/spaces/X/pages/102' } },
    ],
  };
  const asUser = fakeAsUser({
    confluence: (url) => {
      if (url.includes('/content/search')) return okJson(searchBody);
      if (url.includes('/content/101')) {
        return okJson({ body: { view: { value: '<p>' + 'retention override vocabulary '.repeat(200) + '</p>' } } });
      }
      if (url.includes('/content/102')) return errRes(500);
      return errRes(404);
    },
  });
  const pages = await searchConfluencePages(asUser, 'type = page', 5);
  assert.equal(pages.length, 2);
  // search + one body.view fetch per result = 3 confluence calls
  assert.equal(calls.confluence.length, 3);
  const detailCalls = calls.confluence.filter((c) => c.url.includes('expand=body.view'));
  assert.equal(detailCalls.length, 2);

  const p1 = pages[0];
  assert.equal(p1.kind, 'page');
  assert.equal(p1.key, '101');
  assert.equal(p1.title, 'Approval Policy');
  assert.equal(p1.url, '/wiki/spaces/X/pages/101');
  // body.view text (longer than excerpt) wins, html stripped, capped at 4000
  assert.ok(p1.excerpt.includes('retention override vocabulary'));
  assert.ok(!p1.excerpt.includes('<p>'));
  assert.ok(p1.excerpt.length <= 4000);

  // body.view 500 -> excerpt fallback preserved
  const p2 = pages[1];
  assert.equal(p2.excerpt, 'short');
});

test('searchConfluencePages: body.view fetch throwing keeps excerpt', async () => {
  const asUser = fakeAsUser({
    confluence: (url) => {
      if (url.includes('/content/search')) {
        return okJson({ results: [{ id: '55', title: 'T', excerpt: 'keep me', _links: {} }] });
      }
      throw new Error('network down');
    },
  });
  const pages = await searchConfluencePages(asUser, 'type = page');
  assert.equal(pages[0].excerpt, 'keep me');
  assert.equal(pages[0].url, null); // missing _links.webui -> null
});

test('searchConfluencePages: shorter body.view does NOT replace longer excerpt', async () => {
  const longExcerpt = 'x'.repeat(300);
  const asUser = fakeAsUser({
    confluence: (url) => {
      if (url.includes('/content/search')) {
        return okJson({ results: [{ id: '9', title: 'T', excerpt: longExcerpt, _links: { webui: '/w' } }] });
      }
      return okJson({ body: { view: { value: '<p>tiny</p>' } } });
    },
  });
  const [p] = await searchConfluencePages(asUser, 'type = page');
  assert.equal(p.excerpt, longExcerpt);
});

test('searchConfluencePages: cql + limit sent as query params', async () => {
  calls.confluence.length = 0;
  const asUser = fakeAsUser({ confluence: () => okJson({ results: [] }) });
  await searchConfluencePages(asUser, 'type = page AND title ~ "approval"', 3);
  const url = calls.confluence[0].url;
  assert.ok(url.startsWith('/wiki/rest/api/content/search?'));
  const params = new URL(`https://t${url}`).searchParams;
  assert.equal(params.get('cql'), 'type = page AND title ~ "approval"');
  assert.equal(params.get('limit'), '3');
});
