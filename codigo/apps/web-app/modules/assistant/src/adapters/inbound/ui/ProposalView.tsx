// Something the assistant put together, to be reviewed before it is saved (RF-IA-PLANOS-001, RF-IA-REGISTRO-001): a
// workout plan, a meal, a menu or a recipe. Everything on it comes from the service.

import { Badge, Button, ProposalCard, type ProposalCardItem } from '@mfp/ui';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { Decision, ProposalItem, ProposalPart } from '../../../domain/conversation.ts';
import { cardText, pathOf } from './labels.ts';
import { t } from './texts.ts';
import { useExpired } from './use-expired.ts';

function kindTexts(kind: ProposalPart['kind']): { readonly header: string; readonly save: string; readonly saved: string } {
  const texts = t.assistant.proposal;
  switch (kind) {
    case 'workout_plan':
      return { header: texts.workoutPlan, save: texts.savePlan, saved: texts.planSaved };
    case 'meal_log':
      return { header: texts.mealLog, save: texts.log, saved: texts.logged };
    case 'recipe':
      return { header: texts.recipe, save: texts.saveRecipe, saved: texts.recipeSaved };
  }
}

function flagBadge(flag: NonNullable<ProposalItem['flag']>): ReactNode {
  const texts = t.assistant.proposal.flag;
  switch (flag) {
    case 'default_measure':
      return <Badge>{texts.defaultMeasure}</Badge>;
    case 'not_found':
      return <Badge tone="warning">{texts.notFound}</Badge>;
    case 'no_quantity':
      return <Badge tone="warning">{texts.noQuantity}</Badge>;
    case 'restriction':
      return <Badge tone="warning">{texts.restriction}</Badge>;
  }
}

const itemOf = ({ title, detail, lines, flag }: ProposalItem): ProposalCardItem => ({
  title,
  detail,
  lines,
  badge: flag && flagBadge(flag),
  attention: flag === 'not_found' || flag === 'no_quantity',
});

export interface ProposalViewProps {
  readonly part: ProposalPart;
  /** The touch is on its way. */
  readonly deciding: boolean;
  /** `undefined` while nothing can be sent. */
  readonly onDecide: ((decision: Decision) => void) | undefined;
  /** Takes the person to the field, to say what to change. */
  readonly onAdjust: (() => void) | undefined;
  readonly onAskAgain: (() => void) | undefined;
}

export function ProposalView({ part, deciding, onDecide, onAdjust, onAskAgain }: ProposalViewProps) {
  const texts = t.assistant.proposal;
  const over = useExpired(part.expiresAt);
  const [decision, setDecision] = useState<Decision>();
  const state = part.state === 'pending' && over && !deciding ? 'expired' : part.state;
  const id = `ast-card-${part.pendingActionId}`;
  const { header, save, saved } = kindTexts(part.kind);
  const saving = deciding && decision !== 'reject';
  const path = part.link && pathOf(part.link);
  const notice = part.noticeKey && cardText(part.noticeKey);

  const decide = (next: Decision) => {
    setDecision(next);
    // The buttons go away with the answer: the focus stays on the card, which then says what happened.
    document.getElementById(id)?.focus();
    onDecide?.(next);
  };
  const actions = {
    pending: (
      <>
        <Button busy={saving} disabled={!onDecide || !part.saveEnabled || (deciding && !saving)} onClick={() => decide('confirm')}>
          {saving ? t.assistant.status.saving : save}
        </Button>
        <Button variant="outline" disabled={!onAdjust || deciding} onClick={onAdjust}>
          {texts.adjust}
        </Button>
        <Button variant="text" disabled={!onDecide || deciding} onClick={() => decide('reject')}>
          {texts.discard}
        </Button>
      </>
    ),
    saved: (
      <>
        <Badge tone="success">{saved}</Badge>
        {path ? (
          <Link className="mfp-button mfp-button--text mfp-button--sm" to={path}>
            {t.assistant.card.open}
          </Link>
        ) : null}
      </>
    ),
    discarded: <Badge>{texts.discarded}</Badge>,
    superseded: <Badge>{texts.superseded}</Badge>,
    expired: (
      <>
        <span className="ast-resolved">{texts.expired}</span>
        {onAskAgain ? (
          <Button variant="outline" size="sm" onClick={onAskAgain}>
            {t.assistant.confirm.askAgain}
          </Button>
        ) : null}
      </>
    ),
  };
  return (
    <ProposalCard
      id={id}
      tabIndex={-1}
      header={header}
      title={part.title}
      subtitle={part.subtitle}
      {...(part.target ? { target: { name: part.target.displayName, text: t.assistant.for(part.target.displayName) } } : {})}
      items={part.items.map(itemOf)}
      {...(part.total ? { total: { label: texts.total, value: part.total } } : {})}
      notice={notice}
      noticeEmphasis={part.noticeEmphasis}
      resolved={state !== 'pending'}
      actions={actions[state]}
    />
  );
}
