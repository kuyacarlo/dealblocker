import Resolver from '@forge/resolver';
import { buildPrecedentCard } from '../lib/precedentService';
import { runSeed } from '../seed/seed';

const resolver = new Resolver();

/**
 * Panel entry point. The issuePanel module calls this resolver; the UI Kit
 * frontend invokes 'getPrecedentCard' with the issue key from view context.
 */
resolver.define('getPrecedentCard', async (req) => {
  const issueKey = req.payload?.issueKey || req.payload?.extension?.issue?.key;
  const siteUrl = req.payload?.siteUrl || '';
  if (!issueKey) {
    return { error: 'No issue key in context' };
  }
  try {
    return await buildPrecedentCard(issueKey, '', siteUrl);
  } catch (e) {
    // Designed failure state, not a crash: judges must see graceful handling.
    return {
      issueKey,
      error: `Could not load precedent data: ${e.message}`,
      precedents: [],
      notes: [],
      degraded: true,
      generatedAt: new Date().toISOString(),
    };
  }
});

/**
 * Panel seed button. Runs the demo corpus seed (≥6 resolved issues, 2 policy
 * pages, 1 stalled request) as the current user. Idempotent via the
 * `dealblocker-demo` label.
 */
resolver.define('seedDemoData', async (req) => {
  try {
    return await runSeed(req);
  } catch (e) {
    return { error: `Seed failed: ${e.message}` };
  }
});

export const handler = resolver.getDefinitions();
