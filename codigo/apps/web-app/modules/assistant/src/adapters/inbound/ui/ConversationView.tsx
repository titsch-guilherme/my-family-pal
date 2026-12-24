// The messages of one conversation. Everything that is not text of the assistant is drawn by the system from typed parts
// (ADR-0056): result cards, notices and what it is doing now.

import { Badge, Banner, Button, Chat, ChatBubble, ChatFeedback, ChatResult, ChatStatus, ChatText, Chip } from '@mfp/ui';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import { canBeRated, hasPhoto, textOf, unsavedProposal, type Choice, type ChoicePart, type Conversation, type Decision, type Feedback, type Message, type NoticePart, type ResultCardPart, type SessionActionPart } from '../../../domain/conversation.ts';
import type { WorkoutSummary } from '../../../domain/workout.ts';
import { ConfirmationCard } from './ConfirmationCard.tsx';
import { Glyph } from './Glyph.tsx';
import { cardText, count, noticeText, pathOf, statusText } from './labels.ts';
import { PhotoThumb } from './PhotoThumb.tsx';
import { ProposalView } from './ProposalView.tsx';
import { t } from './texts.ts';
import { sessionPath, useLoadUnit } from './use-coach.ts';
import { useExpired } from './use-expired.ts';
import { summaryCard } from './summary-card.ts';
import { ViewCardView, type StartWorkout } from './ViewCardView.tsx';

const MICROPHONE = 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3';
const DOMAIN_ICON: Readonly<Record<ResultCardPart['domain'], string>> = {
  health: 'M3 12h4l2-6 4 12 2-6h6',
  nutrition: 'M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5',
  family: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7',
};

function ResultCard({ part, failed, onUndo }: {
  readonly part: ResultCardPart;
  /** The service did not undo it. */
  readonly failed: boolean;
  readonly onUndo: (() => void) | undefined;
}) {
  const { undo, target } = part;
  const undone = undo?.state === 'done';
  // What was undone is no longer there to be opened.
  const path = undone ? undefined : part.link && pathOf(part.link);
  const over = useExpired(undo?.until);
  const canUndo = undo?.state === 'available' && !(undo.until && over);
  // The button goes away: the keyboard focus goes to what took its place.
  const touched = useRef(false);
  const badge = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    if (undone && touched.current) badge.current?.focus();
  }, [undone]);
  const undoIt = () => {
    touched.current = true;
    onUndo?.();
  };
  return (
    <>
      <ChatResult
        title={target ? `${part.title} · ${target.displayName}` : part.title}
        meta={part.meta}
        tone={part.domain === 'family' ? 'neutral' : part.domain}
        icon={<Glyph d={DOMAIN_ICON[part.domain]} />}
        actions={
          path || canUndo || undone ? (
            <>
              {path ? (
                <Link className="mfp-button mfp-button--text mfp-button--sm" to={path}>
                  {/* A menu is a draft to look over before it is approved. */}
                  {part.link?.destination === 'nutrition.menu' ? t.assistant.card.review : t.assistant.card.open}
                </Link>
              ) : null}
              {canUndo ? (
                <Button variant="text" size="sm" disabled={!onUndo} onClick={undoIt}>
                  {t.assistant.card.undo}
                </Button>
              ) : null}
              {undone ? (
                <span ref={badge} role="status" tabIndex={-1}>
                  <Badge>{t.assistant.card.undone}</Badge>
                </span>
              ) : null}
            </>
          ) : undefined
        }
      />
      {failed ? <p className="mfp-chat-bubble__text" role="alert">{t.assistant.error.failed}</p> : null}
    </>
  );
}

/** What was done on the phone, told in the history. */
function SessionAction({ part }: { readonly part: SessionActionPart }) {
  if (part.state === 'stale') return <p className="mfp-chat-bubble__text">{t.assistant.workout.stale}</p>;
  return (
    <ChatResult
      title={cardText(part.titleKey, part.titleParams) ?? t.assistant.workout.panel}
      meta={part.meta}
      tone="health"
      icon={<Glyph d={DOMAIN_ICON.health} />}
      actions={part.state === 'undone' ? <Badge>{t.assistant.card.undone}</Badge> : undefined}
    />
  );
}

