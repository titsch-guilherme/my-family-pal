import { Badge, BrandLogo, Card } from '@mfp/ui';
import { useConfig } from '@mfp/web-config/react';
import type { ReactNode } from 'react';
import './access.css';
import { t } from './texts.ts';

export const PasskeyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="8" cy="15" r="4" />
    <path d="M10.8 12.2 20 3M17 6l3 3" />
  </svg>
);

/** Frame of the access screens (prototype `backoffice/Entrar`): brand, environment and one card. */
export function AccessScreen(props: { readonly overline?: string; readonly title: string; readonly body: string; readonly role?: 'alert'; readonly children?: ReactNode }) {
  const { environment } = useConfig();
  return (
    <main className="mfp-app admin-access">
      <div className="admin-access__column">
        <div className="admin-access__brand">
          <BrandLogo name={t.ops.brand} />
          {environment !== 'prod' ? <Badge tone="warning">{t.ops.envDev}</Badge> : null}
        </div>
        <Card variant="elevated" overline={props.overline} role={props.role}>
          <h1 className="mfp-text-h2">{props.title}</h1>
          <p className="mfp-text-body-sm mfp-text-secondary admin-access__lead">{props.body}</p>
          {props.children}
        </Card>
      </div>
    </main>
  );
}
