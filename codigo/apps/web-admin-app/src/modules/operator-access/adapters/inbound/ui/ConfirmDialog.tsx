import { Banner, Button, Dialog } from '@mfp/ui';
import { PasskeyNote } from './PasskeyNote.tsx';
import { t } from './texts.ts';

interface ConfirmProps {
  readonly title: string;
  readonly body: string;
  readonly confirm: string;
  readonly busy: boolean;
  /** Confirming asks for the passkey. */
  readonly passkey?: boolean;
  /** What to tell when it did not work. */
  readonly error: string | null;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

/** One question before something ends. */
export const ConfirmDialog = ({ title, body, confirm, busy, passkey = false, error, onConfirm, onClose }: ConfirmProps) => (
  <Dialog
    open
    alert
    dismissible={!busy}
    title={title}
    body={body}
    onClose={onClose}
    actions={
      <>
        <Button variant="text" disabled={busy} onClick={onClose}>
          {t.ops.cancel}
        </Button>
        <Button variant="danger" busy={busy} onClick={onConfirm}>
          {confirm}
        </Button>
      </>
    }
  >
    {passkey ? <PasskeyNote /> : null}
    {error ? (
      <Banner tone="danger" role="alert">
        {error}
      </Banner>
    ) : null}
  </Dialog>
);