/** The workout saved on the panel, with what the service counted (RF-IA-TREINO-007). */
function WorkoutDone({ summary }: { readonly summary: WorkoutSummary }) {
  const { pounds, shown } = useLoadUnit();
  return <ViewCardView part={summaryCard(summary, (kg) => `${count(Math.round(shown(kg) * 100) / 100)} ${pounds ? t.health.unitLb : t.assistant.workout.kg}`)} />;
}

/** Which one: each button says the name and what tells it apart (RF-IA-CONVERSA-004). */
function Choices({ part, onChoose }: { readonly part: ChoicePart; readonly onChoose: ((choice: Choice, label: string) => void) | undefined }) {
  const { choiceId, options, selectedOptionId } = part;
  return (
    <div className="ast-choices" role="group">
      {options.map(({ optionId, label }) => (
        <Chip key={optionId} {...(selectedOptionId === optionId ? { selected: true } : { mode: 'action' as const })} disabled={!onChoose || selectedOptionId !== undefined} onClick={() => onChoose?.({ choiceId, optionId }, label)}>
          {label}
        </Chip>
      ))}
    </div>
  );
}

function Feedback({ message, failed, onRate }: { readonly message: Message; readonly failed: boolean; readonly onRate: ((feedback: Feedback) => void) | undefined }) {
  const texts = t.assistant.feedback;
  const { notUnderstood, wrongInformation, unrequestedAction, other } = texts.reason;
  return (
    <>
      <ChatFeedback
        rating={message.rating}
        labels={{ group: texts.groupLabel, helped: texts.helped, notHelped: texts.notHelped, thanks: texts.thanks, reasonTitle: texts.reasonTitle, share: texts.share, send: texts.send }}
        reasons={[
          { id: 'not_understood', label: notUnderstood },
          { id: 'wrong_information', label: wrongInformation },
          { id: 'unrequested_action', label: unrequestedAction },
          { id: 'other', label: other },
        ]}
        disabled={!onRate}
        failed={failed}
        onRate={(rating) => onRate?.(rating ? { rating } : {})}
        onDetail={({ reason, share }) => onRate?.({ rating: 'not_helped', shareConversation: share, ...(reason ? { reason } : {}) })}
      />
      {failed ? (
        <p className="mfp-chat-bubble__text" role="alert">
          {t.assistant.error.failed}
        </p>
      ) : null}
    </>
  );
}

function RetryButton({ onRetry }: { readonly onRetry: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onRetry}>
      {t.assistant.retry}
    </Button>
  );
}

function Notice({ part, onRetry }: { readonly part: NoticePart; readonly onRetry: (() => void) | undefined }) {
  const { title, body } = noticeText(part);
  // A request of the menu that did not fit: the menu itself was made (RN-IA-CARDAPIO-003).
  if (part.kind === 'safety' || part.messageKey === 'assistant.menu.notApplied') return <Banner tone="warning">{title}</Banner>;
  return (
    <ChatBubble from="error">
      <p>{body ? <strong>{title}</strong> : title}</p>
      {body ? <p>{body}</p> : null}
      {onRetry ? (
        <div className="mfp-chat-actions">
          <RetryButton onRetry={onRetry} />
        </div>
      ) : null}
    </ChatBubble>
  );
}

