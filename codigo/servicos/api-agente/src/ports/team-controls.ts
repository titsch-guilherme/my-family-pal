import type { CapException, Pause } from '../domain/team-controls.ts';

export interface TeamControls {
  readonly exception: CapException | undefined;
  /** Of the family and of the person. */
  readonly pauses: readonly Pause[];
}

/** What is about an account or a family goes with it. */
export interface TeamControlsEraser {
  forgetUser(userId: string): Promise<void>;
  forgetFamily(familyId: string): Promise<void>;
}

/** Read on every request (RNF-AGENTE-SEG-017). It gives what is on record: who reads checks the dates. */
export interface TeamControlsReader {
  controlsOf(familyId: string, userId: string): Promise<TeamControls>;
}
