import { EmptyState, SheetTextsProvider, SnackbarProvider, ThemeProvider } from '@mfp/ui';
import { MODULE_IDS, MODULE_MOUNTS, PUBLIC_MOUNTS, routes, toRouteTemplate } from '@mfp/web-navigation';
import { SessionContextProvider, useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { BlockedAccountPage } from '../auth/BlockedAccountPage.tsx';
import { forgettingOnSignOut } from '../auth/device-data.ts';
import { AuthCallbackPage, RequireSession, SignInPage } from '../auth/auth-pages.tsx';
import { PasswordFlowProvider } from '../auth/password-flow.tsx';
import { ConfirmEmailPage, CreateAccountPage, ForgotPasswordPage, NewPasswordPage, PasswordRoute } from '../auth/password-pages.tsx';
import { AppLayout } from '../layout/AppLayout.tsx';
import { RemoteRegistryProvider } from '../remotes/remote-context.tsx';
import type { RemoteRegistry } from '../remotes/remote-registry.ts';
import { RemoteRoutes } from '../remotes/RemoteRoutes.tsx';
import { OnboardingHost } from '../onboarding/OnboardingHost.tsx';
import { CustomizeNavigationPage } from '../navigation/CustomizeNavigationPage.tsx';
import { MemberPreferencesSync } from '../navigation/preferences-sync.tsx';
import { useAccountLanguage } from '../navigation/account-language.ts';
import { ConsentNotice } from '../site/ConsentNotice.tsx';
import type { ConsentStore } from '@mfp/web-consent';
import type { SiteLocale } from '@mfp/web-navigation';
import { t } from '../texts.ts';

const MOUNTS = MODULE_IDS.flatMap((moduleId) => MODULE_MOUNTS[moduleId].map((mount) => ({ moduleId, mount })));

/** Shell routes: its own (login/callback) + one `<mount>/*` route per module. */
export function AppRoutes() {
  return (
    // The shell's own screens need a host that outlives them: "Ordem da navegação salva" shows on the screen the person goes back to.
    <SnackbarProvider>
      <PasswordFlowProvider>
        <Routes>
          <Route path="auth/callback" element={<AuthCallbackPage />} />
          <Route path="auth/sign-in" element={<SignInPage />} />
          <Route path="auth/create-account" element={<PasswordRoute><CreateAccountPage /></PasswordRoute>} />
          <Route path="auth/confirm-email" element={<PasswordRoute><ConfirmEmailPage /></PasswordRoute>} />
          <Route path="auth/forgot-password" element={<PasswordRoute><ForgotPasswordPage /></PasswordRoute>} />
          <Route path="auth/new-password" element={<PasswordRoute><NewPasswordPage /></PasswordRoute>} />
          <Route element={<AppLayout />}>
            {/* RF-IDF-AUTH-005: the entry goes through `/account/start`, which routes by the person's context. */}
            <Route index element={<Navigate to={routes.account.start()} replace />} />
            {/* RF-APP-NAV-010: Customize navigation, a shell screen (lives in Family, next to the profile preferences). */}
            <Route
              path="settings/navigation"
              element={
                <RequireSession>
                  <CustomizeNavigationPage />
                </RequireSession>
              }
            />
            {MOUNTS.map(({ moduleId, mount }) => {
              const remote = <RemoteRoutes moduleId={moduleId} mount={mount} />;
              return (
                <Route
                  key={mount}
                  path={`${mount}/*`}
                  element={PUBLIC_MOUNTS.includes(mount) ? remote : <RequireSession>{remote}</RequireSession>}
                />
              );
            })}
            <Route path="*" element={<EmptyState title={t.shell.notFoundTitle} body={t.shell.notFoundBody} />} />
          </Route>
        </Routes>
      </PasswordFlowProvider>
    </SnackbarProvider>
  );
}

/** Page view with a normalized route (no token/ids; ADR-0014). */
function PageViewTracker() {
  const telemetry = useTelemetry();
  const { pathname } = useLocation();
  useEffect(() => telemetry.pageView(toRouteTemplate(pathname)), [telemetry, pathname]);
  return null;
}

export function App(props: {
  readonly registry: RemoteRegistry;
  readonly basePath: string;
  readonly locale: SiteLocale;
  readonly consentStore: ConsentStore;
}) {
  // The account's language (RF-IDF-MEMBRO-011): a change renders the routes again, so every text follows it at once.
  const language = useAccountLanguage(props.locale);
  const blocked = useSession().status === 'blocked';
  const provider = useSessionProvider();
  const queryClient = useQueryClient();
  const session = useMemo(() => forgettingOnSignOut(provider, queryClient), [provider, queryClient]);
  const [consentDecided, setConsentDecided] = useState(() => props.consentStore.read() !== null);
  return (
    <SessionContextProvider provider={session}>
      <ThemeProvider>
        <SheetTextsProvider value={t.sheet}>
          <RemoteRegistryProvider registry={props.registry}>
            <BrowserRouter basename={props.basePath.replace(/\/$/, '')}>
              <PageViewTracker />
              <MemberPreferencesSync />
              {/* RF-IDF-AUTH-012: a blocked account takes the place of the whole app, whatever the address. */}
              {blocked ? <BlockedAccountPage key={language} /> : <AppRoutes key={language} />}
              <OnboardingHost canOpen={consentDecided} />
              <ConsentNotice store={props.consentStore} locale={language} onDecided={() => setConsentDecided(true)} />
            </BrowserRouter>
          </RemoteRegistryProvider>
        </SheetTextsProvider>
      </ThemeProvider>
    </SessionContextProvider>
  );
}
