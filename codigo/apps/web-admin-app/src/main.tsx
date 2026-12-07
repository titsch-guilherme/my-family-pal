import '@mfp/ui/styles.css';
import { startWebApp } from '@mfp/web-runtime/react';
import { App } from './app/App.tsx';

// O config.json é servido na raiz do host administrativo (ADR-0003/0004), sem cache.
void startWebApp({
  app: 'web-admin-app',
  configUrl: '/config.json',
  render: () => <App />,
});
