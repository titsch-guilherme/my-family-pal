// Components of the conversation with the assistant (module 04) over the `mfp-*` classes of mfp-components.css:
// Chat, ChatBubble, ChatText, ChatStatus, ChatResult, ConfirmCard, ProposalCard, Composer
// (05-design/design-system/componentes/3-aprovado/<Name>/README.md; specs in 11-especificacoes/00-design-system/<Name>/web-app.md).
// Texts always come from the caller (catalog or service); nothing here is hard-coded copy.

import { Fragment, useId, useLayoutEffect, useRef, type FormEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Avatar, IconButton, type AvatarTone } from './display.tsx';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const SHIELD = 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4';
/** "faísca": what the assistant put together. */
const SPARK = 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z';
const TRASH = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13';
const ARROW = 'M5 12h14M13 6l6 6-6 6';
const STOP = 'M7 7h10v10H7z';

function Glyph({ d }: { readonly d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/* ----------------------------------------------------------------------------------------------- ChatText */

/** `**bold**` only: anything else the model writes, links and HTML included, stays as the characters it is. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*)/).map((piece, index) => (index % 2 === 1 ? <strong key={index}>{piece.slice(2, -2)}</strong> : piece));
}

const BULLET = /^\s*[-*•]\s+/;
const NUMBER = /^\s*(\d+)[.)]\s+/;

interface Block {
  readonly kind: 'p' | 'ul' | 'ol';
  readonly lines: string[];
  /** First number of an ordered list: a list the model split in two goes on counting. */
  readonly start?: number;
}

function blocksOf(text: string): Block[] {
  const blocks: Block[] = [];
  let open: Block | undefined;
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === '') {
      // A blank line ends a paragraph, not a list: models often leave one between the items.
      if (open?.kind === 'p') open = undefined;
      continue;
    }
    const number = NUMBER.exec(line);
    const kind = number ? 'ol' : BULLET.test(line) ? 'ul' : 'p';
    if (open?.kind !== kind) {
      open = { kind, lines: [], ...(number ? { start: Number(number[1]) } : {}) };
      blocks.push(open);
    }
    open.lines.push(kind === 'p' ? line.trim() : line.replace(kind === 'ol' ? NUMBER : BULLET, ''));
  }
  return blocks;
}

/** Text of a message: paragraphs, simple lists and bold, the whole of what the assistant may write (ADR-0056). */
export function ChatText({ children }: { readonly children: string }) {
  return blocksOf(children).map((block, index) => {
    if (block.kind === 'p') {
      return (
        <p key={index} className="mfp-chat-bubble__text">
          {block.lines.map((line, at) => (
            <Fragment key={at}>
              {at > 0 ? <br /> : null}
              {inline(line)}
            </Fragment>
          ))}
        </p>
      );
    }
    const items = block.lines.map((line, at) => <li key={at}>{inline(line)}</li>);
    return block.kind === 'ul' ? (
      <ul key={index} className="mfp-chat-bubble__list">
        {items}
      </ul>
    ) : (
      <ol key={index} className="mfp-chat-bubble__list" start={block.start}>
        {items}
      </ol>
    );
  });
}

/* ----------------------------------------------------------------------------------------------- Chat */

export interface ChatProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the log ("Conversa com o assistente"). */
  readonly label: string;
}

export function Chat({ label, className, children, ...rest }: ChatProps) {
  return (
    <div className={cx('mfp-chat', className)} role="log" aria-label={label} {...rest}>
      {children}
    </div>
  );
}

export interface ChatBubbleProps extends HTMLAttributes<HTMLDivElement> {
  readonly from: 'user' | 'assistant' | 'error';
  /** Who said it, for screen readers only ("Você disse"): the side and the color do not carry the author alone. */
  readonly authorLabel?: string;
  /** Text still arriving: shows the caret and holds the announcement until the end (`aria-busy`). */
  readonly streaming?: boolean;
  /** Time, "Resposta interrompida", "Não enviada". */
  readonly meta?: ReactNode;
}

