// The restriction warning before logging (RN-ALI-DIARIO-012, DEC-2544): what conflicts with the member's allergens and
// diet, and one dialog for everything about to be logged. Prototypes AdicionarAlimento (`aviso`, `avisoVarios`) and
// Diario (`avisoPlanejado`).

import { Button, Dialog } from '@mfp/ui';
import { isCancelledError, useQueryClient, type FetchQueryOptions } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import type { DietaryRestrictions } from '../../../../domain/diary.ts';
import type { FoodsContext } from '../../../../domain/food.ts';
import { restrictionOf } from '../food-view.tsx';
import { allergenName, joinNames, lower, restrictionName } from '../format.ts';
import { t } from '../texts.ts';
import { errorCode, foodsKeys } from '../use-foods.ts';
import { warningText } from './diary-format.ts';
import { diaryKeys } from './use-diary.ts';

interface Marks {
  readonly allergens?: readonly string[];
  readonly notForDiets?: readonly string[];
  /** The catalog no longer has the dish nor all of its ingredients, and reading again changes nothing (ALI-P-70). */
  readonly gone?: boolean;
}

export interface Conflict {
  readonly name: string;
  readonly allergens: readonly string[];
  /** One line per allergen, one for the diet and one when the item could not be checked. */
  readonly reasons: readonly string[];
  readonly gone: boolean;
}

/** What of the item conflicts with the member's restrictions; without a conflict, `reasons` is empty. */
export function conflictOf(name: string, item: Marks, own: DietaryRestrictions | undefined, memberName: string): Conflict {
  const allergens = (item.allergens ?? []).filter((a) => own?.excludedAllergens.includes(a));
  const reasons = allergens.map((a) => {
    const restriction = restrictionOf(a, own?.restrictions ?? []);
    const allergen = lower(allergenName(a));
    return t.nutrition.restrictionWarning(allergen, restriction ? lower(restrictionName(restriction)) : allergen, memberName);
  });
  if (own?.diet && item.notForDiets?.includes(own.diet)) reasons.push(warningText(`diet:${own.diet}`, memberName));
  if (item.gone) reasons.push(t.diary.restrictionsUncheckedTitle(memberName));
  return { name, allergens, reasons, gone: item.gone === true };
}

export interface ItemToLog {
  readonly kind: 'food' | 'recipe';
  readonly id: string;
  readonly name: string;
  /**
   * Only for an item logged from the menu's own copy, which outlives the recipe (RN-ALI-RECEITA-006): its ingredients
   * say what it contains when the recipe is gone. Without them too, the person is told and may log it.
   */
  readonly menuCopy?: { readonly foodIds: readonly string[] };
}

type Check =
  | { readonly step: 'idle' | 'reading' | 'unread' }
  | { readonly step: 'warned'; readonly conflicts: readonly Conflict[]; readonly total: number; readonly log: () => void };

const IDLE: Check = { step: 'idle' };
const notFound = (error: unknown) => /-not-found$/.test(errorCode(error) ?? '');

/**
 * Reads the member's restrictions and, when there are any, the items; then logs, or asks first when something conflicts. A read that failed
 * is not "no restriction" (RN-ALI-RESTRICAO-006): nothing is logged and the screen says so. `cancel` drops a request
 * whose items changed while the reads were on their way.
 */
