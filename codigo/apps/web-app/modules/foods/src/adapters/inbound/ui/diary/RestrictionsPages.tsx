// Dieta e alergias (RF-ALI-RESTRICAO-001, -002, -003): the member's diet and allergies, each changed on its own
// screen with "Salvar" enabled only when something changed. Prototype Restricoes, states `ver`, `dieta`,
// `alergias` and `lia`.

import { ActionDock, Avatar, Badge, Banner, Button, Checkbox, EmptyState, Screen, useSnackbar, type AvatarTone } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { DIETS, RESTRICTIONS } from '../../../../domain/reference-names.generated.ts';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { EditIcon } from '../icons.tsx';
import { allergenName, dietName } from '../format.ts';
import { t } from '../texts.ts';
import { useFoodAction } from '../use-foods.ts';
import { useDiaryParams, useRestrictions } from './use-diary.ts';
import { uiLocale } from '@mfp/web-navigation';

const DIET_HINTS: Record<string, () => string> = {
  vegetarian: () => t.restrictions.vegetarianHint,
  vegan: () => t.restrictions.veganHint,
  pescatarian: () => t.restrictions.pescatarianHint,
};

export const restrictionName = (id: string) => RESTRICTIONS.find((r) => r.id === id)?.[uiLocale()] ?? id;

function useRestrictionsScreen() {
  const params = useDiaryParams();
  const { context, memberId } = params;
  const query = useRestrictions(context?.familyId, memberId);
  const memberName = params.member?.displayName ?? context?.memberNames[memberId] ?? '';
  const banner = !params.self && params.member?.kind === 'dependent' ? <Banner tone="info">{t.restrictions.dependentBanner(memberName)}</Banner> : null;
  const viewLink = `${routes.diary.restrictions()}${params.query()}`.replace(/[?&]date=[^&]*/, '');
  return { params, query, banner, viewLink };
}

const HEALTH_SEEN = 'mfp.restrictions.healthSeen';
/** Avatar tones of the family, as in the prototypes (Você, Marina, Lia). */
const TONES: readonly AvatarTone[] = [1, 2, 4, 3];

/** The health notice shows on the first opening of "Dieta e alergias" in this browser (RN-ALI-RESTRICAO-007, RF-ALI-RESTRICAO-002 C03). */
function useFirstOpening(): boolean {
  const [first] = useState(() => {
    try {
      return localStorage.getItem(HEALTH_SEEN) === null;
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(HEALTH_SEEN, '1');
    } catch {
      // Private mode: the notice shows again next time, which is harmless.
    }
  }, []);
  return first;
}

export function RestrictionsPage() {
  const { params, query, banner } = useRestrictionsScreen();
  const firstOpening = useFirstOpening();
  const topBar = <FoodBar title={t.restrictions.title} back={`${routes.diary.root()}${params.query()}`} />;
  if (query.isError) return <Screen centered gap={4} topBar={topBar}><EmptyState role="alert" tone="danger" title={t.common.loadError} /></Screen>;
  if (!query.data || !params.context) return <Screen centered gap={4} topBar={topBar}><Loading what={t.restrictions.title} /></Screen>;
  const r = query.data;
  const context = params.context;
  const members = context.members ?? [];
  const link = (sub: string) => `${routes.diary.restrictions()}/${sub}${params.query()}`;
  const change = (to: string, what: string) => (
    <Link to={to} className="mfp-button mfp-button--text" style={{ alignSelf: 'center' }} aria-label={`${t.restrictions.change}: ${what}`}>
      <span className="mfp-button__icon"><EditIcon /></span>
      {t.restrictions.change}
    </Link>
  );
  // Prototype Restricoes, `ver` and `dependente`: member chips, one panel per kind with "Alterar" under it.
  return (
    <Screen centered gap={4} topBar={topBar} className="mfp-nutri-screen">
      {members.length > 1 ? (
        // Links, as in the prototype (`sx-members`): each member's restrictions have their own address.
        <div role="group" aria-label={t.nutrition.whoseData} className="mfp-nutri-members">
          {members.map((m, i) => (
            <Link key={m.memberId} className="mfp-chip" aria-pressed={m.memberId === params.memberId} to={`${routes.diary.restrictions()}${m.memberId === context.memberId ? '' : `?member=${encodeURIComponent(m.memberId)}`}`}>
              <Avatar name={m.displayName} size="sm" tone={TONES[i % TONES.length]!} />
              {m.memberId === context.memberId ? t.nutrition.you : m.displayName}
            </Link>
          ))}
        </div>
      ) : null}
      {banner}
      {firstOpening ? <Banner tone="info">{t.restrictions.healthNotice}</Banner> : null}
      {/* Prototype `sx-stack`: the panels and the note 12 px apart. */}
      <div className="mfp-nutri-stack">
        <section className="mfp-nutri-panel" aria-labelledby="r-diet">
          <h2 id="r-diet">{t.restrictions.diet}</h2>
          <p className="mfp-nutri-note">{r.diet ? dietName(r.diet) : t.restrictions.noDiet}</p>
          {change(link('diet'), t.restrictions.diet)}
        </section>
        <section className="mfp-nutri-panel" aria-labelledby="r-allergies">
          <h2 id="r-allergies">{t.restrictions.allergiesAndIntolerances}</h2>
          {r.restrictions.length === 0 ? (
            <p className="mfp-nutri-note">—</p>
          ) : (
            <div className="mfp-nutri-chips">
              {r.restrictions.map((id) => (
                <Badge key={id} tone="warning">
                  {restrictionName(id)}
                </Badge>
              ))}
            </div>
          )}
          {change(link('allergies'), t.restrictions.allergiesAndIntolerances)}
        </section>
        {params.self || params.member?.kind !== 'dependent' ? <p className="mfp-nutri-note">{t.restrictions.explain}</p> : null}
      </div>
    </Screen>
  );
}

