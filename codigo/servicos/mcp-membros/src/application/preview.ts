import { createHash } from 'node:crypto';
import type { ActionDraft, PreparedChange } from '@mfp/api-agente/tools';

/** What the person has to see before a change, written by the system and never by the client (RN-IA-MCP-006). */
export interface Preview {
  readonly effect: string;
  readonly details: ReadonlyArray<{ readonly label: string; readonly value: string }>;
  readonly irreversible: boolean;
}

/** `assistant.confirm.label.who` is `who`: the client words it in the language of the person. */
const labelOf = (key: string): string => key.split('.').at(-1) ?? key;

export const previewOfDraft = ({ step, summary }: ActionDraft): Preview => ({
  effect: step.line,
  details: summary.details.map(({ labelKey, value }) => ({ label: labelOf(labelKey), value })),
  irreversible: summary.consequenceKey !== undefined,
});

export const previewOfChange = ({ line, target }: PreparedChange): Preview => ({
  effect: line,
  details: target ? [{ label: 'who', value: target.displayName }] : [],
  irreversible: false,
});

/** The same data in another order is the same data. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === 'object' && !Array.isArray(inner) ? Object.fromEntries(Object.entries(inner).toSorted(([a], [b]) => (a < b ? -1 : 1))) : inner,
  );

/** With what the preview said: when what is there changes in between, the person sees it again before it goes out. */
export const fingerprintOf = (tool: string, args: Readonly<Record<string, unknown>>, preview: Preview): string => createHash('sha256').update(canonical({ tool, args, preview })).digest('hex');
