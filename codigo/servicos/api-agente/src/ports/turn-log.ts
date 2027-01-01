/** Codes, ids, counts and times only: never text of the request, answer, arguments or results (RNF-AGENTE-PRIV-002). */
export type TurnLogFields = Readonly<Record<string, string | number | boolean>>;

export interface TurnLog {
  /** `tool.repeated`: the model tried again what was done, and nobody asked. Not a block: it says nothing about the person. */
  record(event: 'turn.completed' | 'turn.limited' | 'turn.refused' | 'turn.failed' | 'turn.unbacked' | 'tool.finished' | 'tool.blocked' | 'tool.repeated', fields: TurnLogFields): void;
  /** Unexpected error, reported without its message to the person. */
  error(error: unknown): void;
}
