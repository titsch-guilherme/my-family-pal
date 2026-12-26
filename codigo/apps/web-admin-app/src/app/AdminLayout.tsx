import { Avatar, Badge, Banner, Button, SnackbarProvider } from '@mfp/ui';
import { useConfig } from '@mfp/web-config/react';
import { NavLink, Outlet } from 'react-router';
import { roleNames } from '../modules/operator-access/index.ts';
import { ADMIN_MODULES, adminNavEntries, type AdminModuleRegistration } from './admin-modules.ts';
import { ACCOUNT_PATH } from './AccountPage.tsx';
import './admin-layout.css';
import { useOperator, useSignOut } from './OperatorGate.tsx';
import { t } from './texts.ts';

/** Desktop shell of the backoffice (RNF-ADMIN-COMPAT-001): navigation with the areas of the operator's roles + content. */
export function AdminLayout(props: { readonly modules?: readonly AdminModuleRegistration[] }) {
  const { environment } = useConfig();
  const operator = useOperator();
  const signOut = useSignOut();

  return (
    <div className="mfp-app admin-shell">
      <nav className="mfp-nav-rail mfp-nav-rail--expanded" aria-label={t.ops.navLabel}>
        <div className="mfp-nav-rail__header">
          <span className="admin-shell__brand">
            <span>My Family Pal</span>
            {environment === 'prod' ? <Badge>{t.ops.brand}</Badge> : <Badge tone="warning">{t.ops.environment(environment)}</Badge>}
          </span>
        </div>
        {adminNavEntries(props.modules ?? ADMIN_MODULES, operator).map((entry) => (
          <NavLink key={entry.id} to={entry.to} className="mfp-nav-rail__item">
            <span className="mfp-nav-rail__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={entry.icon} />
              </svg>
            </span>
            <span>{t.ops[entry.label]}</span>
          </NavLink>
        ))}
        <div className="mfp-nav-rail__footer admin-shell__operator">
          <NavLink to={ACCOUNT_PATH} className="admin-shell__account" aria-label={t.opsAccount.open(operator.name)}>
            <Avatar name={operator.name} size="sm" />
            <span className="admin-shell__operator-text">
              <b>{operator.name}</b>
              <br />
              {roleNames(operator.roles)}
            </span>
          </NavLink>
          <Button variant="text" size="sm" onClick={() => void signOut()}>
            {t.ops.signOut}
          </Button>
        </div>
      </nav>
      <main className="admin-shell__main" id="conteudo">
        <Banner tone="warning" className="admin-shell__narrow" title={t.ops.narrowTitle}>
          {t.ops.narrowBody}
        </Banner>
        <SnackbarProvider>
          <Outlet context={operator} />
        </SnackbarProvider>
      </main>
    </div>
  );
}
