import { Badge, EmptyState } from '@mfp/ui';
import { Link } from 'react-router';
import { useCatalogDependencies } from '../../../di/catalog-dependencies.tsx';
import type { CatalogBatch } from '../../../domain/catalog-batch.ts';
import { BatchesHeader } from './BatchesHeader.tsx';
import { operationName, situationOf } from './batch-text.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { Pager, usePages } from './Pager.tsx';
import { channelName, dateText, dayText, numberText, t } from './texts.ts';
import { useBatches } from './use-batches.ts';

function BatchRow({ batch }: { readonly batch: CatalogBatch }) {
  const { tone, text } = situationOf(batch);
  return (
    <tr>
      <td>
        <Link className="mfp-button mfp-button--text mfp-button--sm admin-catalog__item" to={batch.id}>
          {batch.id}
        </Link>
        {batch.fileName ? (
          <>
            <br />
            <span className="mfp-data-table__muted">{batch.fileName}</span>
          </>
        ) : null}
      </td>
      <td>{operationName(batch)}</td>
      <td className="mfp-data-table__num">{batch.counts.lines > 0 ? numberText(batch.counts.lines) : '—'}</td>
      <td>
        {batch.by} · {dayText(batch.at)}
      </td>
      <td>{channelName(batch.channel)}</td>
      <td>
        <Badge tone={tone}>{text}</Badge>
      </td>
      <td>{batch.undoUntil ? dateText(batch.undoUntil) : '—'}</td>
    </tr>
  );
}

/** RF-BKO-CATBASE-008: the batches of the last 30 days, of every channel. */
export function BatchesPage() {
  const { canChange } = useCatalogDependencies();
  const pages = usePages();
  const found = useBatches(pages.cursor);
  const { data } = found;
  return (
    <>
      <BatchesHeader>
        {canChange ? (
          <Link className="mfp-button mfp-button--primary" to="new">
            {t.opsCatalog.sendBatch}
          </Link>
        ) : null}
      </BatchesHeader>
      {data && data.batches.length > 0 ? (
        <>
          <div className="mfp-data-table__wrap" aria-busy={found.isPlaceholderData}>
            <table className="mfp-data-table">
              <caption>{t.opsBatch.caption}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.opsBatch.batch}</th>
                  <th scope="col">{t.opsBatch.operation}</th>
                  <th scope="col" className="mfp-data-table__num">
                    {t.opsBatch.rows}
                  </th>
                  <th scope="col">{t.opsBatch.sentBy}</th>
                  <th scope="col">{t.ops.channel}</th>
                  <th scope="col">{t.ops.status}</th>
                  <th scope="col">{t.opsBatch.undoUntil}</th>
                </tr>
              </thead>
              <tbody>
                {data.batches.map((batch) => (
                  <BatchRow key={batch.id} batch={batch} />
                ))}
              </tbody>
            </table>
          </div>
          {pages.number > 1 || data.nextCursor ? <Pager pages={pages} next={data.nextCursor} loading={found.isPlaceholderData} /> : null}
        </>
      ) : data ? (
        <EmptyState title={t.opsBatch.noBatches} />
      ) : found.isError ? (
        <LoadFailed query={found} />
      ) : null}
    </>
  );
}
