// The buttons of what only the person does (RF-IA-CONVERSA-010, RN-IA-CONVERSA-011): nothing leaves the device, and no link is
// even read, before the touch.

import { Button, Dialog, Field, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import type { SharedInvite } from '../../../domain/assistant-gateway.ts';
import type { DeviceActionPart } from '../../../domain/conversation.ts';
import { t } from './texts.ts';

const COPIED_MS = 2_000;
const DAY_MS = 86_400_000;
/** The readings of the family follow the commands by seconds: an invite just made may not be there yet. */
const CAUGHT_UP_MS = 2_000;

/** The link of the invite, to be copied and sent by the person: the browser has no share sheet. */
function InviteDialog({ invite, onClose }: { /** `undefined`: its link could not be read. */ readonly invite: SharedInvite | undefined; readonly onClose: () => void }) {
  const snackbar = useSnackbar();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);
  const close = (
    <Button variant="text" onClick={onClose}>
      {t.common.close}
    </Button>
  );
  if (!invite) return <Dialog open alert={false} title={t.share.title} body={t.share.unknownLink} onClose={onClose} actions={close} />;

  const { url, name } = invite;
  const days = Math.ceil((Date.parse(invite.expiresAt) - Date.now()) / DAY_MS);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setFailed(false);
      setCopied(true);
      snackbar({ text: t.share.copiedSnack(name) });
    } catch {
      setFailed(true);
      input.current?.select();
    }
  };
  return (
    <Dialog
      open
      alert={false}
      title={invite.type === 'link' ? t.share.linkTitle : t.share.title}
      // The text of the catalog has no singular: on the last day the title and the field say enough.
      body={days > 1 ? t.share.body(name, days) : undefined}
      onClose={onClose}
      actions={
        <>
          {close}
          <Button onClick={() => void copy()} aria-live="polite" data-autofocus>
            {copied ? t.share.copied : t.share.copy}
          </Button>
        </>
      }
    >
      <Field ref={input} label={t.share.linkLabel} value={url} readOnly onFocus={(event) => event.currentTarget.select()} error={failed ? t.share.copyFailed : undefined} />
    </Dialog>
  );
}

function ShareInvite({ inviteId }: { readonly inviteId: string }) {
  const { gateway } = useAssistantDependencies();
  const online = useOnlineStatus();
  const [reading, setReading] = useState(false);
  const [shown, setShown] = useState<{ readonly invite: SharedInvite | undefined }>();
  const share = async () => {
    if (reading) return;
    setReading(true);
    const read = () => gateway.invite(inviteId);
    const invite = await read()
      .catch(() => new Promise((resolve) => setTimeout(resolve, CAUGHT_UP_MS)).then(read))
      .catch(() => undefined);
    setReading(false);
    setShown({ invite });
  };
  return (
    <>
      <Button variant="secondary" className="ast-open" busy={reading} disabled={!online} onClick={() => void share()}>
        {t.assistant.card.shareInvite}
      </Button>
      {shown ? <InviteDialog invite={shown.invite} onClose={() => setShown(undefined)} /> : null}
    </>
  );
}

/** `path`: where the button of a screen leads. */
export function DeviceAction({ part, path }: { readonly part: DeviceActionPart; readonly path: string | undefined }) {
  if (part.action === 'share_invite') return part.payloadRef ? <ShareInvite inviteId={part.payloadRef} /> : null;
  if (!path) return null;
  return (
    <Link className="mfp-button mfp-button--secondary ast-open" to={path}>
      {part.labelKey === 'assistant.workout.openFull' ? t.assistant.workout.openFull : part.labelKey === 'assistant.card.viewAllActions' ? t.assistant.card.viewAllActions : t.assistant.card.openOnScreen}
    </Link>
  );
}
