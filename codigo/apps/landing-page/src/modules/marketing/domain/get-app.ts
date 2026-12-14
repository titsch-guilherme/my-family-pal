// Where "get the app" leads, by device (RN-LND-INICIO-004, RN-LND-INICIO-005) in launch mode.

import type { Localized } from './locale.ts';

export type Platform = 'android' | 'ios' | 'other';
export type StoreId = 'google-play' | 'app-store';

/** Store listing addresses, from the environment config. Without the real listing id the badge is not shown (PQ-178). */
export interface StoreListings {
  readonly 'google-play'?: string;
  readonly 'app-store'?: string;
}

/**
 * Device from the user agent; anything unknown behaves as a computer (RF-LND-INICIO-003 "Dispositivo não identificado").
 * Safari on iPadOS 13+ sends a Mac user agent without "Mobile" by default: a "Macintosh" with a touch screen
 * (`navigator.maxTouchPoints > 1`) is an iPad (cr01 LND-011, LND-P-07).
 */
export function detectPlatform(userAgent: string | undefined, maxTouchPoints = 0): Platform {
  if (!userAgent) return 'other';
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  if (/macintosh/i.test(userAgent) && (/mobile/i.test(userAgent) || maxTouchPoints > 1)) return 'ios';
  return 'other';
}

export interface GetAppPlan {
  /** Badges in display order; the first one is the highlighted one on a phone. */
  readonly stores: readonly { readonly id: StoreId; readonly href: string }[];
  /** "Use in your browser" is primary on computers and secondary on phones with a store badge. */
  readonly webIsPrimary: boolean;
}

export function planGetApp(platform: Platform, listings: StoreListings): GetAppPlan {
  const available = (['google-play', 'app-store'] as const)
    .filter((id) => typeof listings[id] === 'string' && listings[id] !== '')
    .map((id) => ({ id, href: listings[id] as string }));
  const highlight: StoreId | null = platform === 'android' ? 'google-play' : platform === 'ios' ? 'app-store' : null;
  const own = highlight ? available.filter((store) => store.id === highlight) : [];
  if (own.length > 0) return { stores: own, webIsPrimary: false };
  return { stores: available, webIsPrimary: true };
}

export interface GetAppTexts {
  readonly web: string;
  readonly note: string;
  readonly store: Readonly<Record<StoreId, { readonly small: string; readonly ariaLabel: string }>>;
}

/** Official store badge wording per language (RF-LND-IDIOMA-006). */
export const GET_APP: Localized<GetAppTexts> = {
  'en-US': {
    web: 'Use in your browser',
    note: 'Sign in with your Google account. Kids don’t need an account.',
    store: {
      'google-play': { small: 'Get it on', ariaLabel: 'Get My Family Pal on Google Play' },
      'app-store': { small: 'Download on the', ariaLabel: 'Download My Family Pal on the App Store' },
    },
  },
  'pt-BR': {
    web: 'Usar no navegador',
    note: 'Entre com sua conta Google. Crianças não precisam de conta.',
    store: {
      'google-play': { small: 'Disponível no', ariaLabel: 'Baixar o My Family Pal no Google Play' },
      'app-store': { small: 'Baixar na', ariaLabel: 'Baixar o My Family Pal na App Store' },
    },
  },
};
