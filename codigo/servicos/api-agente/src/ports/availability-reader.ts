import type { Availability } from '../domain/availability.ts';
import type { MemberContext } from './member-context.ts';

/** Team pause, monthly limit and health of the model, already reduced to the most restrictive one. */
export interface AvailabilityReader {
  read(userId: string, member: MemberContext): Promise<Availability>;
}
