import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankPrecedents } from '../src/lib/precedent.js';

// rankPrecedents is the deterministic scoring core. These tests pin the
// observable contract: signal -> points, confidence bands, filtering,
// ordering, and link shaping. Token math is asserted through scores and
// matchedSignals, never through internals.

const stalled = (over = {}) => ({
  key: 'REQ-1',
  summary: '',
  description: '',
  issueType: '',
  labels: [],
  statusCategory: 'indeterminate',
  updated: '2026-12-01T00:00:00.000Z',
  projectKey: 'REQ',
  ...over,
});

const cand = (over = {}) => ({
  key: 'SEC-1',
  summary: '',
  description: '',
  issueType: '',
  labels: [],
  statusCategory: 'done',
  updated: '2026-11-01T00:00:00.000Z',
  projectKey: 'SEC',
  ...over,
});

const page = (over = {}) => ({
  kind: 'page',
  key: '100',
  title: '',
  url: null,
  excerpt: '',
  ...over,
});

const SITE = 'https://team.atlassian.net';

// Stalled token set of exactly 5 content words, no issueType/labels/query:
// {apple, banana, cherry, delta, echo}.
const FIVE = stalled({ summary: 'apple banana cherry delta echo' });

test('rank: empty inputs -> empty precedents', () => {
  assert.deepEqual(rankPrecedents(FIVE, [], []), []);
  assert.deepEqual(rankPrecedents(FIVE, null, null), []);
});

// ---------- keyword overlap tiers (0.6+ -> 3, 0.35+ -> 2, 0.2+ -> 1) ----------

test('rank: keyword overlap >=0.6 scores 3 ("strong resemblance")', () => {
  // candidate tokens {apple..fig} size 6, shared 5, min(5,6)=5 -> ratio 1.0
  const [p] = rankPrecedents(
    FIVE,
    [cand({ summary: 'apple banana cherry delta echo fig' })],
  );
  assert.equal(p.score, 3);
  assert.ok(p.matchedSignals.some((s) => s.includes('keyword overlap 100%')));
  assert.equal(p.confidence, 'low'); // single signal class
});

test('rank: keyword overlap exactly 0.6 scores 3', () => {
  // stalled 5 tokens, candidate 5 tokens, 3 shared -> 3/5 = 0.6
  const [p] = rankPrecedents(
    FIVE,
    [cand({ summary: 'apple banana cherry fig grape' })],
  );
  assert.equal(p.score, 3);
  assert.ok(p.matchedSignals.some((s) => s.includes('keyword overlap 60%')));
});

test('rank: keyword overlap 0.4 (0.35 band) scores 2', () => {
  // 2 shared of min(5,5) -> 0.4
  const [p] = rankPrecedents(
    FIVE,
    [cand({ summary: 'apple banana fig grape kiwi' })],
  );
  assert.equal(p.score, 2);
  assert.ok(p.matchedSignals.some((s) => s.includes('keyword overlap 40%')));
});

test('rank: keyword overlap exactly 0.2 scores 1', () => {
  // 1 shared of min(5,5) -> 0.2, the firing threshold
  const [p] = rankPrecedents(
    FIVE,
    [cand({ summary: 'apple fig grape kiwi lemon' })],
  );
  assert.equal(p.score, 1);
  assert.ok(p.matchedSignals.some((s) => s.includes('keyword overlap 20%')));
});

test('rank: keyword overlap below 0.2 -> candidate filtered out', () => {
  const out = rankPrecedents(
    FIVE,
    [cand({ summary: 'fig grape kiwi lemon melon' })], // zero shared tokens
  );
  assert.equal(out.length, 0);
});

// ---------- request type / labels / policy link ----------

test('rank: same issueType adds "same request type" (+3)', () => {
  const s = stalled({ summary: 'apple banana cherry delta echo', issueType: 'Task' });
  const [p] = rankPrecedents(s, [
    cand({ summary: 'apple banana cherry delta echo fig', issueType: 'Task' }),
  ]);
  assert.ok(p.matchedSignals.includes('same request type'));
  // type 3 + kw 3 = 6, two signal classes -> high
  assert.equal(p.score, 6);
  assert.equal(p.confidence, 'high');
});

test('rank: shared labels add "shared labels: ..." (+2)', () => {
  const s = stalled({ summary: 'apple banana cherry delta echo', labels: ['sec', 'legal'] });
  const [p] = rankPrecedents(s, [
    cand({ summary: 'apple banana cherry delta echo fig', labels: ['legal', 'other'] }),
  ]);
  assert.ok(p.matchedSignals.some((s2) => s2.startsWith('shared labels: legal')));
  // kw 3 + label 2 = 5, two classes -> medium (score >= 4)
  assert.equal(p.score, 5);
  assert.equal(p.confidence, 'medium');
});

