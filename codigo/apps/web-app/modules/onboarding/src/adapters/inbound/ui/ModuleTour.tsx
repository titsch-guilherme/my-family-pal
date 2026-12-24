// Full-screen tour, one page per module (approved prototype onboarding/ApresentacaoModulos, RF-ONB-MODULOS-001 to -005).
// Each page after the first is an entry of the browser history, so the browser's back goes to the previous page
// (RN-ONB-MODULOS-005); closing takes those entries out.

import { Badge, Button, IconButton, ModuleScene, ProgressBar, useModal } from '@mfp/ui';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router';
import type { PageView } from './page-view.ts';
import { t } from './texts.ts';
import './onboarding.css';

/** The first page starts at the brand symbol for this long, so its scene also forms before the person's eyes. */
const FORM_AFTER_MS = 250;
/** Horizontal travel of the finger that turns the page. */
const SWIPE_PX = 56;

export interface ModuleTourProps {
  readonly pages: readonly PageView[];
  /** Page it opens on (only the states of the prototype use another one). */
  readonly start?: number | undefined;
  /** Scenes already finished; the system's reduced motion does the same through the CSS. */
  readonly still?: boolean | undefined;
  /** The person left the pages from `from` up to, but not including, `to`. */
  readonly onLeave: (from: number, to: number) => void;
  readonly onClose: () => void;
}

interface TourEntry {
  readonly id: string;
  readonly index: number;
  /** Entries of the history since the one the tour opened on; it outlives a reload, unlike the id. */
  readonly depth: number;
}

let opened = 0;

/** Page on screen, kept in the history entry; an entry left by another tour, or before a reload, does not count. */
function useTourPage(start: number, last: number) {
  const location = useLocation();
  const navigate = useNavigate();
  const [id] = useState(() => `${Date.now()}-${++opened}`);
  const entry = (location.state as { tour?: TourEntry } | null)?.tour;
  const index = entry?.id === id ? Math.min(entry.index, last) : start;
  const here = `${location.pathname}${location.search}`;
  const depth = entry?.depth ?? 0;
  const go = (to: number, replace: boolean) =>
    void navigate(here, { replace, state: { tour: { id, index: to, depth: replace ? depth : depth + 1 } satisfies TourEntry } });
  return {
    index,
    next: () => go(index + 1, false),
    back: () => (index > start ? void navigate(-1) : go(index - 1, true)),
    /** Back to the entry the tour opened on. */
    unwind: () => {
      if (depth > 0) void navigate(-depth);
    },
  };
}

const BackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export function ModuleTour({ pages, start = 0, still = false, onLeave, onClose }: ModuleTourProps) {
  const last = pages.length - 1;
  const { index, next, back, unwind } = useTourPage(start, last);
  const page = pages[index]!;
  const isLast = index === last;
  const [formed, setFormed] = useState(still);
  const title = useRef<HTMLHeadingElement>(null);
  const touch = useRef<{ readonly x: number; readonly y: number } | null>(null);
  // Esc does not close: "Pular" records every page as seen, and that has to be a choice.
  const dialog = useModal<HTMLDivElement>(true, () => {}, false);

  useEffect(() => {
    const timer = setTimeout(() => setFormed(true), FORM_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  // The screen reader starts each page at its title (RF-ONB-MODULOS-005 C01).
  useLayoutEffect(() => title.current?.focus({ preventScroll: true }), [index]);

  const advance = () => {
    onLeave(index, index + 1);
    next();
  };
  const close = () => {
    onLeave(index, pages.length);
    onClose();
    unwind();
  };
  const onTouchStart = (event: TouchEvent) => {
    const point = event.touches.length === 1 ? event.touches[0] : undefined;
    touch.current = point ? { x: point.clientX, y: point.clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const from = touch.current;
    const to = event.changedTouches[0];
    touch.current = null;
    if (!from || !to) return;
    const dx = to.clientX - from.x;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < 1.5 * Math.abs(to.clientY - from.y)) return;
    if (dx < 0 && !isLast) advance();
    if (dx > 0 && index > 0) back();
  };

  const many = page.entries.length > 1;
  const single = page.entries[0]!;
  return createPortal(
    <div
      ref={dialog}
      className={still ? 'mfp-app onb onb--still' : 'mfp-app onb'}
      role="dialog"
      aria-modal="true"
      aria-label={t.onboarding.dialogLabel}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="onb__bar">
        <div>
          {index > 0 ? (
            <IconButton label={t.onboarding.back} onClick={back}>
              <BackIcon />
            </IconButton>
          ) : null}
        </div>
        {isLast ? null : (
          <Button variant="text" onClick={close}>
            {t.onboarding.skip}
          </Button>
        )}
      </div>
      <div className="onb__main">
        <div className="onb__art">
          <ModuleScene scene={formed ? page.scene : 'welcome'} still={still} />
        </div>
        <div className="onb__text" key={page.key}>
          {page.kicker ? (
            <p className="onb__kicker">
              {page.kicker}
              {page.isNew ? <Badge tone="success">{t.onboarding.newBadge}</Badge> : null}
            </p>
          ) : null}
          <h1 ref={title} className={many ? 'mfp-text-h1' : 'mfp-text-display'} tabIndex={-1} data-autofocus>
            {many ? t.onboarding.newsTitle : single.title}
          </h1>
          {many ? (
            <ul className="onb__news">
              {page.entries.map((entry) => (
                <li key={entry.title}>
                  <h2 className="mfp-text-title">{entry.title}</h2>
                  <p className="mfp-text-body mfp-text-secondary">{entry.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mfp-text-body mfp-text-secondary">{single.body}</p>
          )}
        </div>
      </div>
      <div className="onb__foot">
        {pages.length > 1 ? (
          <ProgressBar
            label={t.onboarding.progressLabel}
            value={Math.round(((index + 1) / pages.length) * 100)}
            valueText={t.onboarding.progressValue(index + 1, pages.length)}
            caption={t.onboarding.progress(index + 1, pages.length)}
          />
        ) : null}
        <Fragment key={isLast ? 'end' : 'next'}>
          <Button size="lg" block onClick={isLast ? close : advance}>
            {!isLast ? t.onboarding.continue : pages.every((p) => !p.firstTime) ? t.onboarding.gotIt : t.onboarding.start}
          </Button>
        </Fragment>
      </div>
    </div>,
    document.body,
  );
}
