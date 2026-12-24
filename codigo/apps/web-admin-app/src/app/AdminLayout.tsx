import { Button } from '@mfp/ui';
import { NavLink, Outlet } from 'react-router';
import type { OperatorRole } from '../modules/operator-access/index.ts';
import { adminNavEntries, type AdminModuleRegistration } from './admin-modules.ts';
import { useOperator, useSignOut } from './OperatorGate.tsx';
import { t } from './texts.ts';

const ROLE_NAME = {
  'platform-admin': 'roleAdmin',
  support: 'roleSupport',
  'catalog-curator': 'roleCurator',
  'read-only': 'roleRead',
} as const satisfies Record<OperatorRole, keyof typeof t.ops>;

/** Desktop shell of the backoffice (RNF-ADMIN-COMPAT-001): navigation rail + content. */
export function AdminLayout(props: { readonly modules?: readonly AdminModuleRegistration[] }) {
  const operator = useOperator();
  const entries = adminNavEntries(props.modules);
  const signOut = useSignOut();

  return (
    <div className="mfp-app mfp-shell">
      <nav className="mfp-nav-rail mfp-nav-rail--expanded" aria-label={t.ops.navLabel}>
        {entries.map((entry) => (
          <NavLink key={entry.id} to={entry.to} className="mfp-nav-rail__item">
            <span>{entry.label}</span>
          </NavLink>
        ))}
        <div>
          <p className="mfp-text-body mfp-text-secondary">{operator.name}</p>
          <p className="mfp-text-caption mfp-text-secondary">{operator.roles.map((role) => t.ops[ROLE_NAME[role]]).join(', ')}</p>
          <Button variant="text" size="sm" onClick={() => void signOut()}>
            {t.ops.signOut}
          </Button>
        </div>
      </nav>
      <main className="mfp-screen" id="conteudo">
        <div className="mfp-screen__body">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
