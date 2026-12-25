import { Badge, Button, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { Link } from 'react-router';
import { useCatalogDependencies } from '../../../di/catalog-dependencies.tsx';
import type { CatalogFilter } from '../../../domain/base-catalog.ts';
import './catalog.css';
import { ItemsTab } from './ItemsTab.tsx';
import { SuggestionsTab } from './SuggestionsTab.tsx';
import { failureText, numberText, t } from './texts.ts';
import { useCatalogSize, useExportItems, useSuggestions } from './use-base-catalog.ts';

type Tab = 'items' | 'suggestions';

export function CatalogPage() {
  const { canChange } = useCatalogDependencies();
  const [tab, setTab] = useState<Tab>('items');
  const [filter, setFilter] = useState<CatalogFilter>({ status: 'active' });
  const size = useCatalogSize();
  const queue = useSuggestions(undefined).data;
  const file = useExportItems();
  const notify = useSnackbar();

  const exportItems = () =>
    file.mutate(filter, {
      onSuccess: ({ items }) => notify({ text: t.opsCatalog.exportDone(numberText(items)) }),
      onError: (error) => notify({ text: failureText(error), tone: 'error', duration: 0 }),
    });
  const tabButton = (id: Tab, label: string, badge?: string) => (
    <button type="button" className="mfp-tabs__tab" role="tab" id={`catalog-${id}-tab`} aria-selected={tab === id} aria-controls={`catalog-${id}`} onClick={() => setTab(id)}>
      {label} {badge ? <Badge tone="info">{badge}</Badge> : null}
    </button>
  );
  const waiting = queue && queue.suggestions.length > 0 ? `${numberText(queue.suggestions.length)}${queue.nextCursor ? '+' : ''}` : undefined;

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="mfp-top-bar__overline">{t.opsCatalog.overline(size.data === undefined ? '…' : numberText(size.data))}</p>
          <h1 className="mfp-text-h1">{t.ops.catalog}</h1>
        </div>
        {tab === 'items' ? (
          <div className="admin-catalog__row">
            <Button variant="text" busy={file.isPending} onClick={exportItems}>
              {t.opsCatalog.exportResults}
            </Button>
            {canChange ? (
              <Link className="mfp-button mfp-button--outline" to="/batches/new">
                {t.opsCatalog.sendBatch}
              </Link>
            ) : null}
          </div>
        ) : null}
      </header>
      <div className="mfp-tabs" role="tablist">
        {tabButton('items', t.opsCatalog.items)}
        {canChange ? tabButton('suggestions', t.opsCatalog.suggestions, waiting) : null}
      </div>
      <div className="admin-catalog" id={`catalog-${tab}`} role="tabpanel" aria-labelledby={`catalog-${tab}-tab`}>
        {tab === 'items' ? <ItemsTab filter={filter} onFilter={setFilter} /> : <SuggestionsTab />}
      </div>
    </>
  );
}
