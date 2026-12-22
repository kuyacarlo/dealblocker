import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Box,
  Button,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Stack,
  Text,
} from '@forge/react';
import { invoke, rovo, view } from '@forge/bridge';

const CONFIDENCE_APPEARANCE = {
  high: 'success',
  medium: 'inprogress',
  low: 'default',
};

const App = () => {
  const [card, setCard] = useState(null);
  const [issueKey, setIssueKey] = useState(null);
  const [error, setError] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState(null);
  const [agentBusy, setAgentBusy] = useState(false);
  const [agentError, setAgentError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    view.getContext().then((ctx) => {
      const key =
        ctx?.extension?.issue?.key ||
        ctx?.extension?.issueKey ||
        ctx?.issueKey ||
        null;
      const siteUrl = ctx?.siteUrl || '';
      if (!key) {
        if (!cancelled) setError('No issue in context');
        return;
      }
      if (!cancelled) setIssueKey(key);
      invoke('getPrecedentCard', { issueKey: key, siteUrl })
        .then((data) => {
          if (cancelled) return;
          if (data?.error) setError(data.error);
          else setCard(data);
        })
        .catch((e) => {
          if (!cancelled) setError(String(e));
        });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const onSeed = async () => {
    setSeeding(true);
    setSeedResult(null);
    try {
      const ctx = await view.getContext();
      const key =
        ctx?.extension?.issue?.key ||
        ctx?.extension?.issueKey ||
        ctx?.issueKey ||
        issueKey ||
        null;
      const result = await invoke('seedDemoData', key ? { issueKey: key } : {});
      setSeedResult(result);
      // Re-fetch the card so precedents appear immediately after seeding.
      if (key) {
        const data = await invoke('getPrecedentCard', {
          issueKey: key,
          siteUrl: ctx?.siteUrl || '',
        });
        if (data?.error) setError(data.error);
        else setCard(data);
      }
    } catch (e) {
      setSeedResult({ error: String(e) });
    } finally {
      setSeeding(false);
    }
  };

  const onAskAgent = async () => {
    setAgentBusy(true);
    setAgentError(null);
    try {
      const enabled = await rovo.isEnabled().catch(() => false);
      if (!enabled) {
        setAgentError('Rovo is not enabled on this site.');
        return;
      }
      await rovo.open({
        type: 'forge',
        agentKey: 'precedent-handoff-agent',
        agentName: 'Precedent & Handoff Agent',
        prompt: `Find similar past precedents for ${card.issueKey}, check stall signals, and draft an advisory handoff brief naming the original approver for human review.`,
      });
    } catch (e) {
      setAgentError(e?.message || 'Could not open Rovo.');
    } finally {
      setAgentBusy(false);
    }
  };

  if (error) {
    return (
      <Box padding="space.200">
        <SectionMessage appearance="error" title="Precedent & Stall Card">
          <Text>{error}</Text>
        </SectionMessage>
      </Box>
    );
  }
  if (!card) {
    return (
      <Box padding="space.200">
        <Text>Scanning for precedents…</Text>
      </Box>
    );
  }

  return (
    <Box padding="space.200">
      <Stack space="space.150">
        <Inline spread="space-between" alignBlock="center">
          <Heading size="small">Precedent &amp; Stall Card</Heading>
          <Badge appearance={card.stall?.isStalled ? 'inprogress' : 'success'}>
            {card.stall?.isStalled
              ? `Stalled${card.stall.ageHours >= 1 ? ` — ${Math.floor(card.stall.ageHours)}h since activity` : ' — waiting on approver'}`
              : 'Not stalled'}
          </Badge>
        </Inline>

        {card.degraded && (
          <SectionMessage appearance="warning" title="Partial data">
            <Text>
              Some sources were unavailable; results may be incomplete.
            </Text>
          </SectionMessage>
        )}

        {(card.notes || []).map((n, i) => (
          <Text key={i} color="color.text.subtle" size="small">
            {n}
          </Text>
        ))}

        {(card.stall?.signals || []).length > 0 && (
          <Stack space="space.050">
            <Text weight="semibold" size="small">Stall signals</Text>
            {card.stall.signals.map((s, i) => (
              <Text key={i} size="small">• {s}</Text>
            ))}
          </Stack>
        )}

        <Stack space="space.050">
          <Text weight="semibold" size="small">
            Similar precedents ({card.precedents?.length || 0})
          </Text>
          {(card.precedents || []).length === 0 && (
            <Text size="small" color="color.text.subtle">
              No precedents found. Try seeding the demo corpus.
            </Text>
          )}
          {(card.precedents || []).map((p, i) => (
            <Box key={`${p.kind}-${p.key}-${i}`} padding="space.100">
              <Stack space="space.050">
                <Inline space="space.100" alignBlock="center">
                  <Lozenge appearance={CONFIDENCE_APPEARANCE[p.confidence] || 'default'}>
                    {p.confidence} confidence
                  </Lozenge>
                  <Text weight="semibold" size="small">
                    {p.kind === 'issue' ? p.key : 'Page'} {p.title}
                  </Text>
                </Inline>
                {(p.matchedSignals || []).map((s, j) => (
                  <Text key={j} size="small" color="color.text.subtle">
                    ↳ {s}
                  </Text>
                ))}
                {(p.approverName || p.approverAccountId) && (
                  <Text size="small" color="color.text.subtle">
                    Approver: {p.approverName || p.approverAccountId}
                  </Text>
                )}
                {p.url && p.url.startsWith('http') && (
                  <Link href={p.url} openNewTab>Open source</Link>
                )}
              </Stack>
            </Box>
          ))}
        </Stack>

        <Text size="small" color="color.text.subtle">
          Precedents are advisory — similar is not identical. Results are
          permission-filtered for your account.
        </Text>

        <Inline space="space.100" alignBlock="center">
          <Button
            appearance="primary"
            isDisabled={agentBusy}
            onClick={onAskAgent}
          >
            {agentBusy ? 'Opening…' : 'Ask the agent'}
          </Button>
          <Button
            appearance="default"
            isDisabled={seeding}
            onClick={onSeed}
          >
            {seeding ? 'Seeding…' : 'Seed demo corpus'}
          </Button>
        </Inline>
        {agentError && (
          <Text size="small" color="color.text.danger">
            {agentError}
          </Text>
        )}
        {seedResult?.message && (
          <Stack space="space.050">
            <Text size="small">{seedResult.message}</Text>
            {seedResult.stalledIssueKey && (
              <Link href={`/browse/${seedResult.stalledIssueKey}`}>
                Open stalled request: {seedResult.stalledIssueKey}
              </Link>
            )}
          </Stack>
        )}
        {seedResult?.error && (
          <Text size="small" color="color.text.danger">
            {seedResult.error}
          </Text>
        )}
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
