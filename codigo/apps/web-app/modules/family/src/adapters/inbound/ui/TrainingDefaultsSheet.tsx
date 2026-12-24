// "Padrões de treino" (RF-SAU-TREINO-019): what an exercise that enters the member's workouts starts with. The adult opens
// it in Preferências and the guardian in the dependent's profile. Prototypes Preferencias (`treinos`, `treinosErro`) and
// Dependente (`padroesTreino`). The four values are saved together with "Salvar"; one out of its limits saves nothing.

import { Banner, Button, Field, ProgressBar, Sheet } from '@mfp/ui';
import { useState } from 'react';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import { TRAINING_FIELDS, draftOf, trainingDefaultsOf, trainingValue, type TrainingDefaults, type TrainingDraft, type TrainingField } from '../../../domain/training-defaults.ts';
import { OfflineError, useAction, useTrainingDefaults, writeTrainingDefaults } from './state.ts';
import { t } from './texts.ts';

const FIELD: Readonly<Record<TrainingField, () => { readonly label: string; readonly invalid: string; readonly unit?: string }>> = {
  sets: () => ({ label: t.preferences.trainingSets, invalid: t.preferences.trainingSetsInvalid }),
  reps: () => ({ label: t.preferences.trainingReps, invalid: t.preferences.trainingRepsInvalid }),
  durationSeconds: () => ({ label: t.preferences.trainingSeconds, invalid: t.preferences.trainingSecondsInvalid, unit: t.preferences.trainingUnitSeconds }),
  restSeconds: () => ({ label: t.preferences.trainingRest, invalid: t.preferences.trainingRestInvalid, unit: t.preferences.trainingUnitMinutes }),
};

interface Props {
  readonly familyId: string;
  readonly memberId: string;
  /** The dependent whose defaults these are; absent for the person's own. */
  readonly dependentName?: string;
  readonly onClose: () => void;
}

export function TrainingDefaultsSheet(props: Props) {
  const defaults = useTrainingDefaults(props.familyId, props.memberId);
  const body = props.dependentName === undefined ? t.preferences.trainingBody : t.preferences.trainingBodyDependent(props.dependentName);
  return (
    <Sheet open title={t.preferences.training} onClose={props.onClose} closeLabel={t.common.close}>
      <p className="mfp-sheet__body">{body}</p>
      {defaults.data ? (
        <TrainingDefaultsForm {...props} saved={defaults.data} />
      ) : defaults.isError ? (
        <>
          <Banner tone="danger" role="alert">
            {t.common.network}
          </Banner>
          <Button variant="outline" block busy={defaults.isFetching} onClick={() => void defaults.refetch()}>
            {t.common.retry}
          </Button>
        </>
      ) : (
        <ProgressBar label={t.common.loading} />
      )}
    </Sheet>
  );
}

function TrainingDefaultsForm({ familyId, memberId, onClose, saved }: Props & { readonly saved: TrainingDefaults }) {
  const useCases = useFamilyUseCases();
  const [draft, setDraft] = useState<TrainingDraft>(() => draftOf(saved));
  // The limits show after "Salvar", and then follow what is typed.
  const [checked, setChecked] = useState(false);
  const save = useAction(useCases.setTrainingDefaults, undefined, { saved: (client, _result, family, member, defaults) => writeTrainingDefaults(client, family, member, defaults) });
  const submit = async () => {
    setChecked(true);
    const defaults = trainingDefaultsOf(draft);
    if (!defaults || save.busy) return;
    if ((await save.run(familyId, memberId, defaults)).ok) onClose();
  };
  return (
    <form
      className="mfp-stack"
      style={{ gap: 'var(--mfp-space-4)' }}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="mfp-field-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {TRAINING_FIELDS.map((field) => {
          const { label, invalid, unit } = FIELD[field]();
          return (
            <Field
              key={field}
              label={label}
              {...(unit ? { unit } : {})}
              // The number keyboard has no colon: the rest ("1:30") keeps the full one.
              {...(field === 'restSeconds' ? {} : { inputMode: 'numeric' as const })}
              autoComplete="off"
              enterKeyHint="done"
              value={draft[field]}
              onChange={(event) => setDraft({ ...draft, [field]: event.target.value })}
              {...(checked && trainingValue(field, draft[field]) === null ? { error: invalid } : {})}
            />
          );
        })}
      </div>
      {/* Without connection the snackbar already says it. */}
      {save.error && !(save.error instanceof OfflineError) ? (
        <Banner tone="danger" role="alert">
          {t.common.network}
        </Banner>
      ) : null}
      <Button type="submit" block busy={save.busy}>
        {t.common.save}
      </Button>
    </form>
  );
}