function UserMessage({ message, onRetry }: { readonly message: Message; readonly onRetry: (() => void) | undefined }) {
  const notSent = message.state === 'not_sent';
  const dictated = message.dictated ? (
    <>
      <Glyph d={MICROPHONE} />
      {t.assistant.voice.dictated}
    </>
  ) : undefined;
  const text = textOf(message);
  return (
    <>
      <ChatBubble from="user" authorLabel={t.assistant.said.you} meta={notSent ? t.assistant.notSent : hasPhoto(message) ? t.assistant.photoSent : dictated}>
        {message.photo ? <PhotoThumb photo={message.photo} className="ast-thumb" /> : null}
        {/* What the person wrote is shown as written: no Markdown. */}
        {text ? <p className="mfp-chat-bubble__text">{text}</p> : null}
      </ChatBubble>
      {notSent && onRetry ? (
        <div className="mfp-chat-actions ast-actions-end">
          <RetryButton onRetry={onRetry} />
        </div>
      ) : null}
    </>
  );
}

/** Text and result cards share a bubble; a notice or a status stands between bubbles. */
function AssistantMessage({ message, conversation: { deciding, notUndone }, onChoose, onPickPhoto, onRetry, onDecide, onAdjust, onUndo, onStart }: {
  readonly message: Message;
  readonly conversation: Conversation;
  readonly onChoose: ConversationViewProps['onChoose'];
  readonly onPickPhoto: ConversationViewProps['onPickPhoto'];
  readonly onRetry: (() => void) | undefined;
  readonly onDecide: ConversationViewProps['onDecide'];
  readonly onAdjust: ConversationViewProps['onAdjust'];
  readonly onUndo: ConversationViewProps['onUndo'];
  readonly onStart: ConversationViewProps['onStart'];
}) {
  const { coach } = useAssistantDependencies();
  const blocks: ReactNode[] = [];
  let inside: ReactNode[] = [];
  const close = (last = false) => {
    const interrupted = last && message.state === 'interrupted';
    if (inside.length > 0 || interrupted) {
      blocks.push(
        <ChatBubble
          key={blocks.length}
          from="assistant"
          authorLabel={t.assistant.said.assistant}
          streaming={last && message.state === 'streaming'}
          meta={interrupted ? t.assistant.interrupted : undefined}
        >
          {inside}
        </ChatBubble>,
      );
    }
    inside = [];
  };
  const unsaved = unsavedProposal(message);
  /** What was not saved is saved again as it is on the card. An answer that failed is asked again. */
  const retryOf = (notice: NoticePart) => {
    // Only a touch saves: when it is the answer that failed, nobody touched the card yet.
    if (unsaved && message.state !== 'failed' && notice.kind === 'error' && notice.messageKey !== 'assistant.error.permission') return onDecide && (() => onDecide(unsaved.pendingActionId, 'confirm'));
    return notice.retry && message.state === 'failed' ? onRetry : undefined;
  };
  message.parts.forEach((part, index) => {
    switch (part.type) {
      case 'text':
        if (part.text) inside.push(<ChatText key={index}>{part.text}</ChatText>);
        break;
      case 'result_card':
        inside.push(<ResultCard key={index} part={part} failed={notUndone === part.actionId} onUndo={onUndo && (() => onUndo(part.actionId))} />);
        break;
      case 'session_action':
        inside.push(<SessionAction key={index} part={part} />);
        break;
      case 'workout_done':
        close();
        blocks.push(<WorkoutDone key={`done-${index}`} summary={part.summary} />);
        break;
      case 'tool_status':
        if (part.state !== 'running') break;
        close();
        blocks.push(<ChatStatus key={`status-${index}`}>{statusText(part.statusKey)}</ChatStatus>);
        break;
      case 'notice':
        close();
        blocks.push(<Notice key={`notice-${index}`} part={part} onRetry={retryOf(part)} />);
        break;
      case 'view_card':
        close();
        blocks.push(<ViewCardView key={`view-${index}`} part={part} onStart={onStart} />);
        break;
      case 'proposal': {
        close();
        const { pendingActionId } = part;
        blocks.push(
          <ProposalView
            key={pendingActionId}
            part={part}
            deciding={deciding === pendingActionId}
            onDecide={onDecide && ((decision) => onDecide(pendingActionId, decision))}
            onAdjust={onAdjust}
            onAskAgain={onRetry}
          />,
        );
        break;
      }
      case 'confirmation': {
        close();
        const { pendingActionId } = part;
        blocks.push(
          <ConfirmationCard
            key={pendingActionId}
            part={part}
            deciding={deciding === pendingActionId}
            onDecide={onDecide && ((decision) => onDecide(pendingActionId, decision))}
            onAskAgain={onRetry}
          />,
        );
        break;
      }
      case 'choice':
        close();
        blocks.push(<Choices key={part.choiceId} part={part} onChoose={onChoose} />);
        break;
      case 'device_action': {
        if (part.action === 'pick_photo') {
          if (!onPickPhoto) break;
          close();
          blocks.push(
            <Button key={`photo-${index}`} variant="secondary" className="ast-open" onClick={onPickPhoto}>
              {t.assistant.card.pickPhoto}
            </Button>,
          );
          break;
        }
        // The workout in progress has one screen, whatever the workout it came from.
        const openWorkout = part.labelKey === 'assistant.workout.openFull';
        const path = openWorkout ? sessionPath(coach.current().workout) : part.link && pathOf(part.link);
        if (!path) break;
        close();
        blocks.push(
          <Link key={`open-${index}`} className="mfp-button mfp-button--secondary ast-open" to={path}>
            {openWorkout ? t.assistant.workout.openFull : part.labelKey === 'assistant.card.viewAllActions' ? t.assistant.card.viewAllActions : t.assistant.card.openOnScreen}
          </Link>,
        );
        break;
      }
      case 'attachment':
      case 'unknown':
        break;
    }
  });
  close(true);
  return blocks;
}

