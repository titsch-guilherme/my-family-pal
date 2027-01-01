/** Codes, ids, counts and times only: never text of the request, answer, arguments or results (RNF-AGENTE-PRIV-002). */
export type TurnLogFields = Readonly<Record<string, string | number | boolean>>;

export interface TurnLog {
  record(event: 'turn.completed' | 'turn.limited' | 'turn.refused' | 'turn.failed' | 'turn.unbacked' | 'tool.finished' | 'tool.blocked', fields: TurnLogFields): void;
  /** Unexpected error, reported without its message to the person. */
  error(error: unknown): void;
}