function useSave(viewLink: string) {
  const { params, query } = useRestrictionsScreen();
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const save = async (diet: string | null, restrictions: readonly string[]) => {
    const done = await action.run(async () => {
      await gateway.setDietaryRestrictions(params.context!.familyId, params.memberId, diet, restrictions);
      return true;
    });
    if (!done) return;
    snackbar({ text: t.restrictions.saved });
    void navigate(viewLink);
  };
  return { query, action, save };
}

export function DietPage() {
  useFirstOpening();
  const { viewLink, banner } = useRestrictionsScreen();
  const { query, action, save } = useSave(viewLink);
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  const topBar = <FoodBar title={t.restrictions.diet} back={viewLink} />;
  if (!query.data) return <Screen centered gap={4} topBar={topBar}>{query.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading what={t.restrictions.title} />}</Screen>;
  const current = query.data.diet;
  const value = choice === undefined ? current : choice;
  const options = [{ id: '', label: t.restrictions.noDiet, hint: undefined }, ...DIETS.map((d) => ({ id: d.id, label: dietName(d.id), hint: DIET_HINTS[d.id]?.() }))];
  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button busy={action.busy} disabled={value === current} onClick={() => void save(value, query.data.restrictions)}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      {banner}
      <div className="mfp-nutri-stack" role="radiogroup" aria-label={t.restrictions.diet}>
        {options.map((o) => (
          <label key={o.id} className="mfp-checkbox mfp-checkbox--card">
            <input className="mfp-checkbox__input" type="radio" name="diet" checked={(value ?? '') === o.id} onChange={() => setChoice(o.id || null)} />
            <span className="mfp-checkbox__box" aria-hidden="true" style={{ borderRadius: '50%' }} />
            <span className="mfp-checkbox__text">
              <span className="mfp-checkbox__label">{o.label}</span>
              {o.hint ? <span className="mfp-checkbox__description">{o.hint}</span> : null}
            </span>
          </label>
        ))}
      </div>
      {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
    </Screen>
  );
}

export function AllergiesPage() {
  useFirstOpening();
  const { viewLink, banner } = useRestrictionsScreen();
  const { query, action, save } = useSave(viewLink);
  const [picked, setPicked] = useState<readonly string[] | null>(null);
  const topBar = <FoodBar title={t.restrictions.allergiesAndIntolerances} back={viewLink} />;
  if (!query.data) return <Screen centered gap={4} topBar={topBar}>{query.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading what={t.restrictions.title} />}</Screen>;
  const current = query.data.restrictions;
  const value = picked ?? current;
  const changed = value.length !== current.length || value.some((id) => !current.includes(id));
  const toggle = (id: string) => setPicked(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const group = (kind: 'allergy' | 'intolerance', legend: string) => (
    <fieldset className="mfp-nutri-checks">
      <legend className="mfp-nutri-group">{legend}</legend>
      {RESTRICTIONS.filter((r) => r.kind === kind).map((r) => (
        <Checkbox key={r.id} label={kind === 'allergy' ? allergenName(r.allergens[0] ?? '') : r[uiLocale()]} checked={value.includes(r.id)} onChange={() => toggle(r.id)} />
      ))}
    </fieldset>
  );
  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button busy={action.busy} disabled={!changed} onClick={() => void save(query.data.diet, value)}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      {banner}
      <div className="mfp-nutri-stack">
        {group('allergy', t.restrictions.allergies)}
        {group('intolerance', t.restrictions.intolerances)}
      </div>
      {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
    </Screen>
  );
}