export interface ConversationViewProps {
  readonly conversation: Conversation;
  /** What asks again what a message says, or answers: `undefined` when there is nothing to ask. `undefined` while nothing can be sent. */
  readonly onRetry: ((message: Message) => (() => void) | undefined) | undefined;
  readonly onChoose: ((choice: Choice, label: string) => void) | undefined;
  /** `undefined` where no photo can be sent. */
  readonly onPickPhoto: (() => void) | undefined;
  /** Why the photo just chosen cannot be sent. */
  readonly photoProblem: string | undefined;
  readonly onRate: ((messageId: string, feedback: Feedback) => void) | undefined;
  readonly onDecide: ((pendingActionId: string, decision: Decision) => void) | undefined;
  /** Takes the person to the field, to say what to change in a proposal. */
  readonly onAdjust: (() => void) | undefined;
  readonly onUndo: ((actionId: string) => void) | undefined;
  readonly onStart: StartWorkout | undefined;
}

export function ConversationView({ conversation, onChoose, onPickPhoto, photoProblem, onRate, onRetry, onDecide, onAdjust, onUndo, onStart }: ConversationViewProps) {
  const last = conversation.messages.at(-1);
  return (
    <Chat label={t.nav.assistant}>
      {conversation.messages.map((message) => {
        const retry = onRetry?.(message);
        return message.role === 'user' ? (
          <UserMessage key={message.messageId} message={message} onRetry={retry} />
        ) : (
          <AssistantMessage key={message.messageId} message={message} conversation={conversation} onChoose={message === last ? onChoose : undefined} onPickPhoto={onPickPhoto} onRetry={retry} onDecide={onDecide} onAdjust={onAdjust} onUndo={onUndo} onStart={onStart} />
        );
      })}
      {last && canBeRated(last) && !conversation.activity ? (
        <Feedback key={`feedback-${last.messageId}`} message={last} failed={conversation.notRated === last.messageId} onRate={onRate && ((feedback) => onRate(last.messageId, feedback))} />
      ) : null}
      {conversation.activity ? <ChatStatus>{statusText(conversation.activity)}</ChatStatus> : null}
      {photoProblem ? <ChatBubble from="error">{photoProblem}</ChatBubble> : null}
    </Chat>
  );
}
