import '@mfp/ui/styles.css';
import { startWebApp } from '@mfp/web-runtime/react';
import { App } from './app/App.tsx';

// config.json is served at the root of the admin host (ADR-0003/0004), without cache.
void startWebApp({
  app: 'web-admin-app',
  configUrl: '/config.json',
  render: () => <App />,
});
