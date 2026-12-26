import type { ReactNode } from 'react';
import './catalog.css';
import { t } from './texts.ts';

export function BatchesHeader({ children }: { readonly children?: ReactNode }) {
  return (
    <header className="admin-head">
      <div>
        <p className="mfp-top-bar__overline">{t.opsBatch.overline}</p>
        <h1 className="mfp-text-h1">{t.ops.batches}</h1>
      </div>
      {children}
    </header>
  );
}
