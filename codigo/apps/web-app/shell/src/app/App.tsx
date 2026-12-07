import { EmptyState, ThemeProvider } from '@mfp/ui';
import { MODULE_IDS, MODULE_MOUNTS, PUBLIC_MOUNTS, routes, toRouteTemplate } from '@mfp/web-navigation';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { AuthCallbackPage, RequireSession, SignInPage } from '../auth/auth-pages.tsx';
import { AppLayout } from '../layout/AppLayout.tsx';
import { RemoteRegistryProvider } from '../remotes/remote-context.tsx';
import type { RemoteRegistry } from '../remotes/remote-registry.ts';
import { RemoteRoutes } from '../remotes/RemoteRoutes.tsx';

const MOUNTS = MODULE_IDS.flatMap((moduleId) => MODULE_MOUNTS[moduleId].map((mount) => ({ moduleId, mount })));

/** Rotas do shell: as próprias (login/callback) + uma rota `<montagem>/*` por módulo. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="auth/callback" element={<AuthCallbackPage />} />
      <Route path="auth/sign-in" element={<SignInPage />} />
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to={routes.home.root()} replace />} />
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
        <Route path="*" element={<EmptyState title="Página não encontrada" body="Confira o endereço ou volte ao início." />} />
      </Route>
    </Routes>
  );
}

/** Page view com rota normalizada (sem token/ids — ADR-0014). */
function PageViewTracker() {
  const telemetry = useTelemetry();
  const { pathname } = useLocation();
  useEffect(() => telemetry.pageView(toRouteTemplate(pathname)), [telemetry, pathname]);
  return null;
}

export function App(props: { readonly registry: RemoteRegistry; readonly basePath: string }) {
  return (
    <ThemeProvider>
      <RemoteRegistryProvider registry={props.registry}>
        <BrowserRouter basename={props.basePath.replace(/\/$/, '')}>
          <PageViewTracker />
          <AppRoutes />
        </BrowserRouter>
      </RemoteRegistryProvider>
    </ThemeProvider>
  );
}
