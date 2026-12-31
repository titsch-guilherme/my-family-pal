// "Copiar de outro dia" (RF-ALI-DIARIO-010): the last days that have the same meal, with their items and total,
// plus "Escolher outra data". The copied items add to the ones already there (CMD-CopyDiaryMeal).

import { Banner, Field, ListItem, SelectField, Sheet, useSnackbar } from '@mfp/ui';
import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { MEALS, addDays, type Meal } from '../../../../domain/diary.ts';
import { commandErrorText } from '../error-text.ts';
import { lower } from '../format.ts';
import { t } from '../texts.ts';
import { useFoodAction } from '../use-foods.ts';
import { kcal, mealName, shortDay } from './diary-format.ts';
import { diaryKeys } from './use-diary.ts';

const LOOKBACK_DAYS = 7;
const MAX_SOURCES = 3;

export function CopyMealSheet(props: { readonly familyId: string; readonly memberId: string; readonly toDate: string; readonly toMeal: Meal; readonly today: string; readonly onClose: () => void }) {
  const { familyId, memberId, toDate, toMeal, today, onClose } = props;
  const gateway = useFoodsGateway();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const [other, setOther] = useState(false);
  const [otherDate, setOtherDate] = useState(addDays(toDate, -1));
  const [otherMeal, setOtherMeal] = useState<Meal>(toMeal);
  const days = Array.from({ length: LOOKBACK_DAYS }, (_, i) => addDays(toDate, -(i + 1)));
  const diaries = useQueries({
    queries: days.map((date) => ({ queryKey: diaryKeys.day(familyId, memberId, date), queryFn: ({ signal }: { signal: AbortSignal }) => gateway.getFoodDiary(familyId, memberId, date, { signal }) })),
  });
  const sources = diaries
    .map((q, i) => ({ date: days[i]!, entries: (q.data?.entries ?? []).filter((e) => e.meal === toMeal) }))
    .filter((s) => s.entries.length > 0)
    .slice(0, MAX_SOURCES);

  const copy = async (fromDate: string, fromMeal: Meal) => {
    const result = await action.run(() => gateway.copyDiaryMeal(familyId, { memberId, fromDate, fromMeal, toDate, toMeal }));
    if (!result) return;
    onClose();
    // "Desfazer" takes the copied items out again (prototype Diario `copiado`, like the undo of RF-ALI-DIARIO-008).
    const ids = result.entryIds;
    snackbar({
      text: ids.length === 1 ? t.diary.copiedCountOne(lower(mealName(toMeal))) : t.diary.copiedCount(String(ids.length), lower(mealName(toMeal))),
      action: { label: t.nutrition.undo, onAction: () => void action.run(() => Promise.all(ids.map((id) => gateway.deleteDiaryEntry(familyId, id)))) },
    });
  };
  const title = toDate === today ? t.diary.copyToTitle(lower(mealName(toMeal))) : `${t.diary.copyMealFromOtherDay} · ${mealName(toMeal)}`;

  return (
    <Sheet open title={title} onClose={onClose} closeLabel={t.common.close} dismissible={!action.busy} actions={other ? <button type="button" className="mfp-button mfp-button--primary mfp-button--block" aria-busy={action.busy || undefined} onClick={() => void copy(otherDate, otherMeal)}>{t.diary.copyTo}</button> : undefined}>
      <div style={{ padding: '0 16px 8px' }}>
        <p className="mfp-nutri-note">{t.diary.copyHint}</p>
      </div>
      {action.error ? (
        <div style={{ padding: '0 16px 8px' }}>
          <Banner tone="danger" role="alert">
            {commandErrorText(action.error)}
          </Banner>
        </div>
      ) : null}
      {other ? (
        <div className="mfp-nutri-fields" style={{ padding: '0 16px 8px' }}>
          <Field label={t.diary.date} type="date" value={otherDate} max={today} onChange={(e) => setOtherDate(e.target.value)} />
          <SelectField label={t.nutrition.meal} value={otherMeal} onChange={(e) => setOtherMeal(e.target.value as Meal)} options={MEALS.map((m) => ({ value: m, label: mealName(m) }))} />
        </div>
      ) : (
        <ul className="mfp-list">
          {sources.map((s) => (
            <li key={s.date}>
              <ListItem
                as="button"
                title={`${shortDay(s.date, today)} · ${mealName(toMeal)}`}
                meta={`${s.entries.map((e, i) => (i === 0 ? e.name : lower(e.name))).join(', ')} · ${kcal(s.entries.reduce((a, e) => a + e.values.kcal, 0))} kcal`}
                onClick={() => void copy(s.date, toMeal)}
              />
            </li>
          ))}
          <li>
            <ListItem as="button" title={t.diary.pickAnotherDate} onClick={() => setOther(true)} />
          </li>
        </ul>
      )}
    </Sheet>
  );
}
