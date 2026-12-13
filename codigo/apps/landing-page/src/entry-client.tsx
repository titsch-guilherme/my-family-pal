import '@mfp/ui/styles.css';
import './styles.css';
import { StrictMode } from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './app/App.tsx';
import { Providers } from './app/Providers.tsx';
import { createLandingRuntime } from './app/runtime.ts';

const root = document.getElementById('root');
if (!root) throw new Error('#root ausente');

const tree = (
  <StrictMode>
    <Providers runtime={createLandingRuntime()}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Providers>
  </StrictMode>
);

// Minimal hydration of the prerendered HTML; in dev (no prerender) renders from scratch.
if (root.hasChildNodes()) hydrateRoot(root, tree);
else createRoot(root).render(tree);
