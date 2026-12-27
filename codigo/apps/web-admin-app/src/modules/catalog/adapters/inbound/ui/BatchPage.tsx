import { Badge, Banner, Button, Card, ProgressBar, StatGroup, useSnackbar } from '@mfp/ui';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useCatalogDependencies } from '../../../di/catalog-dependencies.tsx';
import { canUndo, hasLines, isMoving, type BatchState, type CatalogBatch, type LineFilter } from '../../../domain/catalog-batch.ts';
import { BatchesHeader } from './BatchesHeader.tsx';
import { BatchLines } from './BatchLines.tsx';
import { failureTitle, operationName, situationOf, sourceLine } from './batch-text.ts';
import { LoadFailed } from './LoadFailed.tsx';
import type { NewBatchState } from './NewBatchPage.tsx';
import { usePages } from './Pager.tsx';
import { dateText, failureText, numberText, t } from './texts.ts';
import { UndoBatch } from './UndoBatch.tsx';
import { useApplyBatch, useBatch, useRefreshItems, useUndoBatch } from './use-batches.ts';

const BackToList = () => (
  <Link className="mfp-button mfp-button--text" to=".." relative="path">
    {t.opsBatch.back}
  </Link>
);

/** A slice of the application takes seconds, and the queue tries it again for some minutes when it fails. */
const STALLED_MS = 3 * 60_000;

/** The contract does not say that a batch stopped: only its progress tells. */
function useStalled({ state, progress: { done } }: CatalogBatch, resumedAt: number): boolean {
  const [stalled, setStalled] = useState(false);
  useEffect(() => {
    setStalled(false);
    if (state !== 'applying') return;
    const waiting = setTimeout(() => setStalled(true), STALLED_MS);
    return () => clearTimeout(waiting);
  }, [state, done, resumedAt]);
  return stalled;
}

function Working({ batch, canChange }: { readonly batch: CatalogBatch; readonly canChange: boolean }) {
  const { id, state, progress } = batch;
  const { done, total } = progress;
  const notify = useSnackbar();
  const resume = useApplyBatch();
  const stalled = useStalled(batch, resume.isSuccess ? resume.submittedAt : 0);
  const onResume = () =>
    resume.isPending ||
    resume.mutate({ batchId: id, reason: batch.reason ?? operationName(batch) }, { onError: (error) => notify({ text: failureText(error), tone: 'error', duration: 0 }) });
  const validating = state === 'validating';
  const title = validating ? t.opsBatch.validating(id) : t.opsBatch.applying(id);
  // The file is still to be read: there is no total yet.
  const percent = total > 0 ? Math.floor((100 * done) / total) : undefined;
  const text = validating ? t.opsBatch.validatingProgress(numberText(done), numberText(total)) : t.opsBatch.applyingProgress(numberText(done), numberText(total));
  return (
    <Card className="admin-batch__narrow" titleAs="h2" title={title}>
      <div className="admin-batch__progress">
        <ProgressBar size="lg" label={title} {...(percent === undefined ? {} : { value: percent, valueText: text, caption: text, captionEnd: `${percent}%` })} />
      </div>
      {stalled ? (
        <Banner
          className="admin-batch__notice admin-batch__stalled"
          tone="warning"
          title={t.opsBatch.stalledTitle}
          actions={
            canChange ? (
              <Button variant="text" busy={resume.isPending} onClick={onResume}>
                {t.opsBatch.resume}
              </Button>
            ) : null
          }
        >
          {t.opsBatch.stalledBody}
        </Banner>
      ) : (
        <p className="mfp-text-body-sm mfp-text-secondary">{t.opsBatch.canClose}</p>
      )}
    </Card>
  );
}

