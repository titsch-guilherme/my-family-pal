export const familyPath = (familyId: string): string => `/families/${encodeURIComponent(familyId)}`;

/** The card of the assistant, in the record of the family, opens the pause dialog on this person. */
export const PAUSE_PARAM = 'pause';
