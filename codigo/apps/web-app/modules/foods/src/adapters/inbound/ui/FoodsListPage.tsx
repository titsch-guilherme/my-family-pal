// Alimentos (RF-ALI-ALIMENTO-001, -012, -015): the family's foods first, then the base catalog, with search and
// category chips. Prototype 05-design/telas/3-aprovado/alimentacao/Alimentos, states `lista` and `vazioFamilia`.

import { Button, Chip, ChipGroup, EmptyState, Fab, Field, FoodBadge, FoodItem, Screen, foodItemLinkStyle, iconButtonClass, type FoodItemMacro } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { DestinationSectionNav, ShoppingListLink } from '@mfp/web-navigation/react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { FoodSummary } from '../../../domain/food.ts';
import { FoodBar, Loading } from './FoodBar.tsx';
import { amount, categoryName, measureKindName, nutrientName, nutrientUnit, num } from './format.ts';
import { barcodeLink } from './BarcodePage.tsx';
import { BarcodeIcon, CartIcon, LeafIcon, SearchIcon } from './icons.tsx';
import { t } from './texts.ts';
import { useFoodFormsOver } from './food-draft.ts';
import { useQuickItems } from './diary/use-diary.ts';
import { searchText, useFoodSearch, useFoodsContext } from './use-foods.ts';
import { useFoodUnits } from './food-units.ts';

/** Category chips of the list, as in the approved prototype (DEC-071). */
export const CATEGORY_CHIPS = ['bread-and-bakery', 'fruits', 'dairy', 'poultry', 'beverages'] as const;

export function foodMacros(item: Pick<FoodSummary, 'perDefault' | 'nutrients'>): FoodItemMacro[] {
  const m = item.perDefault;
  const fiber = item.nutrients?.fiber;
  return [
    // Whole grams on the list line, as the prototype draws it ("G 0 g"); the detail keeps one decimal below 1 g.
    { kind: 'carbs', text: t.foods.carbsShort(num(m.carbsG, 0)) },
    { kind: 'protein', text: t.foods.proteinShort(num(m.proteinG, 0)) },
    { kind: 'fat', text: t.foods.fatShort(num(m.fatG, 0)) },
    ...(fiber ? [{ text: `${nutrientName('fiber')} ${num(fiber, 0)} ${nutrientUnit('fiber')}` }] : []),
  ];
}

export function foodMeta(item: FoodSummary): string {
  const unit = item.baseUnit ?? 'g';
  const total = amount(item.baseAmount ?? 100, unit);
  const kcal = num(item.perDefault.kcal, 0);
  if (!item.defaultMeasure) return `${total} · ${kcal} kcal`;
  const measure = t.foods.measureLine(num(item.defaultQuantity ?? 1, 2), item.defaultMeasure in KIND_NAMES ? KIND_NAMES[item.defaultMeasure]!() : item.defaultMeasure);
  return t.foods.itemMeta(measure, total, kcal);
}

const KIND_NAMES: Record<string, () => string> = Object.fromEntries(
  ['serving', 'unit', 'slice', 'piece', 'small', 'medium', 'large'].map((k) => [k, () => measureKindName(k).toLocaleLowerCase()]),
);

function FoodRow({ item, favorite = false }: { readonly item: FoodSummary; readonly favorite?: boolean }) {
  return (
    <FoodItem
      name={item.name}
      meta={foodMeta(item)}
      macrosLabel={t.nutrition.macros}
      macros={foodMacros(item)}
      badges={
        item.verified || favorite ? (
          <>
            {item.verified ? <FoodBadge kind="verified">{t.foods.verified}</FoodBadge> : null}
            {favorite ? <FoodBadge kind="favorite">{t.nutrition.favorite}</FoodBadge> : null}
          </>
        ) : null
      }
      link={(content) => (
        <Link to={routes.foods.food(item.foodId)} style={foodItemLinkStyle}>
          {content}
        </Link>
      )}
    />
  );
}

