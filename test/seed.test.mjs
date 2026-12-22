import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installForge, ok, errRes, notFound } from './helpers/forge-mock.mjs';
import { runSeed, SEED_LABEL } from '../src/seed/seed.js';

// runSeed drives many Jira/Confluence endpoints asUser. The mock routes by
// URL shape; tests capture POST bodies to assert corpus content.

const adfText = (t) => t;

const labeledIssue = (key, summary, statusCategory = 'done', labels = [SEED_LABEL]) => ({
  key,
  fields: {
    summary,
    status: { statusCategory: { key: statusCategory } },
    labels,
    updated: '2026-12-01T00:00:00.000Z',
  },
});

/**
 * Full-corpus fixture: 6 resolved + 1 stalled issue already labeled.
 * summaries must match RESOLVED_CORPUS for the idempotency check.
 */
const RESOLVED_SUMMARIES = [
  'Exception: EU data-retention terms in customer DPA',
  'Custom subprocessors list for analytics vendor',
  'Exception: discount > 25% requires finance sign-off',
  'SOC 2 report sharing under NDA with prospect',
  'Custom liability cap for enterprise contract',
  'Data residency exception: UK hosting for EU customer',
];
const STALLED_SUMMARY = 'Exception: custom EU data-retention terms for Acme renewal';

function fullCorpus() {
  return [
    ...RESOLVED_SUMMARIES.map((s, i) => labeledIssue(`SEC-${i + 10}`, s, 'done')),
    labeledIssue('SEC-99', STALLED_SUMMARY, 'indeterminate', [SEED_LABEL, 'approval-pending', 'waiting-on-approver']),
  ];
}

const PROJECTS = {
  mixed: { values: [
    { key: 'SD', projectTypeKey: 'service_desk' },
    { key: 'SEC', projectTypeKey: 'software' },
  ] },
  allSD: { values: [
    { key: 'SD1', projectTypeKey: 'service_desk' },
    { key: 'SD2', projectTypeKey: 'service_desk' },
  ] },
  empty: { values: [] },
};

const CREATEMETA = {
  projects: [{
    issuetypes: [
      { name: 'Epic', subtask: false },
      { name: 'Sub-task', subtask: true },
      { name: 'Request', subtask: false },
      { name: 'Bug', subtask: false },
      { name: 'Task', subtask: false },
    ],
  }],
};

/**
 * Install the seed mock.
 * opts.existing: array of normalized-ish issues for the corpus JQL search.
 * opts.projects: project search body. opts.issue: hint-issue body.
 * opts.createmeta: createmeta body or 'fail'. opts.conf: confluence behavior.
 */
function installSeed(opts = {}) {
  const posts = { issues: [], transitions: [], pages: [] };
  const searches = [];
  let issueSeq = 0;

  const jira = (url, o = {}) => {
    const method = o.method || 'GET';
    if (url.includes('/rest/api/3/search')) {
      searches.push(url);
      return ok({ issues: opts.existing || [] });
    }
    if (url.includes('/issue/createmeta')) {
      return opts.createmeta === 'fail' ? errRes(500) : ok(opts.createmeta || CREATEMETA);
    }
    if (url.includes('/rest/api/3/project/search')) {
      return ok(opts.projects || PROJECTS.mixed);
    }
    if (url.includes('/rest/api/3/issue/') && url.includes('/transitions')) {
      if (method === 'GET') {
        return ok({ transitions: opts.noDoneTransition
          ? [{ id: '1', name: 'In Progress', to: { name: 'In Progress' } }]
          : [{ id: '31', name: 'Done', to: { name: 'Done' } }] });
      }
      posts.transitions.push(JSON.parse(o.body));
      return ok({});
    }
    if (url.includes('/rest/api/3/myself')) {
      return ok({ accountId: 'acct-seed-owner', displayName: 'JC Santos' });
    }
    if (url.includes('/rest/api/3/issue/') && method === 'GET') {
      // hint issue lookup: /issue/{key}?fields=project
      return ok(opts.issue || { fields: { project: { key: 'HINT', projectTypeKey: 'software' } } });
    }
    if (url.includes('/rest/api/3/issue') && method === 'POST') {
      posts.issues.push(JSON.parse(o.body));
      issueSeq += 1;
      return opts.createFails
        ? errRes(400, { errorMessages: ['invalid issue'] })
        : ok({ key: `SEC-${100 + issueSeq}` });
    }
    return notFound();
  };

  const confluence = (url, o = {}) => {
    const method = o.method || 'GET';
    if (method === 'POST' && url.includes('/rest/api/content') && !url.includes('/search')) {
      posts.pages.push(JSON.parse(o.body));
      return ok({ id: `pg-${posts.pages.length}` });
    }
    if (url.includes('/rest/api/space')) {
      return opts.conf === 'noSpace' ? ok({ results: [] })
        : opts.conf === 'spaceFail' ? errRes(500)
        : ok({ results: [{ key: 'SP' }] });
    }
    if (url.includes('/rest/api/content/search')) {
      // existing-pages lookup AND post-seed re-search share this endpoint.
      // Return empty until pages were posted, then echo them back.
      if (posts.pages.length > 0) {
        return ok({
          results: posts.pages.map((p, i) => ({
            id: `pg-${i + 1}`, title: p.title, _links: { webui: `/wiki/spaces/SP/pages/pg-${i + 1}` },
          })),
        });
      }
      return ok({ results: [] });
    }
    return notFound();
  };

  installForge({ jira, confluence, twg: () => ok({ data: {} }) });
  return { posts, searches };
}

