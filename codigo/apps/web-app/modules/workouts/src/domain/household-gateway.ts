// Outbound port shared by the workouts capabilities: who is looking and whose workouts they may open (family service:
// QRY-GetMyContext, QRY-ListFamilyMembers) and today's date in the member's calendar.

import type { Household } from './workouts.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

export interface HouseholdGateway {
  getHousehold(call?: Call): Promise<Household>;
  /** Today in the member's local calendar (YYYY-MM-DD). */
  today(): string;
  /** Now (epoch ms); the fake pins it to the prototype's clock. */
  now(): number;
}