export function ChatBubble({ from, authorLabel, streaming, meta, className, children, ...rest }: ChatBubbleProps) {
  return (
    <div
      className={cx('mfp-chat-bubble', `mfp-chat-bubble--${from}`, streaming && 'mfp-chat-bubble--streaming', className)}
      role={from === 'error' ? 'alert' : undefined}
      aria-busy={streaming ? true : undefined}
      {...rest}
    >
      {authorLabel ? <span className="mfp-visually-hidden">{authorLabel}</span> : null}
      {typeof children === 'string' ? <ChatText>{children}</ChatText> : children}
      {meta ? <span className="mfp-chat-bubble__meta">{meta}</span> : null}
    </div>
  );
}

/** What the assistant is doing now ("Consultando seus dados…"), announced once. */
export function ChatStatus({ className, children, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cx('mfp-chat-status', className)} role="status" {...rest}>
      <span className="mfp-typing" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      {children}
    </p>
  );
}

export interface ChatResultProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  readonly title: ReactNode;
  readonly meta?: ReactNode;
  readonly icon: ReactNode;
  /** Color of the module the object belongs to; `neutral` for the family. */
  readonly tone?: 'nutrition' | 'health' | 'neutral';
  /** "Abrir", "Desfazer" or the "Desfeito" badge, below the object. */
  readonly actions?: ReactNode;
}

/** The object a tool read or changed. Goes inside the assistant's bubble. */
export function ChatResult({ title, meta, icon, tone = 'neutral', actions, className, ...rest }: ChatResultProps) {
  return (
    <>
      <div className={cx('mfp-chat-result', className)} {...rest}>
        <span
          className={cx('mfp-chat-result__icon', tone === 'health' && 'mfp-chat-result__icon--saude', tone === 'neutral' && 'mfp-chat-result__icon--neutral')}
          aria-hidden="true"
        >
          {icon}
        </span>
        <span className="mfp-chat-result__content">
          <span className="mfp-chat-result__title">{title}</span>
          {meta ? <span className="mfp-chat-result__meta">{meta}</span> : null}
        </span>
      </div>
      {actions ? <div className="mfp-chat-actions">{actions}</div> : null}
    </>
  );
}

/* ----------------------------------------------------------------------------------------------- ConfirmCard */

export interface ConfirmCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Overline: "Confirmação necessária" or "Ação que não pode ser desfeita". */
  readonly header: ReactNode;
  /** Verb and object ("Cancelar o convite de Pedro"), from the pending action and never from the model's text. */
  readonly title: ReactNode;
  /** `label` and `value` pairs of one action. */
  readonly details?: ReadonlyArray<{ readonly label: string; readonly value: ReactNode }>;
  /** One line per change of a batch, instead of `details`. */
  readonly changes?: ReadonlyArray<ReactNode>;
  /** What is lost for good, in the reinforced confirmation. */
  readonly consequence?: ReactNode;
  /** In whose name it is done: the name draws the avatar, the text says it ("Em nome de Guilherme"). */
  readonly actor: { readonly name: string; readonly text: ReactNode; readonly tone?: AvatarTone };
  readonly destructive?: boolean;
  /** Decided, expired or answered somewhere else: `actions` holds the outcome and no decision buttons. */
  readonly resolved?: boolean;
  /** Confirm and cancel buttons, or the outcome when resolved. */
  readonly actions: ReactNode;
}

