import { EmptyState, ThemeProvider } from '@mfp/ui';
import { featureModuleRouteObjects } from '@mfp/web-navigation/react';
import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, useRoutes, type RouteObject } from 'react-router';
import { AssistantFamilyCard, MemberMcpAccessCard } from '../modules/assistant-monitoring/index.ts';
import { hasAnyRole, OperatorAccessProvider } from '../modules/operator-access/index.ts';
import { UsersFamiliesHostProvider, type OpenFamily, type OpenUser } from '../modules/users-families/index.ts';
import { ADMIN_MODULES, adminNavEntries, type AdminModuleRegistration } from './admin-modules.ts';
import { APPROVE_PATH, ApproveActionPage } from './ApproveActionPage.tsx';
import { ACCOUNT_PATH, AccountPage } from './AccountPage.tsx';
import { AdminLayout } from './AdminLayout.tsx';
import { OperatorGate, RequireRole, useOperator } from './OperatorGate.tsx';
import { AuthCallbackPage, CALLBACK_PATH, RequireSession, SIGN_IN_PATH, SignInPage } from './auth-pages.tsx';
import { t } from './texts.ts';

/** First area the roles of the operator open. */
function HomeRedirect(props: { readonly modules: readonly AdminModuleRegistration[] }) {
  const [first] = adminNavEntries(props.modules, useOperator());
  return first ? <Navigate to={first.to} replace /> : <EmptyState role="alert" title={t.ops.notAllowed} />;
}

// Its own component, so the texts follow the language at render time.
const NotFound = () => <EmptyState title={t.ops.notFoundTitle} body={t.ops.notFoundBody} />;

/** What the modules need from the app and from one another. */
function ModuleHosts(props: { readonly children?: ReactNode }) {
  const operator = useOperator();
  const canChange = hasAnyRole(operator, ['platform-admin']);
  const assistantCard = ({ familyId, name, reason, keepReason, members }: OpenFamily) => (
    <AssistantFamilyCard
      canChange={canChange}
      onLeaving={keepReason}
      family={{
        familyId,
        familyName: name,
        reason: { category: reason.kind, text: reason.text },
        members: members.map((m) => ({ memberId: m.memberId, displayName: m.name, userId: m.userId, kind: m.dependent ? 'dependent' : 'adult' })),
      }}
    />
  );
  const mcpAccessCard = ({ reason, keepReason, ...user }: OpenUser) => (
    <MemberMcpAccessCard canChange={canChange} by={operator.name} onLeaving={keepReason} user={{ ...user, reason: { category: reason.kind, text: reason.text } }} />
  );
  return (
    <UsersFamiliesHostProvider operatorId={operator.id} readOnly={!hasAnyRole(operator, ['platform-admin', 'support'])} assistantCard={assistantCard} mcpAccessCard={mcpAccessCard}>
      {props.children}
    </UsersFamiliesHostProvider>
  );
}

/** App routes: login/callback + protected layout with the routes composed from each module. */
export function createAdminRoutes(modules: readonly AdminModuleRegistration[] = ADMIN_MODULES): RouteObject[] {
  return [
    { path: CALLBACK_PATH, element: <AuthCallbackPage /> },
    { path: SIGN_IN_PATH, element: <SignInPage /> },
    {
      path: APPROVE_PATH,
      element: (
        <RequireSession>
          <OperatorGate>
            <ApproveActionPage />
          </OperatorGate>
        </RequireSession>
      ),
    },
    {
      element: (
        <RequireSession>
          <OperatorGate>
            <ModuleHosts>
              <AdminLayout modules={modules} />
            </ModuleHosts>
          </OperatorGate>
        </RequireSession>
      ),
      children: [
        { index: true, element: <HomeRedirect modules={modules} /> },
        ...modules.flatMap((m) =>
          featureModuleRouteObjects(m.module).map((route) => ({ ...route, element: <RequireRole roles={m.nav.roles}>{route.element}</RequireRole> })),
        ),
        { path: ACCOUNT_PATH, element: <AccountPage /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ];
}

export function AdminRoutes(props: { readonly modules?: readonly AdminModuleRegistration[] }) {
  return <OperatorAccessProvider>{useRoutes(createAdminRoutes(props.modules))}</OperatorAccessProvider>;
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
