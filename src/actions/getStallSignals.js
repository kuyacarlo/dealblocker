import { getIssue, asUserContext } from '../lib/rest';
import { computeStallSignals } from '../lib/stall';

/**
 * Rovo action `get_stall_signals` (GET): deterministic stall check only.
 * Forge action modules invoke plain async (payload, context) handlers directly.
 */
export async function handler(rawPayload) {
  const payload = rawPayload?.payload || rawPayload || {};
  const { issueKey } = payload;
  if (!issueKey) return { error: 'issueKey is required' };
  try {
    const issue = await getIssue(asUserContext(), issueKey);
    return computeStallSignals(issue);
  } catch (e) {
    return { error: `get_stall_signals failed: ${e.message}` };
  }
}
