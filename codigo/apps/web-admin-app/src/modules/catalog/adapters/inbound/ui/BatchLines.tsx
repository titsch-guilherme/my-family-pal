import { Badge, EmptyState, useSnackbar } from '@mfp/ui';
import { LINES_PAGE, linesIn, type BatchLine, type BatchPage, type LineFilter } from '../../../domain/catalog-batch.ts';
import { filterName, isWarning, resultOf } from './batch-text.ts';
import { lineField, lineValue } from './change-text.ts';
import { Pager, type Pages } from './Pager.tsx';
import { failureText, numberText, t } from './texts.ts';
import { useBatchReport } from './use-batches.ts';

const FILTERS: readonly LineFilter[] = ['all', 'invalid', 'changed'];

/** One row for each change or problem of the line. */
const rowsOf = ({ changes, problems }: BatchLine) => {
  const errors = problems.filter((problem) => !isWarning(problem));
  if (errors.length > 0) return errors.map((problem) => ({ problem, field: problem.field, change: changes.find(({ field }) => field === problem.field) }));
  return changes.length > 0 ? changes.map((change) => ({ problem: undefined, field: change.field, change })) : [{ problem: undefined, field: null, change: undefined }];
};

function LineRows({ line }: { readonly line: BatchLine }) {
  const warned = line.problems.some(isWarning);
  return rowsOf(line).map(({ problem, field, change }, i) => {
    const { tone, text } = resultOf(line.result, problem);
    return (
      <tr key={i}>
        <td className="mfp-data-table__num">{numberText(line.line)}</td>
        <td>{line.name ?? line.itemId ?? line.barcode ?? '—'}</td>
        <td>{field ? lineField(field) : '—'}</td>
        <td className={change ? 'mfp-data-table__diff-old' : undefined}>{change ? lineValue(change, change.before) : '—'}</td>
        <td className={change ? 'mfp-data-table__diff-new' : undefined}>{change ? lineValue(change, change.after) : '—'}</td>
        <td>
          <Badge tone={tone}>{text}</Badge>
          {warned && i === 0 ? (
            <>
              <br />
              <span className="mfp-data-table__muted">{t.opsBatch.warnSameName}</span>
            </>
          ) : null}
        </td>
      </tr>
    );
  });
}

export interface BatchLinesProps {
  readonly batchId: string;
  readonly page: BatchPage;
  readonly pages: Pages;
  readonly filter: LineFilter;
  readonly loading: boolean;
  readonly onFilter: (filter: LineFilter) => void;
}

export function BatchLines({ batchId, page: { batch, lines, nextCursor }, pages, filter, loading, onFilter }: BatchLinesProps) {
  const report = useBatchReport();
  const notify = useSnackbar();
  return (
    <>
      <div className="admin-catalog__row" role="group" aria-label={t.opsBatch.filterRows}>
        {FILTERS.map((one) => (
          <button key={one} type="button" className="mfp-chip" aria-pressed={filter === one} onClick={() => onFilter(one)}>
            {filterName(one, batch.counts.withError)}
          </button>
        ))}
      </div>
      {lines.length > 0 ? (
        <>
          <div className="mfp-data-table__wrap" aria-busy={loading}>
            <table className="mfp-data-table mfp-data-table--compact">
              <thead>
                <tr>
                  <th scope="col" className="mfp-data-table__num">
                    {t.opsBatch.row}
                  </th>
                  <th scope="col">{t.ops.item}</th>
                  <th scope="col">{t.opsBatch.field}</th>
                  <th scope="col">{t.ops.before}</th>
                  <th scope="col">{t.ops.after}</th>
                  <th scope="col">{t.ops.result}</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => (
                  <LineRows key={line.line} line={line} />
                ))}
              </tbody>
            </table>
          </div>
          <Pager pages={pages} next={nextCursor} loading={loading}>
            <span>
              {t.ops.page(numberText(pages.number), numberText(Math.max(pages.number, Math.ceil(linesIn(batch, filter) / LINES_PAGE))))} · {t.ops.perPage(numberText(LINES_PAGE))}
            </span>
          </Pager>
        </>
      ) : (
        <EmptyState title={t.opsBatch.noRows} />
      )}
      <div className="mfp-data-table__footer">
        <span>{t.opsBatch.previewNote}</span>
        {batch.report ? (
          <button
            type="button"
            className="admin-batch__link"
            aria-busy={report.isPending}
            onClick={() => report.isPending || report.mutate(batchId, { onError: (error) => notify({ text: failureText(error), tone: 'error', duration: 0 }) })}
          >
            {t.opsBatch.downloadReport}
          </button>
        ) : null}
      </div>
    </>
  );
}
