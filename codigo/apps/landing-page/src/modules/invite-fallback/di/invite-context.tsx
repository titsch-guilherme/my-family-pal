import type { SiteLocale } from '@mfp/web-navigation';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createGetInvitePreview, type GetInvitePreview } from '../application/get-invite-preview.ts';
import type { InvitePreviewGateway } from '../application/invite-preview-gateway.ts';
import type { InviteStoreListings } from '../domain/invite-plan.ts';

export interface InviteFallbackDeps {
  readonly getPreview: GetInvitePreview;
  readonly storeListings: InviteStoreListings;
  /** Language of the page, decided on the client (the invite address has no language version). */
  readonly resolveLocale: () => SiteLocale;
}

const InviteContext = createContext<InviteFallbackDeps | null>(null);

export interface InviteFallbackProviderProps {
  readonly gateway: InvitePreviewGateway;
  readonly storeListings?: InviteStoreListings;
  readonly resolveLocale?: () => SiteLocale;
  readonly children: ReactNode;
}

const defaultLocale = (): SiteLocale => 'en-US';

/** Composition root of the module: the port (HTTP in production, fake in tests), store listings and language. */
export function InviteFallbackProvider({ gateway, storeListings, resolveLocale = defaultLocale, children }: InviteFallbackProviderProps) {
  const value = useMemo<InviteFallbackDeps>(
    () => ({ getPreview: createGetInvitePreview(gateway), storeListings: storeListings ?? {}, resolveLocale }),
    [gateway, storeListings, resolveLocale],
  );
  return <InviteContext value={value}>{children}</InviteContext>;
}

export function useInviteFallback(): InviteFallbackDeps {
  const value = useContext(InviteContext);
  if (!value) throw new Error('InviteFallbackProvider ausente');
  return value;
}

/** The language of the invite page: the pre-rendered en-US first, then the visitor's. */
export function useInviteLocale(): SiteLocale {
  const { resolveLocale } = useInviteFallback();
  const [locale, setLocale] = useState<SiteLocale>('en-US');
  useEffect(() => setLocale(resolveLocale()), [resolveLocale]);
  return locale;
}