export function ConfirmCard({ header, title, details, changes, consequence, actor, destructive, resolved, actions, className, ...rest }: ConfirmCardProps) {
  const titleId = useId();
  return (
    <section
      className={cx('mfp-confirm-card', destructive && !resolved && 'mfp-confirm-card--destructive', resolved && 'mfp-confirm-card--resolved', className)}
      aria-labelledby={titleId}
      {...rest}
    >
      <p className="mfp-confirm-card__header">
        <Glyph d={destructive ? TRASH : SHIELD} />
        {header}
      </p>
      <h3 className="mfp-confirm-card__title" id={titleId}>
        {title}
      </h3>
      {details?.length ? (
        <dl className="mfp-confirm-card__details">
          {details.flatMap(({ label, value }, index) => [<dt key={`dt-${index}`}>{label}</dt>, <dd key={`dd-${index}`}>{value}</dd>])}
        </dl>
      ) : null}
      {changes?.length ? (
        <ol className="mfp-confirm-card__changes">
          {changes.map((change, index) => (
            <li key={index}>{change}</li>
          ))}
        </ol>
      ) : null}
      {consequence ? <p className="mfp-confirm-card__consequence">{consequence}</p> : null}
      <div className="mfp-confirm-card__actor">
        <Avatar name={actor.name} {...(actor.tone ? { tone: actor.tone } : {})} />
        <span>{actor.text}</span>
      </div>
      <div className="mfp-confirm-card__actions">{actions}</div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------------- ProposalCard */

export interface ProposalCardItem {
  /** Workout, food or ingredient. */
  readonly title: ReactNode;
  /** "4 exercícios · 45 min", "1 unidade (86 g) · 79 kcal". */
  readonly detail?: ReactNode;
  /** Inner lines: the exercises of a workout. */
  readonly lines?: readonly ReactNode[] | undefined;
  /** Mark of the item, a `Badge` ("Medida padrão", "Não encontrado"). */
  readonly badge?: ReactNode;
  /** It has to be solved before the proposal is saved. */
  readonly attention?: boolean | undefined;
}

export interface ProposalCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Overline: "Proposta de plano". */
  readonly header: ReactNode;
  readonly title: ReactNode;
  readonly subtitle?: ReactNode;
  /** For whom it is, only when it is not the person: the name draws the avatar, the text says it ("Para Lia"). */
  readonly target?: { readonly name: string; readonly text: ReactNode; readonly tone?: AvatarTone };
  /** All that will be saved: nothing is left behind a "see more". */
  readonly items: readonly ProposalCardItem[];
  readonly total?: { readonly label: ReactNode; readonly value: ReactNode };
  readonly notice?: ReactNode;
  readonly noticeEmphasis?: boolean | undefined;
  /** Saved, discarded, replaced or expired: `actions` holds the outcome and no decision buttons. */
  readonly resolved?: boolean;
  /** Save, adjust and discard buttons, or the outcome when resolved. */
  readonly actions: ReactNode;
}

export function ProposalCard({ header, title, subtitle, target, items, total, notice, noticeEmphasis, resolved, actions, className, ...rest }: ProposalCardProps) {
  const titleId = useId();
  return (
    <section className={cx('mfp-proposal-card', resolved && 'mfp-proposal-card--resolved', className)} aria-labelledby={titleId} {...rest}>
      <p className="mfp-proposal-card__header">
        <Glyph d={SPARK} />
        {header}
      </p>
      <div>
        <h3 className="mfp-proposal-card__title" id={titleId}>
          {title}
        </h3>
        {subtitle ? <p className="mfp-proposal-card__subtitle">{subtitle}</p> : null}
      </div>
      {target ? (
        <p className="mfp-proposal-card__target">
          <Avatar name={target.name} {...(target.tone ? { tone: target.tone } : {})} />
          {target.text}
        </p>
      ) : null}
      <ul className="mfp-proposal-card__items">
        {items.map(({ title: name, detail, lines, badge, attention }, index) => (
          <li key={index} className={cx('mfp-proposal-card__item', attention && 'mfp-proposal-card__item--attention')}>
            <span className="mfp-proposal-card__item-title">{name}</span>
            {badge}
            {detail ? <span className="mfp-proposal-card__item-detail">{detail}</span> : null}
            {lines?.length ? (
              <ol className="mfp-proposal-card__lines">
                {lines.map((line, position) => (
                  <li key={position}>{line}</li>
                ))}
              </ol>
            ) : null}
          </li>
        ))}
      </ul>
      {total ? (
        <p className="mfp-proposal-card__total">
          <span>{total.label}</span>
          <span>{total.value}</span>
        </p>
      ) : null}
      {notice ? <p className={cx('mfp-proposal-card__notice', noticeEmphasis && 'mfp-proposal-card__notice--emphasis')}>{notice}</p> : null}
      <div className="mfp-proposal-card__actions">{actions}</div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------------- Composer */

export interface ComposerLabels {
  /** "Mensagem para o assistente". */
  readonly input: string;
  readonly placeholder: string;
  readonly send: string;
  readonly stop: string;
}

export interface ComposerProps extends Omit<HTMLAttributes<HTMLFormElement>, 'onChange' | 'onSubmit'> {
  readonly value: string;
  readonly onChange: (value: string) => void;
  /** Receives the text without the spaces around it. Never called empty, blocked, or while a response is arriving. */
  readonly onSend: (text: string) => void;
  /** A response is arriving: "Parar" takes the place of "Enviar" and the field stays free for the next message. */
  readonly responding?: boolean;
  readonly onStop?: () => void;
  readonly labels: ComposerLabels;
  /** In whose name the assistant acts, or why the field is off. Read after the field. */
  readonly context?: ReactNode;
  /** Name that draws the avatar of the context line. */
  readonly actor?: { readonly name: string; readonly tone?: AvatarTone };
  /** Suggestion chips. */
  readonly suggestions?: ReactNode;
  /** Text over the limit ("2.140 de 2.000 caracteres"): announced, and blocks sending without touching the text. */
  readonly overLimit?: string | undefined;
  /** No connection, or the assistant is not available. */
  readonly disabled?: boolean;
  /** Buttons before the field (photo) and between the field and "Enviar" (dictation). */
  readonly leading?: ReactNode;
  readonly trailing?: ReactNode;
  readonly inputRef?: Ref<HTMLTextAreaElement>;
}

export function Composer({
  value,
  onChange,
  onSend,
  responding = false,
  onStop,
  labels,
  context,
  actor,
  suggestions,
  overLimit,
  disabled = false,
  leading,
  trailing,
  inputRef,
  className,
  ...rest
}: ComposerProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement | null>(null);
  const blocked = disabled || value.trim() === '' || overLimit !== undefined;

  // The field follows its text up to the maximum height of the style sheet, and scrolls from there on.
  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight}px`;
  }, [value]);

  const send = () => {
    if (!blocked && !responding) onSend(value.trim());
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter that confirms a word in an input method (accents, Japanese) is not "send". Safari ends the composition
    // before this event, so there only the key code 229 tells it apart.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    send();
  };
  const describedBy = [overLimit !== undefined && `${id}-limit`, context && `${id}-context`].filter(Boolean).join(' ');

  return (
    <form
      className={cx('mfp-composer', className)}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send();
      }}
      {...rest}
    >
      {suggestions ? <div className="mfp-composer__suggestions">{suggestions}</div> : null}
      <div className="mfp-composer__bar">
        {leading}
        <label className="mfp-visually-hidden" htmlFor={`${id}-input`}>
          {labels.input}
        </label>
        <textarea
          ref={(element) => {
            field.current = element;
            if (typeof inputRef === 'function') inputRef(element);
            else if (inputRef) inputRef.current = element;
          }}
          id={`${id}-input`}
          className="mfp-composer__input"
          rows={1}
          enterKeyHint="send"
          placeholder={labels.placeholder}
          value={value}
          disabled={disabled}
          aria-invalid={overLimit !== undefined ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
        {responding ? null : trailing}
        {/* One button for both roles, so the focus stays on it when "Enviar" becomes "Parar". */}
        <IconButton
          variant="filled"
          type="button"
          label={responding ? labels.stop : labels.send}
          disabled={!responding && blocked}
          onClick={responding ? onStop : send}
        >
          <Glyph d={responding ? STOP : ARROW} />
        </IconButton>
      </div>
      {overLimit !== undefined ? (
        <p className="mfp-composer__limit" id={`${id}-limit`} role="status">
          {overLimit}
        </p>
      ) : null}
      {context ? (
        <p className="mfp-composer__context" id={`${id}-context`}>
          {actor ? <Avatar name={actor.name} {...(actor.tone ? { tone: actor.tone } : {})} /> : null}
          {context}
        </p>
      ) : null}
    </form>
  );
}
