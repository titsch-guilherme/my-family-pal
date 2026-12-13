import { EmptyState, ThemeProvider } from '@mfp/ui';
import { featureModuleRouteObjects } from '@mfp/web-navigation/react';
import { BrowserRouter, Navigate, useRoutes, type RouteObject } from 'react-router';
import { ADMIN_HOME_PATH, ADMIN_MODULES, type AdminModuleRegistration } from './admin-modules.ts';
import { AdminLayout } from './AdminLayout.tsx';
import { AuthCallbackPage, CALLBACK_PATH, RequireSession, SIGN_IN_PATH, SignInPage } from './auth-pages.tsx';

/** App routes: login/callback + protected layout with the routes composed from each module. */
export function createAdminRoutes(modules: readonly AdminModuleRegistration[] = ADMIN_MODULES): RouteObject[] {
  return [
    { path: CALLBACK_PATH, element: <AuthCallbackPage /> },
    { path: SIGN_IN_PATH, element: <SignInPage /> },
    {
      element: (
        <RequireSession>
          <AdminLayout modules={modules} />
        </RequireSession>
      ),
      children: [
        { index: true, element: <Navigate to={ADMIN_HOME_PATH} replace /> },
        ...modules.flatMap((m) => featureModuleRouteObjects(m.module)),
        { path: '*', element: <EmptyState title="Página não encontrada" body="Confira o endereço ou escolha uma opção do menu." /> },
      ],
    },
  ];
}

export function AdminRoutes(props: { readonly modules?: readonly AdminModuleRegistration[] }) {
  return useRoutes(createAdminRoutes(props.modules));
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AdminRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}
