// A change waiting for the person's touch: the only way an action of the assistant is confirmed (RF-IA-LIMITES-005).

import { Badge, Button, ConfirmCard } from '@mfp/ui';
import { useEffect, useState } from 'react';
import type { ConfirmationPart, Decision } from '../../../domain/conversation.ts';
import { cardText } from './labels.ts';
import { t } from './texts.ts';

const CHANGE = 'assistant.confirm.label.change';

/** Whether the time to confirm is over, turning by itself while the card is on the screen. */
function useExpired(expiresAt: string | undefined): boolean {
  const left = () => (expiresAt ? Date.parse(expiresAt) - Date.now() : 0);
  const [expired, setExpired] = useState(() => left() <= 0);
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), Math.max(left(), 0));
    return () => clearTimeout(timer);
  }, [expiresAt]);
  return expired;
}

export interface ConfirmationCardProps {
  readonly part: ConfirmationPart;
  /** The touch is on its way. */
  readonly deciding: boolean;
  /** `undefined` while nothing can be sent. */
  readonly onDecide: ((decision: Decision) => void) | undefined;
  readonly onAskAgain: (() => void) | undefined;
}

export function ConfirmationCard({ part, deciding, onDecide, onAskAgain }: ConfirmationCardProps) {
  const over = useExpired(part.expiresAt);
  const state = part.state === 'pending' && over && !deciding ? 'expired' : part.state;
  const id = `ast-card-${part.pendingActionId}`;
  const destructive = part.level === 'reinforced';
  const header = destructive ? t.assistant.confirm.headerDestructive : t.assistant.confirm.header;
  const title = cardText(part.titleKey, part.titleParams);
  const confirm = cardText(part.confirmLabelKey, part.titleParams) ?? t.assistant.confirm.confirm;
  const isList = part.details.length > 1 && part.details.every(({ labelKey }) => labelKey === CHANGE);

  const decide = (decision: Decision) => {
    // The buttons go away with the answer: the focus stays on the card, which then says what happened.
    document.getElementById(id)?.focus();
    onDecide?.(decision);
  };
  const actions = {
    pending: (
      <>
        {/* What this version cannot name is not confirmed here. */}
        {title ? (
          <Button variant={destructive ? 'danger' : 'primary'} busy={deciding} disabled={!onDecide} onClick={() => decide('confirm')}>
            {confirm}
          </Button>
        ) : null}
        <Button variant="outline" disabled={!onDecide || deciding} onClick={() => decide('reject')}>
          {t.assistant.confirm.cancel}
        </Button>
      </>
    ),
    confirmed: <Badge tone="success">{t.assistant.confirm.confirmed}</Badge>,
    cancelled: <Badge>{t.assistant.confirm.cancelled}</Badge>,
    superseded: <Badge>{t.assistant.confirm.cancelled}</Badge>,
    expired: (
      <>
        <span className="ast-resolved">{t.assistant.confirm.expired}</span>
        {onAskAgain ? (
          <Button variant="outline" size="sm" onClick={onAskAgain}>
            {t.assistant.confirm.askAgain}
          </Button>
        ) : null}
      </>
    ),
  };
  return (
    <ConfirmCard
      id={id}
      tabIndex={-1}
      header={header}
      title={title ?? header}
      {...(isList
        ? { changes: part.details.map(({ value }) => value) }
        : { details: part.details.map(({ labelKey, value }) => ({ label: cardText(labelKey) ?? t.assistant.confirm.label.effect, value })) })}
      consequence={part.consequenceKey ? cardText(part.consequenceKey) : undefined}
      actor={{ name: part.actor, text: t.assistant.actingAs(part.actor) }}
      destructive={destructive}
      resolved={state !== 'pending'}
      actions={actions[state]}
    />
  );
}
