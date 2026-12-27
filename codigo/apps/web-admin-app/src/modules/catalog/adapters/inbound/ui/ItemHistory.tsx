import { Card } from '@mfp/ui';
import type { CatalogItem, FieldChange, HistoryEntry } from '../../../domain/base-catalog.ts';
import { fieldName, fieldValue } from './change-text.ts';
import { channelName, originName, shortWhen, t } from './texts.ts';

const listOf = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : []);
/** The measures that are only in `value`. */
const newMeasures = (value: unknown, other: unknown): string => {
  const others = listOf(other).map((measure) => JSON.stringify(measure));
  return listOf(value)
    .filter((measure) => !others.includes(JSON.stringify(measure)))
    .map((measure) => (measure as { readonly name?: string; readonly kind: string }).name ?? (measure as { readonly kind: string }).kind)
    .join(', ');
};
function Change({ field, before, after }: FieldChange) {
  if (field === 'verified') return after ? t.opsCatalog.changeVerified : t.opsCatalog.changeUnverified;
  if (field === 'status') return after === 'active' ? t.opsCatalog.changeReactivated : t.opsCatalog.changeDeactivated;
  if (field === 'state') return after === 'liquid' ? t.opsCatalog.valuesPer100ml : t.opsCatalog.valuesPer100g;
  if (field === 'measures') {
    const added = newMeasures(after, before);
    return added ? t.opsCatalog.changeServing(added) : <span className="mfp-data-table__diff-old">{t.opsCatalog.changeServing(newMeasures(before, after))}</span>;
  }
  return (
    <>
      {fieldName(field)} <span className="mfp-data-table__diff-old">{fieldValue(field, before)}</span> → <span className="mfp-data-table__diff-new">{fieldValue(field, after)}</span>
    </>
  );
}

const refOf = ({ at, channel, batchId }: HistoryEntry): string => {
  if (channel === 'system') return shortWhen(at);
  return batchId ? t.opsCatalog.batchRef(shortWhen(at), channelName(channel), batchId) : t.opsCatalog.channelRef(shortWhen(at), channelName(channel));
};

/** RF-BKO-CATBASE-008. */
export function ItemHistory({ item, history }: { readonly item: CatalogItem; readonly history: readonly HistoryEntry[] }) {
  return (
    <Card titleAs="h2" title={t.opsCatalog.history}>
      <div className="mfp-data-table__wrap admin-catalog__history">
        <table className="mfp-data-table mfp-data-table--compact">
          <thead>
            <tr>
              <th scope="col">{t.opsCatalog.version}</th>
              <th scope="col">{t.ops.change}</th>
              <th scope="col">{t.ops.by}</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry) => (
              <tr key={entry.version}>
                <td>{entry.version}</td>
                <td>
                  {entry.changes.length === 0 ? (
                    <div>{entry.channel === 'system' ? t.opsCatalog.changeImported(originName(item.origin)) : t.opsCatalog.changeCreated}</div>
                  ) : (
                    entry.changes.map((change) => (
                      <div key={change.field}>
                        <Change {...change} />
                      </div>
                    ))
                  )}
                  {entry.reason ? <span className="mfp-data-table__muted">{entry.reason}</span> : null}
                </td>
                <td>
                  {entry.channel === 'system' ? t.ops.system : entry.by}
                  <br />
                  <span className="mfp-data-table__muted">{refOf(entry)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
