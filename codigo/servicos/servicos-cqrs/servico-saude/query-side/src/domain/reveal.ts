// The operators' reveals of sensitive data (RN-BKO-VISAO-005), as this service keeps them from the identity events
// (ADR-0061 item 4). Each one is good for one operator and one member, until its deadline.

export interface Reveal {
  readonly familyId: string;
  readonly memberId: string;
  readonly operatorId: string;
  readonly revealedUntil: string;
}

/** Who asks. Only some roles may see sensitive data, even with a reveal still open. */
export interface Viewer {
  readonly operatorId: string;
  readonly mayReveal: boolean;
}

export const revealOf = (familyId: string, data: Readonly<Record<string, unknown>>): Reveal | undefined => {
  const { memberId, operatorId, revealedUntil } = data;
  if (typeof memberId !== 'string' || typeof operatorId !== 'string' || typeof revealedUntil !== 'string') return undefined;
  return Number.isNaN(Date.parse(revealedUntil)) ? undefined : { familyId, memberId, operatorId, revealedUntil };
};

/** What an operator gets in the place of a sensitive value: that it is hidden and, to who may, how to reveal it. */
export const hiddenFrom = (viewer: Viewer, memberId: string) => ({
  hidden: true as const,
  ...(viewer.mayReveal ? { reveal: { command: 'CMD-AdminRevealSensitiveData' as const, memberId } } : {}),
});

export const isOpen = (reveal: Reveal | undefined, viewer: Viewer, now: Date): boolean =>
  viewer.mayReveal && reveal?.operatorId === viewer.operatorId && Date.parse(reveal.revealedUntil) > now.getTime();
