// G1 live smoke for DealBlocker Radar. One command:
//   node demo/pipeline/verify-g1.mjs [ISSUE_KEY]   (default SECOPS-164)
// Per-gate PASS/FAIL lines; exit non-zero if any gate fails.
// Handles the Forge "Allow access" consent popup when present.
import { chromium } from '/home/kaoru/projects/codegeist-2026/demo/browser/node_modules/playwright-core/index.mjs';
import { existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const authPath = '/home/kaoru/projects/codegeist-2026/demo/browser/.auth/jira-user.json';
const pw = join(homedir(), '.cache', 'ms-playwright');
const revs = readdirSync(pw).filter((d) => d.startsWith('chromium-')).sort().reverse();
const exe = join(pw, revs[0], 'chrome-linux64', 'chrome');
const shotsDir = join(process.cwd(), 'demo/shots');
mkdirSync(shotsDir, { recursive: true });

const ISSUE = process.argv[2] || 'SECOPS-164';
let failures = 0;
const gate = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) failures++; };

const browser = await chromium.launch({ executablePath: exe, headless: true });
const ctx = await browser.newContext({
  storageState: existsSync(authPath) ? authPath : undefined,
  viewport: { width: 1440, height: 1000 },
});
const page = await ctx.newPage();
await page.goto(`https://one-atlas-wywx.atlassian.net/browse/${ISSUE}`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);

// Consent popup (Forge platform-rendered) if present.
const allowBtn = page.getByRole('button', { name: /Allow access/i });
if (await allowBtn.count()) {
  const popupPromise = page.waitForEvent('popup', { timeout: 15000 }).catch(() => null);
  await allowBtn.first().click().catch(() => {});
  const popup = await popupPromise;
  if (popup) {
    for (let i = 0; i < 10; i++) {
      await popup.waitForTimeout(3000).catch(() => {});
      const c = popup.getByRole('button', { name: /Allow|Accept|Grant access/i }).first();
      if (await c.count()) { await c.click().catch(() => {}); break; }
    }
    await popup.close().catch(() => {});
  }
  await page.waitForTimeout(10000);
}

const card = page.getByText(/Precedent & Stall Card/).first();
await card.scrollIntoViewIfNeeded().catch(() => {});
await page.mouse.move(700, 500);
await page.mouse.wheel(0, 700);

const stall = page.getByText(/Stalled —|no activity for/).first();
await stall.waitFor({ timeout: 90000 }).then(() => gate('panel renders + stall signal', true)).catch(() => gate('panel renders + stall signal', false));
gate('precedents ranked with citations', (await page.getByText(/Similar precedents \(\d+\)/).count()) > 0);
gate('approver accountId cited', (await page.getByText(/Approver: [0-9a-f]{16,}/).count()) > 0);
gate('seed button present (or precedents found)', (await page.getByRole('button', { name: /Seed demo corpus/i }).count()) > 0);
gate('no Partial-data banner', (await page.getByText(/Partial data/).count()) === 0);

await page.keyboard.press('Escape');
await page.screenshot({ path: join(shotsDir, `g1-${ISSUE.toLowerCase()}.png`) });
console.log(`screenshot: demo/shots/g1-${ISSUE.toLowerCase()}.png`);
console.log(failures === 0 ? 'ALL GATES PASS' : `${failures} GATE(S) FAILED`);
await browser.close();
process.exit(failures === 0 ? 0 : 1);