test('rank: policy link fires on page id in candidate text (+2)', () => {
  const pg = page({ key: '4242', title: 'Unrelated Title' });
  const [p] = rankPrecedents(
    FIVE,
    [cand({ summary: 'apple banana cherry delta echo fig', description: 'Decided per page 4242.' })],
    [pg],
  );
  const issue = p; // first result is the issue
  assert.equal(issue.kind, 'issue');
  assert.ok(issue.matchedSignals.some((s) => s.includes('links policy page')));
  assert.equal(issue.score, 5); // kw 3 + policy 2
});

test('rank: policy link fires on page TITLE in candidate text (+2)', () => {
  const pg = page({ key: '777', title: 'Approval Policy — Exceptions' });
  const [p] = rankPrecedents(
    FIVE,
    [
      cand({
        summary: 'apple banana cherry delta echo fig',
        description: 'Handled under the approval policy — exceptions memo.',
      }),
    ],
    [pg],
  );
  assert.ok(p.matchedSignals.some((s) => s.includes('links policy page Approval Policy')));
});

test('rank: policy link alone is low confidence (not counted in signal classes)', () => {
  // Disjoint keywords, no type/labels: only the +2 policy signal fires.
  const s = stalled({ summary: 'apple banana cherry delta echo' });
  const pg = page({ key: '4242', title: 'Some Policy' });
  const out = rankPrecedents(
    s,
    [cand({ summary: 'fig grape kiwi lemon melon', description: 'per 4242' })],
    [pg],
  );
  const issue = out.find((x) => x.kind === 'issue');
  assert.equal(issue.score, 2);
  assert.equal(issue.confidence, 'low');
});

// ---------- confidence bands ----------

test('rank: type + strong keyword overlap -> high confidence', () => {
  const s = stalled({ summary: 'apple banana cherry', issueType: 'Task', labels: ['sec'] });
  const [p] = rankPrecedents(s, [
    cand({ summary: 'apple banana cherry date', issueType: 'Task', labels: ['sec'] }),
  ]);
  assert.equal(p.confidence, 'high'); // type+kw+label, score 8
  assert.equal(p.score, 8);
});

test('rank: type + labels with suppressed keyword overlap -> medium', () => {
  // 10 stalled tokens vs 10 candidate tokens sharing only 'task' -> 0.1 < 0.2
  const s = stalled({
    summary: 'apple banana cherry date elderberry fig grape honeydew iris',
    issueType: 'Task',
    labels: ['sec'],
  });
  const [p] = rankPrecedents(s, [
    cand({
      summary: 'jackfruit kiwi lemon mango nectarine orange papaya quince raspberry',
      issueType: 'Task',
      labels: ['sec'],
    }),
  ]);
  assert.ok(!p.matchedSignals.some((x) => x.includes('keyword')), 'no keyword signal');
  assert.equal(p.score, 5); // type 3 + label 2
  assert.equal(p.confidence, 'medium'); // two classes
});

test('rank: strong keyword + policy link, single counted class -> medium via score', () => {
  const pg = page({ key: '4242', title: 'Policy' });
  const [p] = rankPrecedents(
    FIVE,
    [cand({ summary: 'apple banana cherry delta echo fig', description: 'ref 4242' })],
    [pg],
  );
  assert.equal(p.score, 5); // kw 3 + policy 2
  assert.equal(p.confidence, 'medium'); // score >= 4 despite count == 1
});

// ---------- candidate filtering ----------

test('rank: non-done candidates without resolutiondate are excluded', () => {
  const out = rankPrecedents(
    FIVE,
    [
      cand({ key: 'OPEN-1', statusCategory: 'indeterminate', summary: 'apple banana cherry delta echo fig' }),
      cand({ key: 'DONE-1', statusCategory: 'done', summary: 'apple banana cherry delta echo fig' }),
    ],
  );
  assert.equal(out.length, 1);
  assert.equal(out[0].key, 'DONE-1');
});

test('rank: resolutiondate alone admits a non-done-status candidate', () => {
  const out = rankPrecedents(
    FIVE,
    [
      cand({
        key: 'RES-1',
        statusCategory: 'indeterminate',
        resolutiondate: '2026-11-15T00:00:00.000Z',
        summary: 'apple banana cherry delta echo fig',
      }),
    ],
  );
  assert.equal(out.length, 1);
  assert.equal(out[0].decidedAt, '2026-11-15T00:00:00.000Z');
});

test('rank: decidedAt falls back to updated; approverAccountId passthrough', () => {
  const [p] = rankPrecedents(FIVE, [
    cand({
      summary: 'apple banana cherry delta echo fig',
      assigneeAccountId: 'acct:approver',
      resolutiondate: null,
      updated: '2026-11-20T00:00:00.000Z',
    }),
  ]);
  assert.equal(p.decidedAt, '2026-11-20T00:00:00.000Z');
  assert.equal(p.approverAccountId, 'acct:approver');
});

// ---------- pages ----------

