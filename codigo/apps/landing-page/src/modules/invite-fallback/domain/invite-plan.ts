// What the invite page offers on each device (RN-IDF-CONVITE-018, screen ConviteWeb): on a phone without the app,
// the store badge of that phone plus "Continue in the browser"; on a computer, "Continue in the browser" and an
// instruction to open the link on the phone. A store without a published listing is never shown (PQ-178).

import type { InviteToken } from './invite-token.ts';

export type InvitePlatform = 'android' | 'ios' | 'other';

/** Store listing addresses from the environment config. */
export interface InviteStoreListings {
  readonly googlePlay?: string | undefined;
  readonly appStore?: string | undefined;
}

export interface InvitePlan {
  readonly store: { readonly id: 'google-play' | 'app-store'; readonly href: string } | null;
  /** "Continue in the browser" is the primary action when there is no store badge. */
  readonly webIsPrimary: boolean;
  /** On a computer the page says to open the link on the phone to use the app. */
  readonly openOnPhoneHint: boolean;
}

/** Device from the user agent; unknown devices behave as a computer. */
export function detectInvitePlatform(userAgent: string | undefined): InvitePlatform {
  if (!userAgent) return 'other';
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && /mobile/i.test(userAgent))) return 'ios';
  return 'other';
}

/**
 * Google Play link with the Play Install Referrer (ADR-0023): the app reads the token on first launch. The token
 * goes only to Google Play, never to our analytics.
 */
export function googlePlayWithReferrer(listing: string, token: InviteToken): string {
  const url = new URL(listing);
  url.searchParams.set('referrer', `invite_token=${token}`);
  return url.toString();
}

export function planInvite(platform: InvitePlatform, listings: InviteStoreListings, token: InviteToken): InvitePlan {
  if (platform === 'android' && listings.googlePlay) {
    return { store: { id: 'google-play', href: googlePlayWithReferrer(listings.googlePlay, token) }, webIsPrimary: false, openOnPhoneHint: false };
  }
  if (platform === 'ios' && listings.appStore) {
    return { store: { id: 'app-store', href: listings.appStore }, webIsPrimary: false, openOnPhoneHint: false };
  }
  return { store: null, webIsPrimary: true, openOnPhoneHint: platform === 'other' };
}
