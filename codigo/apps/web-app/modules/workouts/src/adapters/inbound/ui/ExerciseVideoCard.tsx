// "Vídeo da família" of the exercise detail (RF-SAU-EXERCICIO-007): the YouTube link the family keeps. It opens outside
// the app, and nothing of YouTube (player, thumbnail, title) is loaded here (RN-SAU-EXERCICIO-009, RNF-PRIV-004).

import { VIDEO_LINK_MAX_LENGTH, normalizeVideoLink } from '@mfp/contracts/health/video-link.ts';
import { Field, Sheet, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { useLibraryUseCases, useProtoState, useProtoTyped } from '../../../di/workouts-dependencies.tsx';
import type { Exercise, ExerciseVideo, Household } from '../../../domain/workouts.ts';
import { useCommand } from './library-common.tsx';
import { dot, mediumDate } from './library-format.ts';
import { t } from './texts.ts';

const OpenOutsideIcon = () => (
  <svg className="mfp-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

/** "adicionado por Guilherme em 15 de dez."; who left the family is not named. */
const addedText = (video: ExerciseVideo, household: Household): string => {
  const who = household.members.find((m) => m.memberId === video.addedBy);
  const date = mediumDate(video.addedAt);
  return who ? t.exercises.videoAddedBy(who.displayName, date) : t.exercises.videoAddedOn(date);
};

export function ExerciseVideoCard(props: { readonly exercise: Exercise; readonly household: Household }) {
  const { exercise, household } = props;
  const uc = useLibraryUseCases();
  const snackbar = useSnackbar();
  const proto = useProtoState();
  const change = useCommand(uc.setExerciseVideo);
  const [editing, setEditing] = useState(proto === 'adicionarVideo' || proto === 'videoInvalido');
  const video = exercise.video ?? null;
  // A dependent with an account only watches it (RN-SAU-EXERCICIO-009).
  const canChange = household.viewerKind !== 'dependent';
  if (!video && !canChange) return null;

  const save = async (url: string | null) => {
    if (change.isPending) return;
    try {
      await change.mutateAsync([exercise.exerciseId, url]);
    } catch {
      snackbar({ text: t.exercises.videoFailed, tone: 'error' });
      return;
    }
    setEditing(false);
  };

  return (
    <section className="mfp-card bl-video" aria-labelledby="vd-t">
      <h2 className="mfp-card__title" id="vd-t">
        {t.exercises.familyVideo}
      </h2>
      {video ? (
        <>
          <p className="bl-video__link">{dot(video.url.replace(/^https:\/\//, ''), addedText(video, household))}</p>
          <div className="bl-video__row">
            <a className="mfp-button mfp-button--primary mfp-button--sm" href={video.url} target="_blank" rel="noopener noreferrer">
              <OpenOutsideIcon />
              {t.exercises.watchVideo}
            </a>
            {canChange ? (
              <>
                <button type="button" className="mfp-button mfp-button--outline mfp-button--sm" onClick={() => setEditing(true)}>
                  {t.exercises.changeVideo}
                </button>
                <button type="button" className="mfp-button mfp-button--text mfp-button--sm" aria-busy={change.isPending || undefined} onClick={() => void save(null)}>
                  {t.exercises.removeVideo}
                </button>
              </>
            ) : null}
          </div>
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.exercises.videoOutside}
          </p>
        </>
      ) : (
        <>
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.exercises.videoIntro}
          </p>
          <div className="bl-video__row">
            <button type="button" className="mfp-button mfp-button--outline mfp-button--sm" onClick={() => setEditing(true)}>
              {t.exercises.addVideo}
            </button>
          </div>
        </>
      )}
      {editing ? <VideoSheet saving={change.isPending} onSave={(url) => void save(url)} onClose={() => setEditing(false)} /> : null}
    </section>
  );
}

function VideoSheet(props: { readonly saving: boolean; readonly onSave: (url: string) => void; readonly onClose: () => void }) {
  const [initial] = useState(useProtoTyped());
  const [link, setLink] = useState(initial);
  // The refused text: the error goes away when the person changes it.
  const [refused, setRefused] = useState<string | null>(useProtoState() === 'videoInvalido' ? initial : null);
  const submit = () => {
    const url = normalizeVideoLink(link);
    if (url === null) return setRefused(link);
    props.onSave(url);
  };
  return (
    <Sheet open title={t.exercises.videoTitle} onClose={props.onClose} closeLabel={t.common.close} unsaved={link !== initial}>
      <form
        className="bl-panel"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field
          label={t.exercises.videoLink}
          type="url"
          inputMode="url"
          autoComplete="off"
          maxLength={VIDEO_LINK_MAX_LENGTH}
          placeholder={t.exercises.videoLinkPlaceholder}
          value={link}
          onChange={(e) => setLink(e.target.value)}
          help={t.exercises.videoLinkHelp}
          {...(refused === link ? { error: t.exercises.videoLinkInvalid } : {})}
        />
        <button type="submit" className="mfp-button mfp-button--primary mfp-button--lg" aria-busy={props.saving || undefined}>
          {t.common.save}
        </button>
      </form>
    </Sheet>
  );
}