export function FoodsListPage() {
  useFoodFormsOver();
  useFoodUnits();
  const navigate = useNavigate();
  const context = useFoodsContext();
  const [text, setText] = useState('');
  const [category, setCategory] = useState('');
  const search = useFoodSearch(context.data, text, category);
  // The family's favorites (DEC-1563) carry the badge on the list too (DEC-740, DIV-304).
  const quick = useQuickItems(context.data?.familyId, context.data?.memberId ?? '');
  const favorites = new Set((quick.data?.favorites ?? []).filter((f) => f.itemKind === 'food').map((f) => f.itemId));
  const canEdit = context.data?.canEdit ?? false;
  const topBar = (
    <FoodBar
      title={t.nav.foods}
      actions={
        <ShoppingListLink label={t.shopping.title} className={iconButtonClass()}>
          <CartIcon />
        </ShoppingListLink>
      }
    />
  );

  // From the first load on, the search stays at hand: what is loading or failed shows in place of the list (DIV-326;
  // "Esqueleto por tela": the real search field, then the rows).
  if (context.isError || (!context.isPending && !context.data)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void context.refetch()}>{t.common.retry}</Button>} />
      </Screen>
    );
  }

  const items = search.data?.items ?? [];
  const searching = searchText(text) !== '';
  // Without a search, the family's foods come in name order (DEC-740, DIV-304); a search keeps the service's relevance.
  const family = items.filter((i) => i.source === 'family');
  if (!searching) family.sort((a, b) => a.name.localeCompare(b.name, document.documentElement.lang || undefined));
  const base = items.filter((i) => i.source === 'base');
  const emptyFamily = search.isSuccess && !searching && !category && family.length === 0;
  const create = () => void navigate(`${routes.foods.root()}/new`);

  const searchField = (
    <Field
      type="search"
      label={t.foods.searchPlaceholder}
      hideLabel
      placeholder={t.foods.searchPlaceholder}
      leading={<SearchIcon />}
      value={text}
      onChange={(e) => setText(e.target.value)}
    />
  );

  const searchFailed = (
    <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void search.refetch()}>{t.common.retry}</Button>} />
  );
  let body;
  if (search.isError) {
    body = searchFailed;
  } else if (search.isPending) {
    body = <Loading />;
  } else if (emptyFamily) {
    body = (
      <EmptyState
        tone="alimentacao"
        illustration={<LeafIcon />}
        title={t.foods.emptyFamilyTitle}
        body={t.foods.emptyFamilyBody}
        // Prototype Alimentos `vazioFamilia`: the barcode reader is the empty state's second action, not a chip.
        actions={
          <>
            {canEdit ? <Button onClick={create}>{t.foods.createFood}</Button> : null}
            <Button variant="outline" onClick={() => void navigate(barcodeLink())}>
              {t.addFood.scanTitle}
            </Button>
          </>
        }
      />
    );
  } else if (items.length === 0) {
    body = (
      <EmptyState
        tone="alimentacao"
        illustration={<SearchIcon />}
        title={searching ? t.addFood.nothingFound(text.trim()) : t.foods.empty}
        body={canEdit ? t.addFood.nothingFoundBody : undefined}
        actions={canEdit ? <Button onClick={create}>{t.foods.createFood}</Button> : undefined}
      />
    );
  } else {
    body = (
      <>
        {family.length > 0 ? (
          <>
            <p className="mfp-nutri-group">{t.foods.fromFamilyCount(String(family.length))}</p>
            <div className="mfp-nutri-stack">
              {family.map((item) => (
                <FoodRow key={item.foodId} item={item} favorite={favorites.has(item.foodId)} />
              ))}
            </div>
          </>
        ) : null}
        {base.length > 0 ? (
          <>
            <p className="mfp-nutri-group">{t.foods.baseCatalog}</p>
            <div className="mfp-nutri-stack">
              {base.map((item) => (
                <FoodRow key={item.foodId} item={item} favorite={favorites.has(item.foodId)} />
              ))}
            </div>
          </>
        ) : null}
        {search.hasNextPage ? (
          <Button variant="outline" busy={search.isFetchingNextPage} onClick={() => void search.fetchNextPage()}>
            {t.foods.loadMore}
          </Button>
        ) : null}
      </>
    );
  }

  return (
    <Screen
      centered
      gap={4}
      className="mfp-pane--floating"
      topBar={topBar}
      aria-labelledby={undefined}
      overlays={canEdit && !emptyFamily ? <Fab floating label={t.nutrition.add} onClick={create} /> : undefined}
    >
      <DestinationSectionNav className="mfp-nutri-sections" />
      {searchField}
      {emptyFamily ? null : (
        <div className="mfp-nutri-chips">
          <Chip mode="action" icon={<BarcodeIcon />} onClick={() => void navigate(barcodeLink())}>
            {t.addFood.scanTitle}
          </Chip>
        </div>
      )}
      {emptyFamily ? null : (
        <ChipGroup label={t.foods.category} single className="mfp-nutri-chips">
          <Chip mode="radio" selected={category === ''} onClick={() => setCategory('')}>
            {t.foods.all}
          </Chip>
          {CATEGORY_CHIPS.map((id) => (
            <Chip key={id} mode="radio" selected={category === id} onClick={() => setCategory(category === id ? '' : id)}>
              {categoryName(id)}
            </Chip>
          ))}
        </ChipGroup>
      )}
      {body}
    </Screen>
  );
}
