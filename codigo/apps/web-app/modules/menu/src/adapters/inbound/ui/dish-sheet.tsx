// The sheet with everything the family can put in a meal, searchable: "Trocar a receita", "Escolher" and "Ver todas"
// (prototype Cardapio, states trocarReceita and montarTodas).

import { Field, ListItem, Sheet } from '@mfp/ui';
import { useState } from 'react';
import { servesMeal, type Dish, type Meal } from '../../../domain/menu.ts';
import { kcalText, mealName } from './format.ts';
import { SearchIcon, WarningIcon } from './icons.tsx';
import { Loading } from './MenuBar.tsx';
import { t } from './texts.ts';

const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();

/** The line of a dish with what to know before choosing it. */
export const DishNotice = ({ text }: { readonly text: string }) => (
  <span className="mfp-menu-notice">
    <WarningIcon />
    {text}
  </span>
);

/** Any recipe of the family or food marked for the menu, the meal's own first (DEC-104 item 5). */
export function DishSheet(props: {
  readonly open: boolean;
  readonly title: string;
  readonly meal: Meal;
  readonly dishes: ReadonlyArray<Dish>;
  readonly loading: boolean;
  /** Says on the list what the choice brings, instead of asking after it. */
  readonly noticeOf?: ((dish: Dish) => string | null) | undefined;
  readonly onClose: () => void;
  readonly onPick: (dish: Dish) => void;
}) {
  const [text, setText] = useState('');
  const { noticeOf } = props;
  const q = norm(text.trim());
  const items = props.dishes
    .filter((r) => q.length < 2 || norm(r.name).includes(q))
    .slice()
    .sort((a, b) => Number(servesMeal(b, props.meal)) - Number(servesMeal(a, props.meal)) || a.name.localeCompare(b.name));
  const line = (r: Dish) => {
    const kcal = t.nutrition.kcalPerServing(kcalText(r.perServing.kcal));
    if (!noticeOf) return [r.meals.map(mealName).join(', '), kcal].filter(Boolean).join(' · ');
    const notice = noticeOf(r);
    return (
      <>
        {kcal}
        {notice ? <DishNotice text={notice} /> : null}
      </>
    );
  };
  const search = (
    <Field
      type="search"
      label={t.menu.searchRecipes}
      {...(noticeOf ? {} : { hideLabel: true, placeholder: t.menu.searchRecipes, leading: <SearchIcon /> })}
      value={text}
      onChange={(e) => setText(e.target.value)}
    />
  );
  const list = (
    <>
      {props.loading ? <Loading shape="list" what={t.nav.recipes} /> : null}
      <ul className="mfp-list">
        {items.map((r) => (
          <li key={r.recipeId}>
            <ListItem as="button" title={r.name} meta={line(r)} onClick={() => props.onPick(r)} />
          </li>
        ))}
      </ul>
    </>
  );
  return (
    <Sheet open={props.open} title={props.title} onClose={props.onClose} closeLabel={t.common.close}>
      {noticeOf ? (
        <div className="mfp-nutri-sheet-body mfp-menu-plan__sheet">
          {search}
          {list}
        </div>
      ) : (
        <>
          {search}
          {list}
        </>
      )}
    </Sheet>
  );
}
