// The photo of the next message (RF-IA-CONVERSA-014): chosen, reduced on the device, shown over the field.

import { IconButton, ListItem, ListItemIcon, Sheet } from '@mfp/ui';
import { useRef, useState, type ReactNode } from 'react';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import { isAcceptedPhoto, PHOTO_TYPES } from '../../../domain/photo.ts';
import { CAMERA, CLOSE, GALLERY, Glyph } from './Glyph.tsx';
import { PhotoThumb } from './PhotoThumb.tsx';
import { t } from './texts.ts';

/** Where the browser opens the camera from a page: phones and tablets. A computer goes straight to its files (DEC-1522). */
const opensCamera = (): boolean => globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;

export interface PhotoOfTheMessage {
  readonly photo: Blob | undefined;
  /** Being reduced: the message waits for it. */
  readonly preparing: boolean;
  /** Why the last one chosen did not come. */
  readonly problem: string | undefined;
  readonly pick: () => void;
  readonly clear: () => void;
  /** Another request was made: why the last photo did not come is no longer of now. */
  readonly dismissProblem: () => void;
  /** Over the field: what goes with the message. */
  readonly attachment: ReactNode;
  /** The ways to choose a photo: nothing to see until `pick`. */
  readonly chooser: ReactNode;
}

export function usePhoto({ onChange }: { readonly onChange: () => void }): PhotoOfTheMessage {
  const { reducePhoto, draftPhoto } = useAssistantDependencies();
  const [photo, setPhoto] = useState(draftPhoto);
  const [preparing, setPreparing] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [choosing, setChoosing] = useState(false);
  const camera = useRef<HTMLInputElement | null>(null);
  const gallery = useRef<HTMLInputElement | null>(null);
  /** The last one chosen is the one that counts. */
  const turn = useRef(0);

  const clear = () => {
    turn.current += 1;
    setPhoto(undefined);
    setPreparing(false);
    setProblem(undefined);
  };
  const choose = async (file: File | undefined) => {
    if (!file) return;
    clear();
    const mine = turn.current;
    if (!isAcceptedPhoto(file)) {
      setProblem(t.assistant.attachment.invalid);
      return;
    }
    setPreparing(true);
    const reduced = await reducePhoto(file).catch(() => undefined);
    if (turn.current !== mine) return;
    setPreparing(false);
    if (reduced) setPhoto(reduced);
    else setProblem(t.assistant.photo.unreadable);
    onChange();
  };
  const input = (ref: typeof camera, capture: boolean) => (
    <input
      ref={ref}
      type="file"
      hidden
      accept={PHOTO_TYPES.join(',')}
      {...(capture ? { capture: 'environment' as const } : {})}
      onChange={(event) => {
        void choose(event.target.files?.[0]);
        // The same file can be chosen again after being removed.
        event.target.value = '';
      }}
    />
  );
  const open = (from: typeof camera) => {
    setChoosing(false);
    from.current?.click();
  };

  return {
    photo,
    preparing,
    problem,
    pick: () => (opensCamera() ? setChoosing(true) : open(gallery)),
    clear,
    dismissProblem: () => setProblem(undefined),
    attachment: photo ? (
      <div className="ast-attach">
        <PhotoThumb photo={photo} className="ast-thumb ast-thumb--sm" />
        <span className="ast-note" role="status">
          {t.assistant.photo.notStored}
        </span>
        <IconButton
          label={t.assistant.photo.remove}
          onClick={() => {
            clear();
            onChange();
          }}
        >
          <Glyph d={CLOSE} />
        </IconButton>
      </div>
    ) : undefined,
    chooser: (
      <>
        {input(camera, true)}
        {input(gallery, false)}
        <Sheet open={choosing} title={t.assistant.photo.attach} onClose={() => setChoosing(false)} closeLabel={t.assistant.confirm.cancel}>
          <ul className="mfp-list">
            <li>
              <ListItem as="button" leading={<ListItemIcon><Glyph d={CAMERA} /></ListItemIcon>} title={t.assistant.photo.take} onClick={() => open(camera)} />
            </li>
            <li>
              <ListItem as="button" leading={<ListItemIcon><Glyph d={GALLERY} /></ListItemIcon>} title={t.assistant.photo.choose} onClick={() => open(gallery)} />
            </li>
          </ul>
        </Sheet>
      </>
    ),
  };
}
