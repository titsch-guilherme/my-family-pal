import { Badge, Button, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { useCatalogDependencies } from '../../../di/catalog-dependencies.tsx';
import { MACROS, type CatalogItem, type ItemRevision, type ItemStatus } from '../../../domain/base-catalog.ts';
import { undoOf } from '../../../domain/correction.ts';
import { CorrectionFields } from './CorrectionFields.tsx';
import { ReasonDialog } from './ReasonDialog.tsx';
import { baseUnit, failureText, macroName, macroUnit, measureText, numberText, originName, t, whenText } from './texts.ts';
import { useReviseItem } from './use-base-catalog.ts';

function Facts({ item }: { readonly item: CatalogItem }) {
  const facts: readonly (readonly [string, string | null])[] = [
    [t.opsCatalog.brand, item.brand],
    [t.opsCatalog.barcode, item.barcode],
    ...MACROS.map((macro) => [macroName(macro), `${numberText(item.values[macro])} ${macroUnit(macro)}${macro === 'kcal' ? ` / 100 ${baseUnit(item.state)}` : ''}`] as const),
    [t.opsCatalog.serving, item.measures.map((measure) => measureText(measure, item.state)).join(', ') || null],
    [t.opsCatalog.lastChange, item.updatedAt ? whenText(item.updatedAt) : null],
  ];
  return (
    <dl className="admin-catalog__facts">
      {facts.map(([label, value]) =>
        value === null ? null : (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ),
      )}
    </dl>
  );
}

/** The item, its correction and its way out of the searches. */
export function ItemCard({ item }: { readonly item: CatalogItem }) {
  const { canChange } = useCatalogDependencies();
  const revise = useReviseItem();
  const undo = useReviseItem();
  const notify = useSnackbar();
  const [open, setOpen] = useState<'correction' | 'status' | null>(null);
  const active = item.status === 'active';

  const show = (what: typeof open) => {
    revise.reset();
    setOpen(what);
  };
  // Promises, not the callbacks of `mutate`: a deactivated item leaves the list, and an unmounted card gets no callback.
  const takeBack = (revision: ItemRevision) =>
    undo.mutateAsync(revision).then(
      ({ version }) => notify({ text: t.opsCatalog.savedDone(item.name, numberText(version)) }),
      (error: unknown) => notify({ text: failureText(error), tone: 'error', duration: 0 }),
    );
  const run = (revision: ItemRevision, done: (version: string) => string) =>
    revise.mutateAsync(revision).then(
      ({ version }) => {
        setOpen(null);
        const back = undoOf(item, revision, version, t.opsCatalog.undoReason(numberText(version)));
        notify({ text: done(numberText(version)), ...(back ? { action: { label: t.ops.undo, onAction: () => void takeBack(back) } } : {}) });
      },
      () => undefined, // The form or the dialog shows `revise.error`.
    );
  const changeStatus = (status: ItemStatus, reason: string) =>
    void run({ itemId: item.id, version: item.version, changes: { status }, labelChecked: false, reason }, () => (active ? t.opsCatalog.deactivatedDone : t.opsCatalog.reactivatedDone)(item.name));
  const error = revise.error ? failureText(revise.error) : null;

  return (
    <section className="mfp-card">
      <div className="admin-catalog__row admin-catalog__row--between">
        <h2 className="mfp-card__title">{item.name}</h2>
        {active ? item.verified ? <Badge tone="success">{t.opsCatalog.verified}</Badge> : null : <Badge tone="warning">{t.ops.statusDeactivated}</Badge>}
      </div>
      <p className="mfp-text-caption mfp-text-secondary">{t.opsCatalog.itemOverline(item.id, originName(item.origin), numberText(item.version))}</p>
      {open === 'correction' ? (
        // After someone else's change the form starts again from the version of now.
        <CorrectionFields
          key={item.version}
          item={item}
          busy={revise.isPending}
          error={error}
          onSave={(revision) => (revision ? void run(revision, (version) => t.opsCatalog.savedDone(revision.changes.name ?? item.name, version)) : show(null))}
          onCancel={() => show(null)}
        />
      ) : (
        <>
          <Facts item={item} />
          {canChange ? (
            <div className="mfp-card__actions">
              <Button variant="outline" onClick={() => show('correction')}>
                {t.opsCatalog.correct}
              </Button>
              <Button variant="text" onClick={() => show('status')}>
                {active ? t.ops.deactivate : t.opsCatalog.reactivate}
              </Button>
            </div>
          ) : null}
        </>
      )}
      {open === 'status' ? (
        <ReasonDialog
          title={(active ? t.opsCatalog.deactivateTitle : t.opsCatalog.reactivateTitle)(item.name)}
          body={active ? t.opsCatalog.deactivateBody : t.opsCatalog.reactivateBody}
          confirm={active ? t.ops.deactivate : t.opsCatalog.reactivate}
          danger={active}
          busy={revise.isPending}
          error={error}
          onConfirm={(reason) => changeStatus(active ? 'inactive' : 'active', reason)}
          onClose={() => show(null)}
        />
      ) : null}
    </section>
  );
}
