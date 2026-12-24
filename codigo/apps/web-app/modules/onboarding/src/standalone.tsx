// Runs the remote alone on the dev server (http://localhost:3110/app/), without the shell. `?onboarding=<state>` opens a
// state of the prototype.
import '@mfp/ui/styles.css';
import { ThemeProvider } from '@mfp/ui';
import { DEFAULT_BASE_PATH, DESTINATIONS } from '@mfp/web-navigation';
import { startWebApp } from '@mfp/web-runtime/react';
import { BrowserRouter } from 'react-router';
import { HomeOverlay } from './adapters/inbound/ui/HomeOverlay.tsx';

const launched = DESTINATIONS.map((d) => d.id);

void startWebApp({
  app: 'web-app',
  configUrl: `${DEFAULT_BASE_PATH}config.json`,
  render: () => (
    <ThemeProvider>
      <BrowserRouter basename={DEFAULT_BASE_PATH.replace(/\/$/, '')}>
        <HomeOverlay launched={launched} onClose={() => location.reload()} />
      </BrowserRouter>
    </ThemeProvider>
  ),
});
