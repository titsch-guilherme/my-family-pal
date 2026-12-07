import '@mfp/ui/styles.css';
import { DEFAULT_BASE_PATH } from '@mfp/web-navigation';
import { startWebApp } from '@mfp/web-runtime/react';
import { App } from './app/App.tsx';
import { createModuleFederationLoader } from './remotes/mf-loader.ts';
import { createRemoteRegistry } from './remotes/remote-registry.ts';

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
    return <App registry={registry} basePath={DEFAULT_BASE_PATH} />;
  },
});
