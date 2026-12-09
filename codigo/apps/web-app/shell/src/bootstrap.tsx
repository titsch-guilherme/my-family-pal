import '@mfp/ui/styles.css';
import './site/site.css';
import { createCookieConsentStore } from '@mfp/web-consent';
import { DEFAULT_BASE_PATH } from '@mfp/web-navigation';
import { startWebApp } from '@mfp/web-runtime/react';
import { App } from './app/App.tsx';
import { createModuleFederationLoader } from './remotes/mf-loader.ts';
import { createRemoteRegistry } from './remotes/remote-registry.ts';
import { applyInitialLanguage } from './site/initial-language.ts';

// Antes do primeiro render: idioma vindo da landing (`?lang=`) e a escolha de cookies da mesma origem.
const locale = applyInitialLanguage();
const consentStore = createCookieConsentStore(document, { secure: location.protocol === 'https:' });

void startWebApp({
  app: 'web-app',
  configUrl: `${DEFAULT_BASE_PATH}config.json`,
  render(runtime) {
    const registry = createRemoteRegistry({
      loader: createModuleFederationLoader(runtime.config.remotes),
      configured: Object.keys(runtime.config.remotes),
      telemetry: runtime.telemetry,
    });
    // Carrega os remotes em segundo plano para a navegação conhecer os navItems; a rota atual
    // dispara a carga do seu remote imediatamente (RemoteRoutes).
    setTimeout(() => void registry.preloadAll(), 0);
    return <App registry={registry} basePath={DEFAULT_BASE_PATH} locale={locale} consentStore={consentStore} />;
  },
});
