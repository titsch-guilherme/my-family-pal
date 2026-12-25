// Assistente (approved prototype assistente-ia/Assistente): start and conversation. RF-IA-CONVERSA-001, -006, -008, -009, -011
// to -015 and -018.

import { Banner, BannerIcon, ChatBubble, Chip, Composer, EmptyState, IconButton, iconButtonClass, Screen, TopBar, useKeyboardOpen, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { useOptionalSession } from '@mfp/web-auth/react';
import { routes, TO_ASSISTANT_FIELD } from '@mfp/web-navigation';
import { newIdempotencyKey } from '@mfp/web-networking';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import { NotInFamilyError, type AssistantStart } from '../../../domain/assistant-gateway.ts';
import { isAnswering, isBusy, MAX_MESSAGE_LENGTH, requestOf, textOf, type Choice, type Message } from '../../../domain/conversation.ts';
import { ConversationView } from './ConversationView.tsx';
import { CAMERA, Glyph, HISTORY, MICROPHONE, PLUS } from './Glyph.tsx';
import { BackTo } from './inner-screen.tsx';
import { count, longDay, shortDay, suggestionText } from './labels.ts';
import { t } from './texts.ts';
import { useCoach } from './use-coach.ts';
import { useDictation } from './use-dictation.tsx';
import { usePhoto } from './use-photo.tsx';
import { isBlocked, useAssistantStart, useEffectsOf, useTalk } from './use-talk.ts';
import { WorkoutPanel } from './WorkoutPanel.tsx';
import './assistant.css';

const SPARK = 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z';
const OFFLINE = 'M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18';
/** Navigation state of a conversation opened from the history: the screen then has the way back to it. */
export const FROM_CONVERSATIONS = 'conversations';
/** Distance from the end that still counts as "reading the end". */
const NEAR_END_PX = 80;

/** Offline takes the field away only from who was not writing: a text already begun is sent, marked "Não enviada" and kept. */
function useLockedOffline(online: boolean, writing: () => boolean): boolean {
  const [locked, setLocked] = useState(!online);
  const [before, setBefore] = useState(online);
  if (online !== before) {
    setBefore(online);
    setLocked(!online && !writing());
  }
  return locked;
}

function StateBanner({ online, start }: { readonly online: boolean; readonly start: AssistantStart | undefined }) {
  if (!online) {
    return (
      <Banner tone="warning" icon={<BannerIcon path={OFFLINE} circle={false} />}>
        {t.assistant.offline}
      </Banner>
    );
  }
  if (start?.availability === 'paused') {
    return <Banner title={t.assistant.paused.title}>{start.pausedUntil ? t.assistant.paused.bodyUntil(shortDay(start.pausedUntil)) : t.assistant.paused.body}</Banner>;
  }
  if (start?.availability === 'limit_reached') {
    return <Banner title={t.assistant.limit.title}>{start.limitResetsOn ? t.assistant.limit.body(longDay(start.limitResetsOn)) : null}</Banner>;
  }
  return null;
}

export function AssistantPage() {
  const { draft } = useAssistantDependencies();
  const online = useOnlineStatus();
  const { data: start, error: startError, isFetching: checking, refetch } = useAssistantStart();
  const { talk, conversation } = useTalk(online);
  useEffectsOf(conversation);
  const { coach, state: workout } = useCoach(conversation, online);
  const typing = useKeyboardOpen();
  const session = useOptionalSession();
  const [text, setText] = useState(draft);
  /** "Ajustar" was touched: the field asks what to change. */
  const [adjusting, setAdjusting] = useState(false);
  /** Something in the field was said, not typed. */
  const [dictated, setDictated] = useState(false);
  const write = (value: string, said = dictated) => {
    setText(value);
    setDictated(said && value !== '');
  };
  const from: unknown = useLocation().state;
  const resumed = from === FROM_CONVERSATIONS;
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const field = useRef<HTMLTextAreaElement | null>(null);
  const end = useRef<HTMLDivElement | null>(null);

  // Who came by "Peça algo ao assistente…" came to write (RN-INI-RESUMO-005).
  useEffect(() => {
    if (from === TO_ASSISTANT_FIELD) field.current?.focus();
  }, [from]);

  const photo = usePhoto({ onChange: () => field.current?.focus() });

  const answering = isAnswering(conversation);
  const empty = conversation.messages.length === 0;
  const blocked = isBlocked(start);
  const lockedOffline = useLockedOffline(online, () => text.trim() !== '' || photo.photo !== undefined || conversation.messages.at(-1)?.state === 'not_sent');
  const disabled = blocked || lockedOffline;
  const busy = isBusy(conversation);
  const takesPhotos = start?.photoInput === true;
  const name = start?.actingAs.displayName ?? session.session?.user.name?.split(' ')[0] ?? '';
  const length = [...text.trim()].length;

  const ask = (request: string, options: { readonly clientMessageId?: string; readonly suggestionId?: string; readonly choice?: Choice; readonly photo?: Blob; readonly dictated?: boolean } = {}) => {
    const locale = document.documentElement.lang === 'pt-BR' ? 'pt-BR' : 'en-US';
    photo.dismissProblem();
    const message = { clientMessageId: newIdempotencyKey(), text: request, locale, ...options } as const;
    if (!workout.open) return void talk.ask(message);
    // In the workout mode, the assistant knows what is on the panel (ADR-0065).
    void coach.context(t.workouts.freeWorkout).then((sessionContext) => talk.ask({ ...message, ...(sessionContext ? { sessionContext } : {}) }));
  };
  /** Sends what is in the field, and empties it. */
  const submit = (request: string, said: boolean) => {
    ask(request, { ...(photo.photo ? { photo: photo.photo } : {}), ...(said ? { dictated: true } : {}) });
    photo.clear();
    write('');
    setAdjusting(false);
  };
  /** With the hands on the weights, the end of the speech is the touch on "Enviar" (RN-IA-CONVERSA-020). */
  const sendSpoken = (said: string) => {
    if (!busy && !disabled && !photo.preparing && [...said.trim()].length <= MAX_MESSAGE_LENGTH) submit(said.trim(), true);
  };
  const dictation = useDictation({ text, onText: (said) => write(said, true), onSpoken: workout.open ? sendSpoken : undefined, disabled, prominent: workout.open });
  /** `undefined`: there is nothing to ask again. */
  const retryOf = (message: Message): (() => void) | undefined => {
    const request = message.role === 'user' ? message : requestOf(conversation, message);
    // A photo sent from another device is not here, nor on the service.
    if (!request || (!textOf(request) && !request.photo)) return undefined;
    // The service never took it, or refused it before it began: the same request. Otherwise its answer already exists.
    const same = request.state === 'not_sent' || message.refuses !== undefined;
    const again = { ...(request.photo ? { photo: request.photo } : {}), ...(request.dictated ? { dictated: true } : {}) };
    return () => ask(textOf(request), same ? { ...again, clientMessageId: request.messageId, ...(request.choice ? { choice: request.choice } : {}) } : again);
  };

  // The limit, a pause or the end of the person's time in the family may have come in the middle of the conversation.
  const last = conversation.messages.at(-1);
  const refusal = last?.refuses ?? (last?.state === 'not_sent' ? last.messageId : undefined);
  useEffect(() => {
    if (refusal) void refetch();
  }, [refusal, refetch]);

  // A request just sent goes into view. The answer is followed only by who is reading its end, so the text never jumps.
  const messages = conversation.messages.length;
  const followed = useRef(messages);
  const atEnd = useRef(true);
  useEffect(() => {
    const body = end.current?.parentElement;
    if (!body) return;
    const onScroll = () => {
      atEnd.current = body.scrollHeight - body.scrollTop - body.clientHeight < NEAR_END_PX;
    };
    body.addEventListener('scroll', onScroll, { passive: true });
    // The panel of the workout takes room when it opens or changes: the end stays in view for who was reading it.
    const room = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => {
      if (atEnd.current) body.scrollTop = body.scrollHeight;
    });
    room?.observe(body);
    return () => {
      body.removeEventListener('scroll', onScroll);
      room?.disconnect();
    };
  }, []);
  useLayoutEffect(() => {
    const body = end.current?.parentElement;
    if (!body) return;
    if (followed.current !== messages || atEnd.current) body.scrollTop = body.scrollHeight;
    followed.current = messages;
  }, [conversation, messages, photo.problem]);

  // "Parar" turns into a disabled "Enviar" when the answer ends: the keyboard focus goes to the field instead of nowhere.
  const wasAnswering = useRef(answering);
  useLayoutEffect(() => {
    const ended = wasAnswering.current && !answering;
    wasAnswering.current = answering;
    const focused = document.activeElement;
    if (ended && text.trim() === '' && focused instanceof HTMLButtonElement && field.current?.form?.contains(focused)) field.current.focus();
  }, [answering, text]);

  /**
   * "Começar treino" on the card. Who has a workout in progress has no other to start: the panel opens with it. Another
   * member has their own (RN-SAU-EXECUCAO-001).
   */
  const startWorkout = async (workoutId: string, memberId?: string) => {
    if (workout.workout && workout.workout.target?.memberId === memberId) coach.enter();
    else if (!(await coach.start(workoutId, memberId))) snackbar({ text: t.assistant.error.failed, tone: 'error' });
  };

  const suggestions = empty && !workout.open && text === '' && !photo.photo && !dictation.listening && !disabled ? (start?.suggestions ?? []).flatMap((id) => [{ id, label: suggestionText(id) }]).filter((item) => item.label !== undefined) : [];

  const placeholder = dictation.listening
    ? t.assistant.voice.listening
    : dictation.downloading
      ? t.common.loading
      : adjusting
        ? t.assistant.proposal.adjustHint
        : workout.open && online
          ? t.assistant.workout.voiceHint
          : takesPhotos || dictation.available
            ? t.assistant.inputShort
            : t.assistant.inputLabel;

  // The entry of the app knows where to take who has no family, and says so to who was removed from one.
  // Not by the answer of a past visit: the person may have joined a family since.
  if (startError instanceof NotInFamilyError && !checking) return <Navigate to={routes.account.start()} replace />;

  return (
    <Screen
      centered
      gap={4}
      topBar={
        <TopBar
          large
          title={t.nav.assistant}
          navigation={resumed ? <BackTo to={routes.assistant.conversations()} /> : undefined}
          actions={
            <>
              <IconButton
                label={t.assistant.newConversation}
                onClick={() => {
                  talk.restart();
                  setAdjusting(false);
                  photo.clear();
                  dictation.end();
                  if (resumed) void navigate(routes.assistant.root(), { replace: true });
                  field.current?.focus();
                }}
              >
                <Glyph d={PLUS} />
              </IconButton>
              <Link className={iconButtonClass()} to={routes.assistant.conversations()} aria-label={t.assistant.history.title}>
                <Glyph d={HISTORY} />
              </Link>
            </>
          }
        />
      }
      dock={
        <>
          <WorkoutPanel
            coach={coach}
            state={workout}
            online={online}
            typing={typing}
            onExpand={() => field.current?.blur()}
            onAsk={busy || disabled || !online ? undefined : ask}
            onDone={talk.workoutDone}
          />
          <Composer
            className="ast-composer"
            value={text}
            onChange={(value) => {
              // The hand has the last word: what is still being said does not write over it.
              dictation.end();
              write(value);
            }}
            onSend={(request) => {
              if (busy) return;
              dictation.end();
              submit(request, dictated);
            }}
            leading={
              takesPhotos && !dictation.listening ? (
                <IconButton label={t.assistant.photo.attach} disabled={disabled} onClick={photo.pick}>
                  <Glyph d={CAMERA} />
                </IconButton>
              ) : undefined
            }
            trailing={dictation.button}
            status={dictation.listening ? t.assistant.voice.listening : undefined}
            attachment={photo.attachment}
            waiting={photo.preparing}
            responding={answering}
            onStop={() => void talk.stop()}
            disabled={disabled}
            overLimit={length > MAX_MESSAGE_LENGTH ? t.assistant.counter(count(length)) : undefined}
            labels={{ input: t.assistant.inputLabel, placeholder, send: t.assistant.send, stop: t.assistant.stop }}
            inputRef={field}
            {...(name ? { context: t.assistant.actingAs(name), actor: { name } } : {})}
            suggestions={
              suggestions.length > 0
                ? suggestions.map(({ id, label }) => (
                    <Chip key={id} suggestion mode="action" onClick={() => ask(label ?? '', { suggestionId: id })}>
                      {label}
                    </Chip>
                  ))
                : undefined
            }
          />
        </>
      }
    >
      <StateBanner online={online} start={start} />
      {dictation.denied ? (
        // No page can open the settings of the browser: the notice says where to go (DIV-1520).
        <Banner tone="warning" icon={<BannerIcon path={MICROPHONE} circle={false} />}>
          {t.assistant.voice.denied}
        </Banner>
      ) : null}
      {photo.chooser}
      {empty ? (
        <>
          {workout.open ? null : <EmptyState className="ast-greeting" tone="assistente" illustration={<Glyph d={SPARK} />} title={t.assistant.greeting} />}
          {photo.problem ? <ChatBubble from="error">{photo.problem}</ChatBubble> : null}
        </>
      ) : (
        <ConversationView
          conversation={conversation}
          onChoose={busy || disabled ? undefined : (choice, label) => ask(label, { choice })}
          onPickPhoto={takesPhotos && !disabled ? photo.pick : undefined}
          photoProblem={photo.problem}
          onRate={online ? (messageId, feedback) => void talk.rate(messageId, feedback) : undefined}
          onRetry={busy || disabled ? undefined : retryOf}
          // A card already shown can still be decided when the limit or a pause begins: it calls no model.
          onDecide={answering || !online ? undefined : (pendingActionId, decision) => void talk.decide(pendingActionId, decision)}
          onAdjust={
            disabled
              ? undefined
              : () => {
                  setAdjusting(true);
                  field.current?.focus();
                }
          }
          onUndo={busy || !online ? undefined : (actionId) => void talk.undo(actionId)}
          onStart={online ? startWorkout : undefined}
        />
      )}
      <div ref={end} hidden />
    </Screen>
  );
}
