import type { Level } from '../domain/confirmation.ts';

/** What the team set for the assistant, which is worth here too (RN-IA-MCP-001 and -007). */
export interface AssistantControls {
  readonly paused: boolean;
  /** Confirmation the team requires, by tool. */
  readonly levels: Readonly<Record<string, Level>>;
}

export interface AssistantControlsReader {
  read(person: { readonly familyId: string; readonly personId: string }): Promise<AssistantControls>;
}
