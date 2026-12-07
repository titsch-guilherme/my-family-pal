import { toRouteTemplate } from '@mfp/web-navigation';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { PAGES, type PageDefinition } from './pages.tsx';

/** Navegação cliente: atualiza o título (o HTML pré-renderizado já nasce com o título certo) e registra a página SEM token. */
function PageEffects({ page }: { readonly page: PageDefinition }) {
  const { pathname } = useLocation();
  const telemetry = useTelemetry();
  useEffect(() => {
    document.title = page.title;
    telemetry.pageView(toRouteTemplate(pathname));
  }, [page, pathname, telemetry]);
  return null;
}

function Layout({ page }: { readonly page: PageDefinition }) {
  return (
    <div className="mfp-screen lp-shell">
      <a className="lp-skip mfp-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="lp-header">
        <Link to="/" className="lp-brand mfp-text-title">
          My Family Pal
        </Link>
        <nav aria-label="Principal" className="mfp-cluster">
          <Link className="mfp-link" to="/recursos/">
            Recursos
          </Link>
          <a className="mfp-button mfp-button--primary mfp-button--sm" href="/app/">
            Entrar
          </a>
        </nav>
      </header>
      <main id="conteudo" className="lp-main">
        <PageEffects page={page} />
        {page.element}
      </main>
      <footer className="lp-footer">
        <nav aria-label="Informações legais" className="mfp-cluster">
          <Link className="mfp-link" to="/privacidade/">
            Privacidade
          </Link>
          <Link className="mfp-link" to="/termos/">
            Termos
          </Link>
        </nav>
        <p className="mfp-text-caption mfp-text-secondary">© My Family Pal</p>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <Routes>
      {PAGES.map((page) => (
        <Route key={page.route} path={page.route} element={<Layout page={page} />} />
      ))}
    </Routes>
  );
}
