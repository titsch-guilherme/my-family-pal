import type { Actor } from '@mfp/service-kit';
import { ForbiddenError } from '@mfp/service-kit/errors';
import type { PreferenceReader } from '../ports/preference-reader.ts';

export interface GetReminderPreferencesQuery {
  readonly actor: Actor;
  readonly familyId: string;
}

/** Always of the caller: nobody sees the choices of another person. */
export const createQueryHandlers = (preferences: PreferenceReader) => ({
  getReminderPreferences: async ({ actor: { userId }, familyId }: GetReminderPreferencesQuery) => {
    const access = await preferences.access(familyId, userId);
    if (access === 'blocked') throw new ForbiddenError('The account is blocked.', 'account-blocked');
    if (access !== 'open') throw new ForbiddenError('The user does not belong to this family.', 'not-a-family-member');
    return preferences.read(userId);
  },
});

export type QueryHandlers = ReturnType<typeof createQueryHandlers>;