// ---------- project selection ----------

test('seed: prefers non-service_desk project over service_desk', async () => {
  const { posts } = installSeed();
  const res = await runSeed({ payload: {} });
  assert.equal(res.projectKey, 'SEC');
  assert.ok(posts.issues.length > 0);
  assert.ok(posts.issues.every((b) => b.fields.project.key === 'SEC'));
});

test('seed: falls back to first project when all are service_desk', async () => {
  const { posts } = installSeed({ projects: PROJECTS.allSD });
  const res = await runSeed({ payload: {} });
  assert.equal(res.projectKey, 'SD1');
  assert.ok(posts.issues.every((b) => b.fields.project.key === 'SD1'));
});

test('seed: no visible projects -> error, nothing created', async () => {
  const { posts } = installSeed({ projects: PROJECTS.empty });
  const res = await runSeed({ payload: {} });
  assert.equal(res.error, 'No project visible to create demo issues in');
  assert.equal(posts.issues.length, 0);
});

test('seed: payload issueKey hint resolves project from that issue', async () => {
  const { posts } = installSeed({ issue: { fields: { project: { key: 'HINT', projectTypeKey: 'software' } } } });
  const res = await runSeed({ payload: { issueKey: 'HINT-1' } });
  assert.equal(res.projectKey, 'HINT');
  assert.ok(posts.issues.every((b) => b.fields.project.key === 'HINT'));
});

// ---------- issue type selection ----------

test('seed: issuetype comes from createmeta (skips epic/subtask/request)', async () => {
  const { posts } = installSeed();
  await runSeed({ payload: {} });
  // First usable type in CREATEMETA order: Epic skipped, Sub-task skipped,
  // Request skipped -> 'Bug'.
  assert.ok(posts.issues.length > 0);
  assert.ok(posts.issues.every((b) => b.fields.issuetype.name === 'Bug'),
    posts.issues.map((b) => b.fields.issuetype.name));
});

test('seed: createmeta failure falls back to Task', async () => {
  const { posts } = installSeed({ createmeta: 'fail' });
  await runSeed({ payload: {} });
  assert.ok(posts.issues.every((b) => b.fields.issuetype.name === 'Task'));
});

// ---------- corpus creation ----------

test('seed: fresh site creates 6 resolved + 1 stalled, resolved reach Done', async () => {
  const { posts } = installSeed();
  const res = await runSeed({ payload: {} });
  assert.equal(posts.issues.length, 7);
  assert.equal(res.created.transitioned, 6, 'each resolved issue transitioned');
  assert.equal(res.alreadySeeded, false);
  // Resolved corpus first (6), stalled request last.
  const summaries = posts.issues.map((b) => b.fields.summary);
  assert.equal(summaries[6], STALLED_SUMMARY);
  assert.deepEqual(summaries.slice(0, 6), RESOLVED_SUMMARIES);
  // Every created issue carries the demo label.
  assert.ok(posts.issues.every((b) => b.fields.labels.includes(SEED_LABEL)));
  // Stalled request carries the stall labels the detector reads.
  const stalledBody = posts.issues[6];
  assert.ok(stalledBody.fields.labels.includes('approval-pending'));
  assert.ok(stalledBody.fields.labels.includes('waiting-on-approver'));
});

test('seed: resolved issues cite the policy page (policy-link signal input)', async () => {
  const { posts } = installSeed();
  await runSeed({ payload: {} });
  for (const body of posts.issues.slice(0, 6)) {
    const text = JSON.stringify(body.fields.description);
    assert.ok(text.includes('Approval Policy'), `missing policy cite: ${body.fields.summary}`);
  }
});

test('seed: transition without a Done-like transition is skipped, not forced', async () => {
  const { posts } = installSeed({ noDoneTransition: true });
  const res = await runSeed({ payload: {} });
  assert.equal(res.created.transitioned, 0);
  assert.equal(posts.transitions.length, 0, 'no POST when no done transition');
});

