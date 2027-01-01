// "Digitar o código" and "Não encontramos o código" on the web (RF-ALI-ALIMENTO-002 C02/C04, RF-ALI-ALIMENTO-008 C01,
// RF-ALI-DIARIO-004 C03/C04; DEC-741). The browser has no camera reader (ADR-0048): "Ler código de barras" of
// Alimentos and "Código de barras" of Adicionar alimento open this screen. Prototype AdicionarAlimento, states
// `digitarCodigo` and `naoEncontrado`.
//
// `?from=diary` (with the diary's `member`, `date` and `meal`) comes back to Adicionar alimento with the found food
// open in "Quanto?" (`?food=`); without it, a found food opens its detail.

import { Button, EmptyState, Screen, TopBar, iconButtonClass } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { MEALS, type Meal } from '../../../domain/diary.ts';
import { mealName } from './diary/diary-format.ts';
import { menuSearchFrom } from './diary/menu-search.ts';
import { BarcodeLookup } from './BarcodeLookup.tsx';
import { Loading } from './FoodBar.tsx';
import { BackIcon } from './icons.tsx';
import { t } from './texts.ts';
import { useFoodsContext } from './use-foods.ts';

/** Address of the barcode screen, from Alimentos or from Adicionar alimento (`diary`: its member, date and meal). */
export function barcodeLink(diary?: Readonly<Record<string, string>>): string {
  // From the diary the screen lives under Diário, so the navigation keeps Diário marked (prototype AdicionarAlimento).
  const s = new URLSearchParams(diary ? { from: 'diary', ...diary } : {}).toString();
  return `${diary ? routes.diary.root() : routes.foods.root()}/barcode${s ? `?${s}` : ''}`;
}

/** Adicionar alimento that opened the barcode screen, of the diary (`?from=diary`) or for a meal of the menu (`?from=menu`), or null. */
export function diaryAddFrom(params: URLSearchParams, extra: Record<string, string> = {}): string | null {
  const forMenu = menuSearchFrom(params, extra);
  if (forMenu) return forMenu;
  if (params.get('from') !== 'diary') return null;
  const q = new URLSearchParams();
  for (const k of ['member', 'date', 'meal']) {
    const v = params.get(k);
    if (v) q.set(k, v);
  }
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  const s = q.toString();
  return `${routes.diary.root()}/add${s ? `?${s}` : ''}`;
}

export function BarcodePage() {
  const navigate = useNavigate();
  const context = useFoodsContext();
  const [params] = useSearchParams();

  const fromSearch = diaryAddFrom(params);
  const rawMeal = params.get('meal');
  const meal = (MEALS as readonly string[]).includes(rawMeal ?? '') ? (rawMeal as Meal) : null;
  const back = fromSearch ?? routes.foods.root();
  const overline = fromSearch && meal ? mealName(meal) : t.nav.nutrition;

  const topBar = (title: string, onBack?: () => void) => (
    <TopBar
      large
      overline={overline}
      title={title}
      navigation={
        onBack ? (
          <button type="button" className={iconButtonClass('outline')} aria-label={t.common.back} onClick={onBack}>
            <BackIcon />
          </button>
        ) : (
          <Link to={back} className={iconButtonClass('outline')} aria-label={t.common.back}>
            <BackIcon />
          </Link>
        )
      }
    />
  );

  if (context.isPending) return <Screen centered topBar={topBar(t.addFood.typeCode)}><Loading /></Screen>;
  // No code can be looked up without the family (DIV-2803).
  if (!context.data) {
    return (
      <Screen centered topBar={topBar(t.addFood.typeCode)}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void context.refetch()}>{t.common.retry}</Button>} />
      </Screen>
    );
  }
  return (
    <BarcodeLookup
      context={context.data}
      topBar={topBar}
      onFound={(foodId) => void navigate(diaryAddFrom(params, { food: foodId }) ?? routes.foods.food(foodId), { replace: true })}
      // From the diary, the form comes back to "Quanto?" with the new food (RF-ALI-DIARIO-004 C04).
      onCreate={(code) => void navigate(`${routes.foods.root()}/new?${new URLSearchParams({ barcode: code, ...(fromSearch ? Object.fromEntries(params) : {}) })}`)}
      onSearchByName={() => void navigate(back)}
    />
  );
}
