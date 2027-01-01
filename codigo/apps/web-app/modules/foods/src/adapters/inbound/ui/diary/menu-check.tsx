// The warning before foods go into a meal of the menu (RF-ALI-CARDAPIO-021 C07, RN-ALI-RESTRICAO-006): one question for
// all of them, with the item, the reason and whose restriction it is. It never blocks.

import { Button, Dialog } from '@mfp/ui';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import type { Meal } from '../../../../domain/diary.ts';
import type { FoodsContext } from '../../../../domain/food.ts';
import { joinNames, lower } from '../format.ts';
import { t } from '../texts.ts';
import { foodsKeys } from '../use-foods.ts';
import { mealName } from './diary-format.ts';
import { conflictOf, RestrictionDialog, type Conflict } from './restriction-check.tsx';
import { diaryKeys } from './use-diary.ts';

export interface ItemToUse {
  readonly kind: 'food' | 'recipe';
  readonly id: string;
  readonly name: string;
}

type Check =
  | { readonly step: 'idle' | 'reading' | 'failed' }
  | { readonly step: 'asking'; readonly conflicts: readonly Conflict[]; readonly unread: string | null; readonly total: number; readonly use: () => void };

const IDLE: Check = { step: 'idle' };
const fits = (meals: readonly Meal[] | undefined, meal: Meal) => !meals?.length || meals.includes(meal) || (meal === 'late_snack' && meals.includes('afternoon_snack'));

/** The restrictions of each member, null while they are not read. */
export function useMembersRestrictions(context: FoodsContext | null | undefined) {
  const gateway = useFoodsGateway();
  const members = context?.members ?? [];
  const reads = useQueries({
    queries: members.map(({ memberId }) => ({
      queryKey: diaryKeys.restrictions(context?.familyId ?? '', memberId),
      queryFn: ({ signal }: { signal: AbortSignal }) => gateway.getDietaryRestrictions(context!.familyId, memberId, { signal }),
    })),
  });
  return members.map((m, i) => ({ name: m.displayName, own: reads[i]?.data }));
}

export function useMenuCheck(context: FoodsContext | null | undefined, meal: Meal) {
  const gateway = useFoodsGateway();
  const client = useQueryClient();
  const [check, setCheck] = useState<Check>(IDLE);
  const request = useRef(0);
  const cancel = useCallback(() => {
    request.current += 1;
    setCheck(IDLE);
  }, []);
  useEffect(() => () => void (request.current += 1), []);

  const ask = async (items: readonly ItemToUse[], use: () => void) => {
    if (!context) return;
    const { familyId, members = [], membersStale } = context;
    const mine = ++request.current;
    setCheck({ step: 'reading' });
    const read = { networkMode: 'always' } as const;
    const restrictions = (memberId: string) =>
      client.fetchQuery({ ...read, queryKey: diaryKeys.restrictions(familyId, memberId), queryFn: ({ signal }) => gateway.getDietaryRestrictions(familyId, memberId, { signal }) }).catch(() => null);
    let next: Check;
    try {
      const [table, details] = await Promise.all([
        Promise.all(members.map(async (m) => ({ name: m.displayName, own: await restrictions(m.memberId) }))),
        Promise.all(
          items.map((i) =>
            i.kind === 'food'
              ? client.fetchQuery({ ...read, queryKey: foodsKeys.food(familyId, i.id), queryFn: ({ signal }) => gateway.getFood(familyId, i.id, { signal }) })
              : client.fetchQuery({ ...read, queryKey: foodsKeys.recipe(familyId, i.id), queryFn: ({ signal }) => gateway.getRecipe(familyId, i.id, { signal }) }),
          ),
        ),
      ]);
      const conflicts = items.flatMap((item, i): Conflict[] => {
        const detail = details[i]!;
        const found = table.flatMap(({ name, own }) => (own ? [conflictOf(item.name, detail, own, name)] : []));
        // RN-ALI-CARDAPIO-009: a recipe of other meals is said too; a food of any meal serves (RN-ALI-CARDAPIO-027).
        const meals = item.kind === 'recipe' && 'meals' in detail ? (detail.meals as readonly Meal[]) : undefined;
        const otherMeal = fits(meals, meal) ? [] : [t.menu.incompatibleMeal(joinNames(meals!.map((m) => lower(mealName(m)))), lower(mealName(meal))).replace(/\.$/, '')];
        const reasons = [...otherMeal, ...found.flatMap((c) => c.reasons)];
        return reasons.length > 0 ? [{ name: item.name, allergens: [...new Set(found.flatMap((c) => c.allergens))], reasons, gone: false }] : [];
      });
      const missing = table.filter((m) => !m.own).map((m) => m.name);
      const unread = members.length === 0 || membersStale ? t.menu.restrictionsUnreadAll : missing.length === 0 ? null : missing.length === 1 ? t.menu.restrictionsUnread(missing[0]!) : t.menu.restrictionsUnreadMany(joinNames(missing));
      next = conflicts.length > 0 || unread ? { step: 'asking', conflicts, unread, total: items.length, use } : IDLE;
    } catch {
      next = { step: 'failed' };
    }
    if (mine !== request.current) return;
    setCheck(next);
    if (next === IDLE) use();
  };

  let dialog = null;
  if (check.step === 'asking') {
    const { conflicts, unread, total } = check;
    const where = lower(mealName(meal));
    const question = total === 1 ? t.addFood.useConfirm(where) : t.addFood.useListConfirm(String(total), where);
    const accept = () => {
      cancel();
      check.use();
    };
    dialog =
      conflicts.length > 0 ? (
        <RestrictionDialog conflicts={conflicts} total={total} use={{ confirm: unread ? `${unread} ${question}` : question, action: t.menu.useAnyway }} onCancel={cancel} onLog={accept} />
      ) : (
        <Dialog
          open
          alert
          title={unread!}
          body={question}
          onClose={cancel}
          actions={
            <>
              <Button variant="text" data-autofocus onClick={cancel}>
                {t.common.cancel}
              </Button>
              <Button onClick={accept}>{t.menu.useAnyway}</Button>
            </>
          }
        />
      );
  }
  return { ask, cancel, dialog, reading: check.step === 'reading', unread: check.step === 'failed' } as const;
}