test('seed: full existing corpus -> alreadySeeded, zero creates', async () => {
  const { posts } = installSeed({ existing: fullCorpus() });
  const res = await runSeed({ payload: {} });
  assert.equal(res.alreadySeeded, true);
  assert.equal(res.message, 'Demo corpus already present.');
  assert.equal(posts.issues.length, 0);
});

test('seed: partial corpus creates only missing issues', async () => {
  const existing = [
    labeledIssue('SEC-10', RESOLVED_SUMMARIES[0], 'done'),
    labeledIssue('SEC-11', RESOLVED_SUMMARIES[1], 'done'),
    labeledIssue('SEC-99', STALLED_SUMMARY, 'indeterminate', [SEED_LABEL, 'approval-pending', 'waiting-on-approver']),
  ];
  const { posts } = installSeed({ existing });
  const res = await runSeed({ payload: {} });
  // 4 missing resolved created; stalled already exists -> skipped.
  assert.equal(posts.issues.length, 4);
  const summaries = posts.issues.map((b) => b.fields.summary);
  assert.ok(!summaries.includes(RESOLVED_SUMMARIES[0]));
  assert.ok(!summaries.includes(STALLED_SUMMARY));
  assert.equal(res.created.transitioned, 4);
});

// ---------- Confluence pages ----------

test('seed: creates 2 policy pages with keyword-rich bodies + labels', async () => {
  const { posts } = installSeed();
  const res = await runSeed({ payload: {} });
  assert.equal(posts.pages.length, 2);
  const titles = posts.pages.map((p) => p.title);
  assert.ok(titles.some((t) => t.includes('Approval Policy')));
  assert.ok(titles.some((t) => t.includes('Subprocessor')));
  for (const p of posts.pages) {
    assert.equal(p.type, 'page');
    assert.equal(p.space.key, 'SP');
    const storage = p.body.storage.value;
    // Vocabulary the keyword-ranking signal keys on.
    assert.ok(/data retention|residency|liability|discount|subprocessor/i.test(storage), storage.slice(0, 120));
    assert.ok(storage.includes(SEED_LABEL), 'seed label recorded in body');
    assert.ok(p.metadata.labels.some((l) => l.name === SEED_LABEL));
    assert.ok(p.metadata.labels.some((l) => l.name === 'policy'));
  }
  assert.equal(res.created.pages.length, 2);
});

test('seed: existing policy pages are not duplicated', async () => {
  // Pre-seed the confluence search to report 2 existing pages.
  installForge({
    jira: (url, o = {}) => {
      const method = o.method || 'GET';
      if (url.includes('/rest/api/3/search')) return ok({ issues: fullCorpus() });
      if (url.includes('/issue/createmeta')) return ok(CREATEMETA);
      if (url.includes('/rest/api/3/project/search')) return ok(PROJECTS.mixed);
      if (method === 'POST' && url.includes('/rest/api/3/issue')) {
        return ok({ key: 'SEC-X' });
      }
      return ok({ transitions: [] });
    },
    confluence: (url, o = {}) => {
      const method = o.method || 'GET';
      if (method === 'POST' && url.includes('/rest/api/content')) {
        return ok({ id: 'x' });
      }
      if (url.includes('/rest/api/space')) return ok({ results: [{ key: 'SP' }] });
      if (url.includes('/rest/api/content/search')) {
        return ok({ results: [
          { id: '1', title: 'Approval Policy — Security, Legal & Finance Exceptions' },
          { id: '2', title: 'Subprocessor & Data-Residency Handling Rules' },
        ] });
      }
      return notFound();
    },
    twg: () => ok({ data: {} }),
  });
  const res = await runSeed({ payload: {} });
  assert.equal(res.created.pages.length, 2, 'existing pages returned, none created');
});

test('seed: confluence failure -> pageError, issues still seeded', async () => {
  const { posts } = installSeed({ conf: 'spaceFail' });
  const res = await runSeed({ payload: {} });
  assert.equal(posts.issues.length, 7);
  assert.ok(res.created.pageError, 'pageError recorded');
  assert.equal(res.created.pages.length, 0);
});

test('seed: no visible confluence space -> pageError', async () => {
  const res = await (async () => {
    installSeed({ conf: 'noSpace' });
    return runSeed({ payload: {} });
  })();
  assert.ok(res.created.pageError.includes('no Confluence space'));
});

// ---------- createIssue failure ----------

test('seed: issue create failure rejects with HTTP detail', async () => {
  installSeed({ createFails: true });
  await assert.rejects(() => runSeed({ payload: {} }), /createIssue failed: HTTP 400/);
});
