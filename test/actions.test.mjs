import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installForge, restoreForge, ok, errRes, notFound, jqlParam, cqlParam } from './helpers/forge-mock.mjs';
import { handler as findPrecedentHandler } from '../src/actions/findPrecedent.js';
import { handler as stallHandler } from '../src/actions/getStallSignals.js';

// Forge action modules invoke plain async (payload, context) handlers directly.
const callFind = (payload) => findPrecedentHandler(payload, {});
const callStall = (payload) => stallHandler(payload, {});

const adf = (text) => ({
  type: 'doc', version: 1,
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
    reporter: { accountId: 'acct:r' },
    project: { key: 'SEC' },
    description: adf(''),
    comment: { total: 0 },
    resolutiondate: '2026-11-15T00:00:00.000Z',
    ...fields,
  },
});

const STALLED = rawIssue('SEC-1', {
  summary: 'EU data retention exception for Acme renewal',
  status: { name: 'Waiting', statusCategory: { key: 'indeterminate' } },
  labels: ['sec-review'],
  updated: '2026-12-03T00:00:00.000Z',
  description: adf('Blocked on InfoSec approval.'),
});

const captured = { jira: [], confluence: [] };

/** Minimal forge mock: issue fetch + empty searches + twg ok + jsm 404. */
function installBase({ issue = STALLED, jiraSearch } = {}) {
  installForge({
    jira: (url) => {
      captured.jira.push(url);
      if (url.includes('/rest/api/3/search')) {
        const r = jiraSearch ? jiraSearch(jqlParam(url)) : { issues: [] };
        return r && typeof r.ok === 'boolean' ? r : ok(r);
      }
      if (url.includes('/rest/servicedeskapi/request/')) return notFound();
      if (url.includes('/rest/api/3/issue/')) return ok(issue);
      return notFound();
    },
    confluence: (url) => {
      captured.confluence.push(url);
      if (url.includes('/rest/api/content/search')) return ok({ results: [] });
      return notFound();
    },
    twg: () => ok({ data: {} }),
  });
}

// ---------- findPrecedent: input validation ----------

test('findPrecedent: neither query nor issueKey -> error payload', async () => {
  const res = await callFind({});
  assert.deepEqual(res, { error: 'Provide query or issueKey' });
});

test('findPrecedent: empty payload -> error payload', async () => {
  const res = await callFind(undefined);
  assert.equal(res.error, 'Provide query or issueKey');
});

// ---------- findPrecedent: issueKey path ----------

test('findPrecedent: issueKey returns card-shaped payload with disclaimer', async () => {
  installBase({
    jiraSearch: () => ok({ issues: [rawIssue('SEC-9', { summary: 'EU data retention exception prior', labels: ['sec-review'] })] }),
  });
  const res = await callFind({ issueKey: 'SEC-1', siteUrl: 'https://team.atlassian.net' });
  assert.equal(res.issueKey, 'SEC-1');
  assert.equal(res.stalled, true);
  assert.equal(typeof res.stallAgeHours, 'number');
  assert.equal(res.degraded, false);
  assert.ok(Array.isArray(res.precedents));
  assert.equal(res.precedents[0].url, 'https://team.atlassian.net/browse/SEC-9');
  assert.ok(res.disclaimer.includes('advisory'));
  assert.ok(res.disclaimer.includes('Similar is not identical'));
});

test('findPrecedent: issueKey + query forwards query text into ranking', async () => {
  installBase();
  const res = await callFind({ issueKey: 'SEC-1', query: 'custom retention terms' });
  assert.ok(res.precedents !== undefined);
});

test('findPrecedent: issue fetch failure -> designed error, not a crash', async () => {
  installForge({ jira: () => errRes(404), confluence: () => ok({ results: [] }), twg: () => ok({ data: {} }) });
  const res = await callFind({ issueKey: 'GHOST-1' });
  assert.ok(res.error.startsWith('find_precedent failed:'), res.error);
});

// ---------- findPrecedent: query-only path ----------

