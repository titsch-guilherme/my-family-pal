import { DestinationSectionNav } from '@mfp/web-navigation/react';
import { EmptyState } from '@mfp/ui';
import { t } from './texts.ts';

/** Esqueleto da seção Medidas de Saúde (tela Progresso e medidas do módulo 03, a implementar). */
export function MeasurementsPage() {
  return (
    <section aria-labelledby="measurements-title" className="mfp-screen__body">
      <h1 id="measurements-title" className="mfp-text-h1">
        {t.nav.measurements}
      </h1>
      <DestinationSectionNav />
      <EmptyState title={t.goals.measurementsEmpty} tone="saude" />
    </section>
  );
}
