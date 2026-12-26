// Preferências (TELA-IDF-PREFERENCIAS, r27 and r28 of module 01; IDF-P-25 and IDF-P-28): the preferences of the account
// that uses the app, valid on all its devices and for everything it sees. The adult opens it from the own profile; the
// dependent with a linked account, from the Family tab. Prototype 05-design/telas/3-aprovado/identidade-e-familia/Preferencias.
// Language (RF-IDF-MEMBRO-011) and units (RF-IDF-MEMBRO-012) are saved as they are picked, with no save button
// (ADR-0042 preference pattern, through the member preferences of @mfp/web-navigation, ADR-0070 and ADR-0082), and so is
// the rest end sound (RF-SAU-EXECUCAO-014, r31): picking one plays it once.
// The training defaults (RF-SAU-TREINO-019) are the member's, not the account's: the adult's are here, with a save button.

import { Checkbox, ListItemContent, ProgressBar, Screen, SegmentedControl, Sheet, TopBar, iconButtonClass, listItemClass } from '@mfp/ui';
import {
  UNIT_GROUPS,
  UNIT_OPTIONS,
  IMPERIAL_UNITS,
  INTERNATIONAL_UNITS,
  effectiveUnits,
  getMemberPreferences,
  playRestSound,
  preferredLocale,
  routes,
  subscribeMemberPreferences,
  uiLocale,
  unitSystem,
  updateMemberPreferences,
  type AppLanguage,
  type RestSound,
  type SiteLocale,
  type UnitChoice,
  type UnitGroup,
} from '@mfp/web-navigation';
import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import { BackIcon } from './icons.tsx';
import { restClock } from '../../../domain/training-defaults.ts';
import { useMyContext, useTrainingDefaults } from './state.ts';
import { t } from './texts.ts';
import { TrainingDefaultsSheet } from './TrainingDefaultsSheet.tsx';

type SheetId = null | 'language' | 'units' | 'restSound' | 'training';

const REST_SOUNDS: readonly { readonly id: RestSound; readonly label: () => string; readonly detail: () => string }[] = [
  { id: 'classic', label: () => t.preferences.restSoundClassic, detail: () => t.preferences.restSoundClassicDetail },
  { id: 'low', label: () => t.preferences.restSoundLow, detail: () => t.preferences.restSoundLowDetail },
];

const LANGUAGE_NAME: Readonly<Record<SiteLocale, () => string>> = {
  'en-US': () => t.preferences.languageEnglish,
  'pt-BR': () => t.preferences.languagePortuguese,
};
const UNIT_LABEL: Readonly<Record<UnitGroup, () => string>> = {
  bodyWeight: () => t.preferences.unitsBodyWeight,
  bodyMeasures: () => t.preferences.unitsBodyMeasures,
  trainingLoad: () => t.preferences.unitsTrainingLoad,
  food: () => t.preferences.unitsFood,
};
const UNIT_NAME = (group: UnitGroup, unit: string) => (group === 'food' ? (unit === 'us' ? 'oz, fl oz' : 'g, ml') : unit);

/** The system language: the browser's (what the app shows with no choice of its own). */
const systemLanguage = (): SiteLocale => preferredLocale(typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]));
const preferences = () => getMemberPreferences().preferences;

/** The dependent with a linked account opens Preferências from the Family tab, before "Sobre o app" (IDF-P-28). */
export function PreferencesEntry() {
  return (
    <Link to={routes.family.preferences()} className={listItemClass()}>
      <ListItemContent title={t.preferences.title} meta={t.preferences.entryMeta} chevron />
    </Link>
  );
}

