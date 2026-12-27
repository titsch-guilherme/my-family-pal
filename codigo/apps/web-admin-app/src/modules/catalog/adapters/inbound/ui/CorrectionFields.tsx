import { Banner, Button, Checkbox, Field } from '@mfp/ui';
import { useState, type FormEvent } from 'react';
import { MACROS, type CatalogItem, type ItemRevision, type Macro } from '../../../domain/base-catalog.ts';
import { correctionOf, invalidFields, typedValue, type CorrectionField, type CorrectionForm } from '../../../domain/correction.ts';
import { fieldNumber, macroName, macroUnit, numberText, t } from './texts.ts';

export interface CorrectionFieldsProps {
  readonly item: CatalogItem;
  readonly busy: boolean;
  readonly error: string | null;
  /** `null` when the form changes nothing. */
  readonly onSave: (revision: ItemRevision | null) => void;
  readonly onCancel: () => void;
}

/** RF-BKO-CATBASE-005. */
export function CorrectionFields({ item, busy, error, onSave, onCancel }: CorrectionFieldsProps) {
  const [form, setForm] = useState<CorrectionForm>(() => {
    const { kcal, proteinG, carbsG, fatG } = item.values;
    return {
      name: item.name,
      brand: item.brand ?? '',
      values: { kcal: fieldNumber(kcal), proteinG: fieldNumber(proteinG), carbsG: fieldNumber(carbsG), fatG: fieldNumber(fatG) },
      labelChecked: false,
      reason: '',
    };
  });
  const [submitted, setSubmitted] = useState(false);
  const change = (over: Partial<CorrectionForm>) => setForm((before) => ({ ...before, ...over }));
  const invalid = invalidFields(form);
  const errorOf = (field: CorrectionField, text: string) => (submitted && invalid.includes(field) ? { error: text } : {});
  const helpOf = (macro: Macro) =>
    typedValue(form, macro) === item.values[macro] ? {} : { help: t.opsCatalog.fieldHelp(`${numberText(item.values[macro])} ${macroUnit(macro)}`) };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (invalid.length === 0 && !busy) onSave(correctionOf(item, form));
  };
  return (
    <form noValidate className="admin-catalog__column admin-catalog__form" onSubmit={submit}>
      <Field label={t.opsCatalog.name} maxLength={80} autoComplete="off" value={form.name} onChange={(e) => change({ name: e.target.value })} {...errorOf('name', t.opsCatalog.nameRequired)} />
      <Field label={t.opsCatalog.brand} maxLength={60} autoComplete="off" value={form.brand} onChange={(e) => change({ brand: e.target.value })} />
      <p className="mfp-text-body-sm mfp-text-secondary admin-catalog__per">{item.state === 'liquid' ? t.opsCatalog.valuesPer100ml : t.opsCatalog.valuesPer100g}</p>
      <div className="admin-catalog__values">
        {MACROS.map((macro) => (
          <Field
            key={macro}
            label={macroName(macro)}
            unit={macroUnit(macro)}
            inputMode="decimal"
            autoComplete="off"
            value={form.values[macro]}
            onChange={(e) => change({ values: { ...form.values, [macro]: e.target.value } })}
            {...helpOf(macro)}
            {...errorOf(macro, t.opsCatalog.invalidValue)}
          />
        ))}
      </div>
      <Checkbox label={t.opsCatalog.labelChecked} description={t.opsCatalog.labelCheckedHelp} checked={form.labelChecked} onChange={(e) => change({ labelChecked: e.target.checked })} />
      <Field label={t.ops.reason} maxLength={200} autoComplete="off" value={form.reason} onChange={(e) => change({ reason: e.target.value })} {...errorOf('reason', t.ops.reasonRequired)} />
      <Banner>{t.opsCatalog.correctNote}</Banner>
      {error ? (
        <Banner tone="danger" role="alert">
          {error}
        </Banner>
      ) : null}
      <div className="admin-catalog__row admin-catalog__row--end">
        <Button variant="text" disabled={busy} onClick={onCancel}>
          {t.ops.cancel}
        </Button>
        <Button type="submit" busy={busy}>
          {t.opsCatalog.saveVersion(numberText(item.version + 1))}
        </Button>
      </div>
    </form>
  );
}
