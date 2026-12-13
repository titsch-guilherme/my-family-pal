import { Button } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { NavLink, Outlet } from 'react-router';
import { adminNavEntries, type AdminModuleRegistration } from './admin-modules.ts';

/** Desktop shell of the backoffice (RNF-ADMIN-COMPAT-001): navigation rail + content. */
export function AdminLayout(props: { readonly modules?: readonly AdminModuleRegistration[] }) {
  const entries = adminNavEntries(props.modules);
  const { session } = useSession();
  const provider = useSessionProvider();

  return (
    <div className="mfp-app mfp-shell">
      <nav className="mfp-nav-rail mfp-nav-rail--expanded" aria-label="Navegação do backoffice">
        {entries.map((entry) => (
          <NavLink key={entry.id} to={entry.to} className="mfp-nav-rail__item">
            <span>{entry.label}</span>
          </NavLink>
        ))}
        <div>
          {session?.user.name ? <p className="mfp-text-body mfp-text-secondary">{session.user.name}</p> : null}
          <Button variant="text" size="sm" onClick={() => void provider.signOut()}>
            Sair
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
