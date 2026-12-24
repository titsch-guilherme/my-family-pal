// Units of whoever uses the app (RF-ALI-COMPRAS-002 C06): the preferences store answers with them, as in the other modules.
import { IMPERIAL_UNITS, configureMemberPreferences, refreshMemberPreferences, type UnitChoice } from '@mfp/web-navigation';

export async function useUnits(units: UnitChoice = IMPERIAL_UNITS): Promise<void> {
  configureMemberPreferences(
    { load: async () => ({ dismissedNotices: [], units: { value: units, updatedAt: '2026-12-08T12:00:00.000Z' } }), save: async () => undefined },
    { member: 'u-units', storage: null },
  );
  await refreshMemberPreferences();
}

/** Back to no choice: the default of the language (pt-BR, g and mL) for the next scenario. */
export const forgetUnits = (): void => configureMemberPreferences(null);