export function PreferencesPage() {
  const context = useMyContext();
  const prefs = useSyncExternalStore(subscribeMemberPreferences, preferences, preferences);
  const [sheet, setSheet] = useState<SheetId>(null);
  const [granular, setGranular] = useState(false);
  const own = context.data?.family;
  // The dependent does not see them: the guardian changes them, in the dependent's profile.
  const training = useTrainingDefaults(own?.familyId, own?.memberId, own?.kind === 'adult');
  if (context.isPending) return <ProgressBar label={t.common.loading} />;
  const family = context.data?.family ?? null;
  const dependent = family?.kind === 'dependent';
  const back = family && !dependent ? routes.family.member(family.memberId) : family ? routes.family.root() : routes.account.profile();

  const language = prefs.language?.value ?? null;
  const languageMeta = language ? LANGUAGE_NAME[language]() : t.preferences.languageSystemSummary(LANGUAGE_NAME[systemLanguage()]());
  const units = effectiveUnits(prefs.units?.value, uiLocale());
  const system = unitSystem(units);
  const unitsMeta =
    system === 'international' ? t.preferences.unitsInternationalSummary : system === 'imperial' ? t.preferences.unitsImperialSummary : t.preferences.unitsCustomSummary;
  const d = training.data;
  const trainingMeta = d && t.preferences.trainingMeta(d.sets, d.reps, d.durationSeconds, restClock(d.restSeconds));
  const showGranular = granular || system === null;

  const restSound: RestSound = prefs.restSound?.value ?? 'classic';
  const restSoundMeta = REST_SOUNDS.find((x) => x.id === restSound)!.label();
  const pickRestSound = (value: RestSound) => {
    playRestSound(value, 'preview');
    updateMemberPreferences({ restSound: value });
  };
  const pickLanguage = (value: AppLanguage | null) => updateMemberPreferences({ language: value });
  const pickUnits = (value: UnitChoice) => updateMemberPreferences({ units: value });
  const openUnits = () => {
    setGranular(system === null);
    setSheet('units');
  };

  const chevron = (
    <svg className="mfp-list-item__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
  const row = (title: string, meta: string | undefined, onClick: () => void) => (
    <button type="button" className={listItemClass()} onClick={onClick}>
      <span className="mfp-list-item__content">
        <span className="mfp-list-item__title">{title}</span>
        {meta === undefined ? null : <span className="mfp-list-item__meta">{meta}</span>}
      </span>
      <span className="mfp-list-item__trailing">{chevron}</span>
    </button>
  );

  return (
    <Screen
      centered
      gap={4}
      topBar={
        <TopBar
          title={t.preferences.title}
          navigation={
            <Link to={back} className={iconButtonClass('outline')} aria-label={t.common.back}>
              <BackIcon />
            </Link>
          }
        />
      }
      overlays={
        <>
          <Sheet open={sheet === 'language'} title={t.preferences.language} onClose={() => setSheet(null)} unsaved={false} closeLabel={t.common.close}>
            <div className="mfp-stack" role="radiogroup" aria-label={t.preferences.language} style={{ gap: 'var(--mfp-space-2)' }}>
              <Checkbox
                type="radio"
                card
                name="language"
                label={t.preferences.languageSystem}
                description={t.preferences.languageSystemNow(LANGUAGE_NAME[systemLanguage()]())}
                checked={language === null}
                onChange={() => pickLanguage(null)}
              />
              {(['en-US', 'pt-BR'] as const).map((value) => (
                <Checkbox key={value} type="radio" card name="language" label={LANGUAGE_NAME[value]()} checked={language === value} onChange={() => pickLanguage(value)} />
              ))}
            </div>
          </Sheet>
          <Sheet open={sheet === 'units'} title={t.preferences.units} onClose={() => setSheet(null)} unsaved={false} closeLabel={t.common.close}>
            <p className="mfp-sheet__body">{t.preferences.unitsBody}</p>
            <div className="mfp-stack" role="radiogroup" aria-label={t.preferences.units} style={{ gap: 'var(--mfp-space-2)' }}>
              <Checkbox
                type="radio"
                card
                name="units"
                label={t.preferences.unitsInternational}
                description={t.preferences.unitsInternationalDetail}
                checked={!showGranular && system === 'international'}
                onChange={() => {
                  setGranular(false);
                  pickUnits(INTERNATIONAL_UNITS);
                }}
              />
              <Checkbox
                type="radio"
                card
                name="units"
                label={t.preferences.unitsImperial}
                description={t.preferences.unitsImperialDetail}
                checked={!showGranular && system === 'imperial'}
                onChange={() => {
                  setGranular(false);
                  pickUnits(IMPERIAL_UNITS);
                }}
              />
              <Checkbox
                type="radio"
                card
                name="units"
                label={t.preferences.unitsCustom}
                description={t.preferences.unitsCustomDetail}
                checked={showGranular}
                onChange={() => setGranular(true)}
              />
            </div>
            {showGranular ? (
              <div className="mfp-stack" style={{ gap: 'var(--mfp-space-3)' }}>
                {UNIT_GROUPS.map((group) => (
                  <div key={group}>
                    <p className="mfp-field__label" style={{ margin: '0 0 6px' }}>
                      {UNIT_LABEL[group]()}
                    </p>
                    <SegmentedControl
                      label={UNIT_LABEL[group]()}
                      mode="radio"
                      items={UNIT_OPTIONS[group].map((unit) => ({ id: unit, label: UNIT_NAME(group, unit) }))}
                      value={units[group]}
                      onChange={(unit) => pickUnits({ ...units, [group]: unit })}
                    />
                  </div>
                ))}
                <p className="mfp-text-caption mfp-text-secondary" style={{ margin: 0, lineHeight: 1.5 }}>
                  {t.preferences.unitsFixedNote}
                </p>
              </div>
            ) : null}
          </Sheet>
          <Sheet open={sheet === 'restSound'} title={t.preferences.restSound} onClose={() => setSheet(null)} unsaved={false} closeLabel={t.common.close}>
            <p className="mfp-sheet__body">{t.preferences.restSoundBody}</p>
            <div className="mfp-stack" role="radiogroup" aria-label={t.preferences.restSound} style={{ gap: 'var(--mfp-space-2)' }}>
              {REST_SOUNDS.map((x) => (
                <Checkbox
                  key={x.id}
                  type="radio"
                  card
                  name="restSound"
                  label={x.label()}
                  description={x.detail()}
                  checked={restSound === x.id}
                  onChange={() => pickRestSound(x.id)}
                />
              ))}
            </div>
          </Sheet>
          {sheet === 'training' && family ? <TrainingDefaultsSheet familyId={family.familyId} memberId={family.memberId} onClose={() => setSheet(null)} /> : null}
        </>
      }
    >
      <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
        {t.preferences.subtitle}
      </p>
      <ul className="mfp-list mfp-list--divided" aria-label={t.preferences.title}>
        <li>{row(t.preferences.language, languageMeta, () => setSheet('language'))}</li>
        <li>{row(t.preferences.units, unitsMeta, openUnits)}</li>
        <li>{row(t.preferences.restSound, restSoundMeta, () => setSheet('restSound'))}</li>
        {family ? (
          <li>
            <Link to={routes.navigation.customize()} className={listItemClass()}>
              <ListItemContent title={t.navigation.customize} meta={t.preferences.navigationMeta} chevron />
            </Link>
          </li>
        ) : null}
        {family && !dependent ? <li>{row(t.preferences.training, trainingMeta, () => setSheet('training'))}</li> : null}
      </ul>
      {dependent ? (
        <p className="mfp-text-caption mfp-text-secondary" style={{ margin: 0, lineHeight: 1.5 }}>
          {t.preferences.dependentNote}
        </p>
      ) : null}
    </Screen>
  );
}
