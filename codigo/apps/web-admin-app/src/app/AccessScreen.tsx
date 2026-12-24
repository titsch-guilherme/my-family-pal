import { Badge, BrandLogo, Card } from '@mfp/ui';
import { useConfig } from '@mfp/web-config/react';
import type { ReactNode } from 'react';
import './access.css';
import { t } from './texts.ts';

/** Frame of the access screens (prototype `backoffice/Entrar`): brand, environment and one card. */
export function AccessScreen(props: { readonly overline?: string; readonly title: string; readonly body?: string; readonly role?: 'alert'; readonly children?: ReactNode }) {
  const { environment } = useConfig();
  return (
    <main className="mfp-app admin-access">
      <div className="admin-access__column">
        <div className="admin-access__brand">
          <BrandLogo name={t.ops.brand} />
          {environment !== 'prod' ? <Badge tone="warning">{t.ops.envDev}</Badge> : null}
        </div>
        <Card variant="elevated" role={props.role} overline={props.overline}>
          <h1 className="mfp-text-h2">{props.title}</h1>
          {props.body ? <p className="mfp-text-body-sm mfp-text-secondary admin-access__lead">{props.body}</p> : null}
          {props.children}
        </Card>
      </div>
    </main>
  );
}
