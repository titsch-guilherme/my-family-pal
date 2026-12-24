/**
 * Whether the assistant answers this person now. The team pause comes before the monthly limit, and both before
 * `unavailable` (RN-IA-CONVERSA-023).
 */
export type Availability =
  | { readonly state: 'available' }
  | { readonly state: 'unavailable' }
  /** `resetsOn` and `until`: calendar days (`YYYY-MM-DD`). */
  | { readonly state: 'limit_reached'; readonly resetsOn: string }
  | { readonly state: 'paused'; readonly until?: string };

/** While paused or over the limit no request goes through, so the screen offers no suggestion. */
export const acceptsSuggestions = (availability: Availability): boolean =>
  availability.state === 'available' || availability.state === 'unavailable';
