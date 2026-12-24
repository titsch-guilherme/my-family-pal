import type { CapException, Pause } from '../domain/team-controls.ts';

export interface TeamControls {
  readonly exception: CapException | undefined;
  /** Of the family and of the person. */
  readonly pauses: readonly Pause[];
}

/** Read on every request (RNF-AGENTE-SEG-017). It gives what is on record: who reads checks the dates. */
export interface TeamControlsReader {
  controlsOf(familyId: string, userId: string): Promise<TeamControls>;
}
