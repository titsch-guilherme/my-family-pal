import { pauseInForce } from '../domain/team-controls.ts';
import type { Clock } from '../ports/conversation-repository.ts';
import type { TeamControlsReader } from '../ports/team-controls.ts';

export interface McpControls {
  readonly paused: boolean;
  /** Confirmation the team requires, by tool (ADR-0072, item 3). Empty until the team has where to set it, as in the assistant. */
  readonly levels: Readonly<Record<string, 'none' | 'simple' | 'reinforced'>>;
}

/** The pause of the team is worth in the MCP too (RF-IA-MCP-001 C07). The monthly cap is not: no model is called there. */
export const createMcpControls = ({ controls, clock }: { readonly controls: TeamControlsReader; readonly clock: Clock }) =>
  async ({ familyId, personId }: { readonly familyId: string; readonly personId: string }): Promise<McpControls> => {
    const { pauses } = await controls.controlsOf(familyId, personId);
    return { paused: pauseInForce(pauses, clock.now()) !== undefined, levels: {} };
  };