function Refused({ batch, canChange }: { readonly batch: CatalogBatch; readonly canChange: boolean }) {
  return (
    <section className="admin-catalog__column admin-batch__narrow">
      <div>
        <h2 className="mfp-text-h2">{t.opsBatch.refusedTitle(batch.id)}</h2>
        <p className="mfp-text-body-sm mfp-text-secondary">{sourceLine(batch)}</p>
      </div>
      <Banner tone="danger" title={failureTitle(batch.failure ?? { code: 'internal', column: null })}>
        {t.opsBatch.refusedBody}
      </Banner>
      <div className="admin-catalog__row">
        <BackToList />
        {canChange ? (
          <Link className="mfp-button mfp-button--primary" to="../new" relative="path">
            {t.opsBatch.sendAnother}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

const statsOf = ({ state, counts }: CatalogBatch) => {
  const applied = state === 'applied';
  return [
    { label: t.opsBatch.rows, value: numberText(counts.lines) },
    { label: applied ? t.opsBatch.created : t.opsBatch.newItems, value: numberText(counts.created) },
    { label: applied ? t.opsBatch.updated : t.opsBatch.updates, value: numberText(counts.updated) },
    { label: t.opsBatch.unchanged, value: numberText(counts.unchanged) },
    { label: t.opsBatch.withError, value: numberText(counts.withError) },
  ];
};

/** Says that the batch ended to who was waiting for it. */
function useAppliedNotice(batch: CatalogBatch | undefined) {
  const notify = useSnackbar();
  const refreshItems = useRefreshItems();
  const before = useRef<BatchState>(undefined);
  useEffect(() => {
    if (!batch) return;
    // A small batch may end before the page ever sees it being applied.
    if (before.current !== undefined && before.current !== 'applied' && batch.state === 'applied') {
      void refreshItems();
      // An inverse batch has no undo, and its page already says that it was applied.
      if (batch.undoUntil) notify({ text: t.opsBatch.appliedDone(batch.id, numberText(batch.counts.applied), dateText(batch.undoUntil)) });
    }
    before.current = batch.state;
  });
}

function OpenBatch({ batchId }: { readonly batchId: string }) {
  const { canChange } = useCatalogDependencies();
  const navigate = useNavigate();
  const notify = useSnackbar();
  const [filter, setFilter] = useState<LineFilter>('all');
  const pages = usePages();
  const found = useBatch(batchId, filter, pages.cursor);
  const apply = useApplyBatch();
  const undoAgain = useUndoBatch();
  const batch = found.data?.batch;
  useAppliedNotice(batch);

  if (!found.data || !batch) return found.isError ? <LoadFailed query={found} /> : null;
  if (isMoving(batch)) return <Working batch={batch} canChange={canChange} />;
  if (!hasLines(batch)) return <Refused batch={batch} canChange={canChange} />;

  const reason = batch.reason ?? operationName(batch);
  const openBatch = (id: string) => navigate(`../${id}`, { relative: 'path' });
  const fail = { onError: (error: Error) => notify({ text: failureText(error), tone: 'error', duration: 0 }) };
  /** The file is not kept: the operator picks it again. An inverse batch has none, so the service makes it again. */
  const previewAgain = () => {
    if (batch.undoOf) undoAgain.mutate({ batchId: batch.undoOf, reason }, { onSuccess: openBatch, ...fail });
    else void navigate('../new', { relative: 'path', state: { reason } satisfies NewBatchState });
  };
  return (
    <section className="admin-catalog__column">
      <div className="admin-catalog__row admin-catalog__row--between">
        <div>
          <h2 className="mfp-text-h2">
            {batch.id} · {operationName(batch)}
          </h2>
          <p className="mfp-text-body-sm mfp-text-secondary">{sourceLine(batch)}</p>
        </div>
        <div className="admin-catalog__row">
          {batch.undoneBy ? <Badge>{situationOf(batch).text}</Badge> : null}
          {batch.state === 'preview-ready' ? <BackToList /> : null}
          {batch.state === 'preview-ready' && canChange && batch.counts.valid > 0 ? (
            <Button busy={apply.isPending} onClick={() => apply.isPending || apply.mutate({ batchId, reason }, fail)}>
              {t.opsBatch.apply(numberText(batch.counts.valid))}
            </Button>
          ) : null}
          {canChange && canUndo(batch, new Date()) ? <UndoBatch batchId={batchId} title={t.opsBatch.undoTitle(batch.id)} onStarted={openBatch} /> : null}
        </div>
      </div>
      {batch.state === 'preview-expired' ? (
        <Banner
          className="admin-batch__notice"
          tone="warning"
          title={t.opsBatch.expiredTitle}
          actions={
            canChange ? (
              <Button variant="text" busy={undoAgain.isPending} onClick={previewAgain}>
                {t.opsBatch.regenerate}
              </Button>
            ) : null
          }
        >
          {t.opsBatch.expiredBody}
        </Banner>
      ) : null}
      <StatGroup className="admin-batch__stats" stats={statsOf(batch)} />
      <BatchLines
        batchId={batchId}
        page={found.data}
        pages={pages}
        filter={filter}
        loading={found.isPlaceholderData}
        onFilter={(next) => {
          pages.restart();
          setFilter(next);
        }}
      />
    </section>
  );
}

/** RF-BKO-CATBASE-002, -003 and -007: the preview, the application and the result of a batch. */
export function BatchPage() {
  const { batchId = '' } = useParams();
  return (
    <>
      <BatchesHeader />
      <OpenBatch key={batchId} batchId={batchId} />
    </>
  );
}
