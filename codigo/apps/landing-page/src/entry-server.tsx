import { noopTelemetry } from '@mfp/web-telemetry';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './app/App.tsx';
import { PAGES, type PageDefinition } from './app/pages.tsx';
import { Providers } from './app/Providers.tsx';
import type { LandingRuntime } from './app/runtime.ts';

// Na renderização estática nenhum efeito roda: a porta HTTP nunca é chamada (a prévia do convite carrega no cliente).
const staticRuntime: LandingRuntime = {
  telemetry: noopTelemetry,
  http: {
    request() {
      return Promise.reject(new Error('sem rede na pré-renderização'));
    },
  },
};

export type { PageDefinition };
export { PAGES };

/** HTML do corpo (`#root`) de uma página, na localização estática dela. */
export function renderPage(page: PageDefinition): string {
  return renderToString(
    <Providers runtime={staticRuntime}>
      <StaticRouter location={page.staticLocation}>
        <App />
      </StaticRouter>
    </Providers>,
  );
}
