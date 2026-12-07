// Roda o remote sozinho no dev server (http://localhost:3106/app/), sem o shell.
import '@mfp/ui/styles.css';
import { ThemeProvider } from '@mfp/ui';
import { DEFAULT_BASE_PATH } from '@mfp/web-navigation';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { startWebApp } from '@mfp/web-runtime/react';
import { BrowserRouter } from 'react-router';
import featureModule from './module.tsx';

void startWebApp({
  app: 'web-app',
  configUrl: `${DEFAULT_BASE_PATH}config.json`,
  render: () => (
    <ThemeProvider>
      <BrowserRouter basename={DEFAULT_BASE_PATH.replace(/\/$/, '')}>
        <main className="mfp-app mfp-screen">
          <div className="mfp-screen__body">
            <StandaloneModuleRoutes module={featureModule} />
          </div>
        </main>
      </BrowserRouter>
    </ThemeProvider>
  ),
});
