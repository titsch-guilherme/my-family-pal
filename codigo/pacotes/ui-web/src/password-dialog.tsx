import { useId, useState, type ReactNode } from 'react';
import { Button } from './components.tsx';
import { Banner, BannerIcon, PasswordField, type PasswordFieldProps } from './forms.tsx';
import { Dialog } from './overlays.tsx';

export interface PasswordDialogProps {
  readonly title: ReactNode;
  readonly body: ReactNode;
  readonly label: string;
  readonly revealLabels: PasswordFieldProps['revealLabels'];
  /** Wrong password, below the field. */
  readonly error?: string | undefined;
  /** Too many attempts, in a banner above the field. */
  readonly locked?: string | undefined;
  /** Below the field: the link to recover the password and other ways to confirm. */
  readonly links?: ReactNode;
  readonly cancel: string;
  readonly confirm: string;
  readonly busyLabel: string;
  readonly busy: boolean;
  /** The password changed: what `error` and `locked` say is about the one before. */
  readonly onEdit: () => void;
  readonly onSubmit: (password: string) => void;
  readonly onClose: () => void;
}

/** Destructive confirmation that asks for the current password (PerfilAdulto, `reautenticarSenha*`). Mounted while open. */
export function PasswordDialog(props: PasswordDialogProps) {
  const [password, setPassword] = useState('');
  const formId = useId();
  return (
    <Dialog
      open
      danger
      title={props.title}
      body={props.body}
      onClose={props.onClose}
      dismissible={!props.busy}
      actions={
        <>
          <Button variant="text" disabled={props.busy} onClick={props.onClose}>
            {props.cancel}
          </Button>
          <Button variant="danger" type="submit" form={formId} busy={props.busy} disabled={!password}>
            {props.busy ? props.busyLabel : props.confirm}
          </Button>
        </>
      }
    >
      {props.locked ? (
        <Banner tone="warning" role="alert" icon={<BannerIcon circle={false} path="M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3" />}>
          {props.locked}
        </Banner>
      ) : null}
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (password && !props.busy) props.onSubmit(password);
        }}
      >
        <PasswordField
          label={props.label}
          name="password"
          autoComplete="current-password"
          revealLabels={props.revealLabels}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            props.onEdit();
          }}
          error={props.error}
        />
      </form>
      {props.links}
    </Dialog>
  );
}