export function useRestrictionCheck(context: FoodsContext | null | undefined, memberId: string, memberName: string) {
  const gateway = useFoodsGateway();
  const client = useQueryClient();
  const familyId = context?.familyId ?? '';
  const [check, setCheck] = useState<Check>(IDLE);
  const request = useRef(0);

  const cancel = useCallback(() => {
    request.current += 1;
    onLeave.current = undefined;
    setCheck(IDLE);
  }, []);
  /** The screen closed while the reads were on their way: who asked goes on without it (RN-ALI-DIARIO-024). */
  const onLeave = useRef<(() => void) | undefined>(undefined);
  /** The person went to another screen: what was asked no longer answers here. */
  const leave = useCallback(() => {
    const goOn = onLeave.current;
    cancel();
    goOn?.();
  }, [cancel]);
  useEffect(() => leave, [leave]);

  /** What conflicts among the items; it fails when something cannot be read. */
  const conflictsOf = async (items: readonly ItemToLog[]): Promise<readonly Conflict[]> => {
    // Offline, a query waits for the connection by default, and "Registrar" would never answer.
    const read = { networkMode: 'always' } as const;
    // A read shared with a screen is dropped when that screen closes: what was asked still needs it.
    const fetch = <T,>(options: FetchQueryOptions<T>): Promise<T> =>
      client.fetchQuery(options).catch((error: unknown) => {
        if (isCancelledError(error)) return client.fetchQuery(options);
        throw error;
      });
    const food = (id: string) => fetch({ ...read, queryKey: foodsKeys.food(familyId, id), queryFn: ({ signal }) => gateway.getFood(familyId, id, { signal }) });
    const recipe = (id: string) => fetch({ ...read, queryKey: foodsKeys.recipe(familyId, id), queryFn: ({ signal }) => gateway.getRecipe(familyId, id, { signal }) });
    const marksOf = async (item: ItemToLog): Promise<Marks> => {
      try {
        return await (item.kind === 'food' ? food(item.id) : recipe(item.id));
      } catch (error) {
        if (!notFound(error)) throw error;
        // The service refuses an item deleted meanwhile, and that is what the person reads.
        if (!item.menuCopy) return {};
        const read = await Promise.all(
          item.menuCopy.foodIds.map((id) =>
            food(id).catch((missing: unknown) => {
              if (notFound(missing)) return null;
              throw missing;
            }),
          ),
        );
        const parts = read.filter((p) => p !== null);
        return { gone: parts.length === 0 || parts.length < read.length, allergens: [...new Set(parts.flatMap((p) => p.allergens ?? []))], notForDiets: [...new Set(parts.flatMap((p) => p.notForDiets ?? []))] };
      }
    };
    const own = await fetch({ ...read, queryKey: diaryKeys.restrictions(familyId, memberId), queryFn: ({ signal }) => gateway.getDietaryRestrictions(familyId, memberId, { signal }) });
    // Nothing can conflict: the member logs even what the catalog no longer has, from the menu's copy.
    const free = own.excludedAllergens.length === 0 && !own.diet;
    const marks = free ? [] : await Promise.all(items.map(marksOf));
    return items.map((item, i) => conflictOf(item.name, marks[i] ?? {}, own, memberName)).filter((c) => c.reasons.length > 0);
  };

  const ask = async (items: readonly ItemToLog[], log: () => void, left?: () => void) => {
    const mine = ++request.current;
    setCheck({ step: 'reading' });
    onLeave.current = left;
    let conflicts: readonly Conflict[];
    try {
      conflicts = await conflictsOf(items);
    } catch {
      if (mine !== request.current) return;
      onLeave.current = undefined;
      return setCheck({ step: 'unread' });
    }
    if (mine !== request.current) return;
    onLeave.current = undefined;
    if (conflicts.length > 0) return setCheck({ step: 'warned', conflicts, total: items.length, log });
    setCheck(IDLE);
    log();
  };

  const dialog =
    check.step === 'warned' ? (
      <RestrictionDialog
        conflicts={check.conflicts}
        total={check.total}
        onCancel={cancel}
        onLog={() => {
          cancel();
          check.log();
        }}
      />
    ) : null;
  return { ask, cancel, leave, conflictsOf, dialog, reading: check.step === 'reading', unread: check.step === 'unread' } as const;
}

const column = (gap: number): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap });
const listStyle: CSSProperties = { ...column(12), maxHeight: '40vh', overflowY: 'auto', font: '400 14px/1.4 var(--mfp-font-sans)' };
const nameStyle: CSSProperties = { font: '700 15px/1.35 var(--mfp-font-sans)', color: 'var(--mfp-text-primary)' };

/** One item to log keeps the warning of "Quanto?": the reasons as the title. Several get a list of the ones in conflict. */
export function RestrictionDialog(props: {
  readonly conflicts: readonly Conflict[];
  readonly total: number;
  /** For a meal of the menu, what is asked and what the button says. */
  readonly use?: { readonly confirm: string; readonly action: string };
  readonly onCancel: () => void;
  readonly onLog: () => void;
}) {
  const { conflicts, total, use, onCancel, onLog } = props;
  const only = total === 1 ? conflicts[0] : undefined;
  return (
    <Dialog
      open
      alert
      title={only ? only.reasons.join('. ') : conflicts.length === 1 ? t.addFood.restrictionListTitleOne : t.addFood.restrictionListTitle(String(conflicts.length))}
      body={
        only ? (
          use ? (
            use.confirm
          ) : only.allergens.length > 0 ? (
            t.addFood.restrictionConfirm(only.name, lower(joinNames(only.allergens.map(allergenName))))
          ) : only.gone ? (
            t.diary.dishGoneConfirm(only.name)
          ) : (
            t.addFood.restrictionConfirmDiet
          )
        ) : (
          // Spans: the dialog's body, which also describes it, is a paragraph.
          <span style={column(16)}>
            {/* A stop of the Tab key, for the arrows to scroll it. */}
            <span role="list" tabIndex={0} style={listStyle}>
              {conflicts.map((c, i) => (
                <span key={i} role="listitem" style={column(2)}>
                  <strong style={nameStyle}>{c.name}</strong>
                  {c.reasons.map((reason) => (
                    <span key={reason}>{reason}</span>
                  ))}
                </span>
              ))}
            </span>
            <span>{use?.confirm ?? t.addFood.restrictionListConfirm(String(total))}</span>
          </span>
        )
      }
      onClose={onCancel}
      actions={
        <>
          <Button variant="text" data-autofocus onClick={onCancel}>
            {t.common.cancel}
          </Button>
          <Button onClick={onLog}>{use?.action ?? t.nutrition.log}</Button>
        </>
      }
    />
  );
}