test('findPrecedent: query-only ORs tokenized terms in JQL (no quoted phrase)', async () => {
  captured.jira.length = 0;
  captured.confluence.length = 0;
  installBase({
    jiraSearch: () => ok({ issues: [rawIssue('SEC-9', { summary: 'EU data retention exception prior' })] }),
  });
  // override confluence to capture cql
  const res = await callFind({ query: 'EU data retention exception for Acme' });
  const searchUrl = captured.jira.find((u) => u.includes('/rest/api/3/search'));
  assert.ok(searchUrl, 'issue search ran');
  const jql = jqlParam(searchUrl);
  assert.ok(jql.includes('statusCategory = Done'), jql);
  // tokens: data retention exception acme (eu dropped <3 chars, for=stopword)
  assert.ok(jql.includes('text ~ "data"'), jql);
  assert.ok(jql.includes('text ~ "retention"'), jql);
  assert.ok(jql.includes(' OR '), 'OR-ed tokens: ' + jql);
  assert.ok(!jql.includes('"EU data retention'), 'not a single quoted phrase');
  const cqlUrl = captured.confluence.find((u) => u.includes('/content/search'));
  const cql = cqlParam(cqlUrl);
  assert.ok(cql.includes('type = page'), cql);
  assert.ok(cql.includes('text ~ "data"'), cql);
  assert.ok(res.disclaimer.includes('advisory'));
  assert.ok(Array.isArray(res.precedents));
});

test('findPrecedent: query of only stopwords falls back to quoted whole query', async () => {
  captured.jira.length = 0;
  installBase();
  await callFind({ query: 'the and for' });
  const jql = jqlParam(captured.jira.find((u) => u.includes('/search')));
  assert.ok(jql.includes('text ~ "the and for"'), jql);
});

test('findPrecedent: quotes in query are stripped from JQL tokens', async () => {
  captured.jira.length = 0;
  installBase();
  await callFind({ query: 'say "hello world" retention' });
  const jql = jqlParam(captured.jira.find((u) => u.includes('/search')));
  // inner quotes stripped; tokens wrapped in their own quotes
  assert.ok(!jql.includes('""'), jql);
  assert.ok(jql.includes('text ~ "hello"') || jql.includes('text ~ "world"'), jql);
});

test('findPrecedent: query-only search failure -> error payload', async () => {
  installForge({
    jira: (url) => (url.includes('/search') ? errRes(500) : notFound()),
    confluence: () => ok({ results: [] }),
    twg: () => ok({ data: {} }),
  });
  const res = await callFind({ query: 'anything' });
  assert.ok(res.error.startsWith('find_precedent failed:'), res.error);
});

// ---------- getStallSignals ----------

test('getStallSignals: missing issueKey -> error', async () => {
  const res = await callStall({});
  assert.deepEqual(res, { error: 'issueKey is required' });
});

test('getStallSignals: returns deterministic stall payload', async () => {
  installBase();
  const res = await callStall({ issueKey: 'SEC-1' });
  assert.equal(res.issueKey, 'SEC-1');
  assert.equal(res.isStalled, true); // indeterminate status signal
  assert.equal(res.statusCategory, 'indeterminate');
  assert.ok(Array.isArray(res.signals));
  assert.equal(typeof res.ageHours, 'number');
  assert.equal(res.lastActor, 'acct:r');
});

test('getStallSignals: fresh done issue -> not stalled', async () => {
  installBase({
    issue: rawIssue('SEC-2', {
      status: { name: 'Done', statusCategory: { key: 'done' } },
      updated: new Date().toISOString(),
    }),
  });
  const res = await callStall({ issueKey: 'SEC-2' });
  assert.equal(res.isStalled, false);
});

test('getStallSignals: issue fetch failure -> error payload', async () => {
  installForge({ jira: () => errRes(403), confluence: () => ok({ results: [] }), twg: () => ok({ data: {} }) });
  const res = await callStall({ issueKey: 'NOPE-9' });
  assert.ok(res.error.startsWith('get_stall_signals failed:'), res.error);
});
