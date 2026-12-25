import { Banner, Button, Dialog } from '@mfp/ui';
import { t } from './texts.ts';

interface ConfirmProps {
  readonly title: string;
  readonly body: string;
  readonly confirm: string;
  readonly busy: boolean;
  /** What to tell when it did not work. */
  readonly error: string | null;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

/** One question before something ends. */
export const ConfirmDialog = ({ title, body, confirm, busy, error, onConfirm, onClose }: ConfirmProps) => (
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
    {error ? (
      <Banner tone="danger" role="alert">
        {error}
      </Banner>
    ) : null}
  </Dialog>
);
