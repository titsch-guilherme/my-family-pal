// "Digitar o código" and "Não encontramos o código" on the web (RF-ALI-ALIMENTO-002 C02/C04, RF-ALI-ALIMENTO-008 C01,
// RF-ALI-DIARIO-004 C03/C04; DEC-741). The browser has no camera reader (ADR-0048): "Ler código de barras" of
// Alimentos and "Código de barras" of Adicionar alimento open this screen. Prototype AdicionarAlimento, states
// `digitarCodigo` and `naoEncontrado`.
//
// `?from=diary` (with the diary's `member`, `date` and `meal`) comes back to Adicionar alimento with the found food
// open in "Quanto?" (`?food=`); without it, a found food opens its detail.

import { ActionDock, Button, EmptyState, Field, Screen, TopBar, iconButtonClass } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import { MEALS, type Meal } from '../../../domain/diary.ts';
import { isBarcode } from '../../../domain/food.ts';
import { mealName } from './diary/diary-format.ts';
import { commandErrorText } from './error-text.ts';
import { Loading } from './FoodBar.tsx';
import { BackIcon } from './icons.tsx';
import { t } from './texts.ts';
import { errorCode, useFoodsContext } from './use-foods.ts';

export const BarcodeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8" />
  </svg>
);

/** Address of the barcode screen, from Alimentos or from Adicionar alimento (`diary`: its member, date and meal). */
export function barcodeLink(diary?: Readonly<Record<string, string>>): string {
  // From the diary the screen lives under Diário, so the navigation keeps Diário marked (prototype AdicionarAlimento).
  const s = new URLSearchParams(diary ? { from: 'diary', ...diary } : {}).toString();
  return `${diary ? routes.diary.root() : routes.foods.root()}/barcode${s ? `?${s}` : ''}`;
}

/** Adicionar alimento of the diary that opened the barcode screen (`?from=diary`), or null. */
export function diaryAddFrom(params: URLSearchParams, extra: Record<string, string> = {}): string | null {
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
  const gateway = useFoodsGateway();
  const context = useFoodsContext();
  const [params] = useSearchParams();
  const [code, setCode] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [notFound, setNotFound] = useState<{ readonly code: string; readonly canCreate: boolean } | null>(null);

  const fromDiary = params.get('from') === 'diary';
  const rawMeal = params.get('meal');
  const meal = (MEALS as readonly string[]).includes(rawMeal ?? '') ? (rawMeal as Meal) : null;
  const back = diaryAddFrom(params) ?? routes.foods.root();
  const overline = fromDiary && meal ? mealName(meal) : t.nav.nutrition;
  const trimmed = code.trim();
  const invalid = !isBarcode(trimmed);

  const search = async () => {
    setTried(true);
    if (invalid || !context.data) return;
    setBusy(true);
    setError(undefined);
    try {
      const found = await gateway.lookupFoodByBarcode(context.data.familyId, trimmed);
      if (found.foodId) {
        void navigate(diaryAddFrom(params, { food: found.foodId }) ?? routes.foods.food(found.foodId), { replace: true });
        return;
      }
      setNotFound({ code: trimmed, canCreate: found.canCreate && context.data.canEdit });
    } catch (e) {
      setError(commandErrorText(errorCode(e) ?? 'network'));
    } finally {
      setBusy(false);
    }
  };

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
  if (notFound) {
    // From the diary, the form comes back to "Quanto?" with the new food (RF-ALI-DIARIO-004 C04).
    const create = `${routes.foods.root()}/new?${new URLSearchParams({ barcode: notFound.code, ...(fromDiary ? Object.fromEntries(params) : {}) })}`;
    return (
      <Screen centered gap={4} topBar={topBar(t.addFood.scanTitle, () => setNotFound(null))}>
        <EmptyState
          tone="alimentacao"
          illustration={<BarcodeIcon />}
          title={t.addFood.codeNotFound(notFound.code)}
          body={notFound.canCreate ? t.addFood.codeNotFoundBody : t.foods.errorAdultRequired}
          actions={
            <>
              {notFound.canCreate ? <Button onClick={() => void navigate(create)}>{t.addFood.createWithCode}</Button> : null}
              <Button variant="outline" onClick={() => void navigate(back)}>
                {t.addFood.searchByName}
              </Button>
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen
      centered
      gap={4}
      topBar={topBar(t.addFood.typeCode)}
      dock={
        <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
          <Button size="lg" busy={busy} onClick={() => void search()}>
            {t.addFood.search}
          </Button>
        </ActionDock>
      }
    >
      <form
        className="mfp-nutri-stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <Field
          label={t.addFood.barcode}
          inputMode="numeric"
          autoComplete="off"
          value={code}
          help={t.addFood.codeHint}
          error={tried && invalid ? t.foods.errorBarcode : error}
          onChange={(e) => {
            setCode(e.target.value);
            setError(undefined);
          }}
        />
      </form>
    </Screen>
  );
}
