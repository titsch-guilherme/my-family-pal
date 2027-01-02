// What the app layer gives the marketing pages: language, mode, links and the slots owned by other modules
// (waitlist sign-up, cookie preferences). Marketing never imports another module (rule L1).

import { createContext, useContext, type MouseEvent, type ReactNode } from 'react';
import type { StoreListings } from '../../../domain/get-app.ts';
import type { LandingMode, Locale } from '../../../domain/locale.ts';
import type { PageId } from '../../../domain/site.ts';

export type CtaPlacement = 'hero' | 'final';

export interface BrandLogos {
  readonly light: string;
  readonly dark: string;
  /** Light-on-dark logo for the brand-colored footer. */
  readonly onBrand: string;
}

export interface SiteContextValue {
  readonly locale: Locale;
  readonly mode: LandingMode;
  readonly pageId: PageId;
  /** Year in the pre-rendered footer; `SiteLayout` moves it to the current one in the browser. */
  readonly buildYear: number;
  /** Same page in each language, with the current anchor kept by `onLanguageSelect`. */
  readonly alternates: Readonly<Record<Locale, string>>;
  /** en-US path → path in the current language (`/features/` → `/pt-br/features/`). */
  readonly localize: (path: string) => string;
  /** Web-app entry with the page language (`/app/?lang=pt-BR`, RN-LND-IDIOMA-007). */
  readonly webAppHref: string;
  readonly logos: BrandLogos;
  readonly storeListings: StoreListings;
  readonly onLanguageSelect: (target: Locale, event: MouseEvent<HTMLAnchorElement>) => void;
  readonly onCookiePreferences: () => void;
  /** Sign-up form of the waitlist module (waitlist mode only). */
  readonly renderWaitlist: (placement: CtaPlacement) => ReactNode;
  /** Measurement of the calls to action; a no-op without consent (RF-LND-COOKIES-003). */
  readonly track: (name: string, params?: Readonly<Record<string, string>>) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export const SiteProvider = ({ value, children }: { readonly value: SiteContextValue; readonly children: ReactNode }) => (
  <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
);

export function useSite(): SiteContextValue {
  const value = useContext(SiteContext);
  if (!value) throw new Error('SiteProvider missing');
  return value;
}
