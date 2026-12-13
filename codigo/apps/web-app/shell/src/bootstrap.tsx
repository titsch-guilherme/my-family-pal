import '@mfp/ui/styles.css';
import './site/site.css';
import { createCookieConsentStore } from '@mfp/web-consent';
import { DEFAULT_BASE_PATH } from '@mfp/web-navigation';
import { startWebApp } from '@mfp/web-runtime/react';
import { App } from './app/App.tsx';
import { createModuleFederationLoader } from './remotes/mf-loader.ts';
import { createRemoteRegistry } from './remotes/remote-registry.ts';
import { applyInitialLanguage } from './site/initial-language.ts';

// The published shell's version and build, read by About the app in the family remote (RN-IDF-SOBRE-002).
(globalThis as { __mfpWebAppBuild?: typeof __MFP_WEB_APP_BUILD__ }).__mfpWebAppBuild = __MFP_WEB_APP_BUILD__;

// Before the first render: language coming from the landing (`?lang=`) and the same-origin cookie choice.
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
    // Loads the remotes in the background so the navigation knows the navItems; the current route
    // triggers loading its remote immediately (RemoteRoutes).
    setTimeout(() => void registry.preloadAll(), 0);
    return <App registry={registry} basePath={DEFAULT_BASE_PATH} locale={locale} consentStore={consentStore} />;
  },
});
