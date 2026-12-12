import { TelemetryProvider } from '@mfp/web-telemetry/react';
import { preferredLocale, type SiteLocale } from '@mfp/web-navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ConsentProvider } from '../modules/consent/index.ts';
import { InviteFallbackProvider, createHttpInvitePreviewGateway } from '../modules/invite-fallback/index.ts';
import { WaitlistProvider } from '../modules/waitlist/index.ts';
import { savedLanguage } from './language.ts';
import type { LandingRuntime } from './runtime.ts';
import { DEFAULT_SETTINGS, SettingsContext, type LandingSettings } from './settings.ts';

/** Composição das dependências: o runtime (HTTP anônimo, telemetria, consentimento) liga as portas dos módulos. */
export function Providers({ runtime, children }: { readonly runtime: LandingRuntime; readonly children: ReactNode }) {
  // Pre-rendered pages use the defaults; the environment config may switch the mode after hydration.
  const [settings, setSettings] = useState<LandingSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    let alive = true;
    void runtime.settings.then((value) => alive && setSettings(value));
    return () => {
      alive = false;
    };
  }, [runtime.settings]);

  const [inviteGateway] = useState(() => runtime.invitePreview ?? createHttpInvitePreviewGateway(runtime.http));
  const inviteStores = useMemo(
    () => ({ googlePlay: settings.storeListings['google-play'], appStore: settings.storeListings['app-store'] }),
    [settings.storeListings],
  );
  return (
    <SettingsContext.Provider value={settings}>
      <TelemetryProvider telemetry={runtime.telemetry}>
        <ConsentProvider store={runtime.consentStore} analytics={runtime.analytics}>
          <WaitlistProvider gateway={runtime.waitlist}>
            <InviteFallbackProvider gateway={inviteGateway} storeListings={inviteStores} resolveLocale={inviteLocale}>
              {children}
            </InviteFallbackProvider>
          </WaitlistProvider>
        </ConsentProvider>
      </TelemetryProvider>
    </SettingsContext.Provider>
  );
}

/** The invite address has no language version: a language chosen by hand wins, then the browser languages. */
function inviteLocale(): SiteLocale {
  return savedLanguage(document) ?? preferredLocale(navigator.languages ?? [navigator.language]);
}