test('rank: page below 15% overlap returns null -> excluded, no crash', () => {
  // Regression: scorePage used to return null and the filter read .score
  // on it. Weak-overlap pages must be dropped silently.
  const out = rankPrecedents(
    FIVE,
    [cand({ summary: 'apple banana cherry delta echo fig' })],
    [
      page({ key: '1', title: 'Totally unrelated', excerpt: 'fig grape kiwi' }),
      page({ key: '2', title: 'Also unrelated', excerpt: 'melon papaya quince' }),
    ],
  );
  assert.equal(out.filter((x) => x.kind === 'page').length, 0);
  assert.equal(out.length, 1); // only the issue
});

test('rank: well-matching page appears as kind=page with medium confidence', () => {
  const out = rankPrecedents(
    FIVE,
    [],
    [page({ key: '9', title: 'apple banana policy', excerpt: 'covers cherry delta echo rules', url: '/spaces/X/pages/9' })],
  );
  assert.equal(out.length, 1);
  const p = out[0];
  assert.equal(p.kind, 'page');
  assert.equal(p.key, '9');
  assert.equal(p.confidence, 'medium'); // ratio >= 0.4
  assert.equal(p.approverAccountId, null);
  assert.equal(p.decidedAt, null);
});

test('rank: weak-but-present page overlap -> low confidence page', () => {
  // stalled 5 tokens; page tokens {apple, fig, grape, kiwi, lemon} -> 1/5 = 0.2
  const out = rankPrecedents(
    FIVE,
    [],
    [page({ key: '9', title: 'apple notes', excerpt: 'fig grape kiwi lemon', url: '/x' })],
  );
  assert.equal(out.length, 1);
  assert.equal(out[0].confidence, 'low');
});

// ---------- links ----------

test('rank: siteUrl makes issue and page links absolute', () => {
  const out = rankPrecedents(
    FIVE,
    [cand({ key: 'SEC-9', summary: 'apple banana cherry delta echo fig' })],
    [page({ key: '9', title: 'apple banana policy', excerpt: 'cherry delta echo', url: '/spaces/X/pages/9' })],
    '',
    SITE,
  );
  const issue = out.find((x) => x.kind === 'issue');
  const pg = out.find((x) => x.kind === 'page');
  assert.equal(issue.url, `${SITE}/browse/SEC-9`);
  assert.equal(pg.url, `${SITE}/wiki/spaces/X/pages/9`);
});

test('rank: without siteUrl links stay relative; absolute page url untouched', () => {
  const out = rankPrecedents(
    FIVE,
    [cand({ key: 'SEC-9', summary: 'apple banana cherry delta echo fig' })],
    [
      page({ key: '9', title: 'apple banana policy', excerpt: 'cherry delta echo', url: '/spaces/X/pages/9' }),
      page({ key: '10', title: 'apple cherry policy', excerpt: 'delta echo banana', url: 'https://other/wiki/p/10' }),
    ],
  );
  const issue = out.find((x) => x.kind === 'issue');
  assert.equal(issue.url, '/browse/SEC-9');
  const rel = out.find((x) => x.key === '9');
  const abs = out.find((x) => x.key === '10');
  assert.equal(rel.url, '/spaces/X/pages/9'); // NOT prefixed with /wiki
  assert.equal(abs.url, 'https://other/wiki/p/10');
});

// ---------- ordering / limits ----------

test('rank: results sorted by score desc, issues before pages, capped 5+3', () => {
  const weak = cand({ key: 'W-1', summary: 'apple fig grape kiwi lemon' }); // +1
  const strong = cand({ key: 'S-1', summary: 'apple banana cherry delta echo fig' }); // +3
  const mid = cand({ key: 'M-1', summary: 'apple banana fig grape kiwi' }); // +2
  const seven = Array.from({ length: 7 }, (_, i) =>
    cand({ key: `C-${i}`, summary: 'apple banana cherry delta echo fig' }),
  );
  const pages = Array.from({ length: 5 }, (_, i) =>
    page({ key: `P-${i}`, title: 'apple banana', excerpt: 'cherry delta echo', url: `/p/${i}` }),
  );
  const out = rankPrecedents(FIVE, [weak, strong, mid, ...seven], pages);
  const issues = out.filter((x) => x.kind === 'issue');
  const pgs = out.filter((x) => x.kind === 'page');
  assert.equal(issues.length, 5);
  assert.equal(pgs.length, 3);
  assert.ok(out.indexOf(issues[0]) < out.indexOf(pgs[0]), 'issues precede pages');
  const scores = issues.map((x) => x.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
});

// ---------- queryText ----------

test('rank: queryText contributes tokens to the stalled side', () => {
  const s = stalled({ summary: '', description: '', issueType: '' });
  const c = cand({ summary: 'apple banana cherry' });
  assert.equal(rankPrecedents(s, [c]).length, 0); // nothing to match
  const out = rankPrecedents(s, [c], [], 'apple banana');
  assert.equal(out.length, 1);
  assert.equal(out[0].score, 3); // ratio 1.0 -> tier 3
});
