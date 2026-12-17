// Data and connection on every screen with user or family data (00-compartilhado, dados-e-conexao, RF-APP-DADOS-001
// to -004; prototype compartilhado/DadosEConexao). The screen keeps its own queries; these pieces only draw the
// shared states: the quiet progress bar while refreshing, the offline banner, pull to refresh on touch screens, the
// "Atualizar" button from expanded, and the "Atualizado" announcement.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type TouchEvent } from 'react';
import { ProgressBar } from './display.tsx';
import { Banner } from './forms.tsx';

const subscribeOnline = (onChange: () => void) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

/** `navigator.onLine`, kept current by the browser's online/offline events. */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}

/** "14:32" in the page language: the time the data on screen was fetched. */
export function formatDataTime(epochMs: number, locale = typeof document === 'undefined' ? 'en-US' : document.documentElement.lang || 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(epochMs));
}

/**
 * Class of the "Atualizar" button below expanded: hidden on screen (phones and tablets pull the content), but still
 * in the accessibility tree and drawn when it gets keyboard focus (RN-APP-DADOS-003, RF-APP-DADOS-002 C03; CMP-004
 * of cr01).
 */
export const ASSISTIVE_ONLY = 'mfp-assistive-only';

export function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 4v7h-7" />
    </svg>
  );
}

const OFFLINE_ICON = (
  <svg className="mfp-banner__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 9.5-2.4M8.5 15.5a5 5 0 0 1 4-1.4M12 19h.01M3 3l18 18" />
  </svg>
);

export interface DataStatusProps {
  /** A refresh is running (not the first load): only the quiet progress bar, no text (APP-P-10). */
  readonly refreshing: boolean;
  /**
   * Offline with data on screen, or the last refresh failed: the banner with the time of the data (RN-APP-DADOS-004,
   * APP-P-10).
   */
  readonly offlineText?: string | undefined;
  readonly refreshingLabel: string;
  /** Text announced to screen readers when a refresh ends ("Atualizado"); empty while nothing ended. */
  readonly announcement?: string | undefined;
}

/** Shared states above a data screen's content: progress while refreshing, offline banner, live announcement. */
export function DataStatus({ refreshing, offlineText, refreshingLabel, announcement }: DataStatusProps) {
  return (
    <>
      <div className="mfp-data-progress">{refreshing ? <ProgressBar label={refreshingLabel} /> : null}</div>
      {offlineText ? (
        <Banner tone="warning" icon={OFFLINE_ICON}>
          {offlineText}
        </Banner>
      ) : null}
      <span className="mfp-visually-hidden" role="status" aria-live="polite">
        {announcement ?? ''}
      </span>
    </>
  );
}

export interface PullToRefreshProps {
  readonly onRefresh: () => void;
  /** No new pull while one runs (RN-APP-DADOS-003). */
  readonly refreshing: boolean;
  readonly label: string;
  /** Screens of a task in progress and forms have no pull to refresh. */
  readonly disabled?: boolean;
  readonly children: ReactNode;
}

const PULL_THRESHOLD = 64;

const scrolledToTop = (el: HTMLElement | null): boolean => {
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    if (node.scrollTop > 0) return false;
  }
  return (document.scrollingElement?.scrollTop ?? 0) <= 0;
};

/**
 * Pull down at the top of the content and let go to refresh (touch screens only: from expanded the TopBar shows the
 * "Atualizar" button, and below it the same button stays for screen readers and the keyboard, see `assistiveOnly`).
 * Pulling in the middle of the list only scrolls.
 */
export function PullToRefresh({ onRefresh, refreshing, label, disabled, children }: PullToRefreshProps) {
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  /** The refresh in progress came from this gesture: any other one shows only the progress bar (DadosEConexao `atualizando`). */
  const [pulled, setPulled] = useState(false);
  useEffect(() => {
    if (!pulled || refreshing) return;
    // Over, or never started (offline).
    const id = setTimeout(() => setPulled(false), 300);
    return () => clearTimeout(id);
  }, [pulled, refreshing]);
  const onTouchStart = (e: TouchEvent) => {
    start.current = !disabled && !refreshing && scrolledToTop(root.current) ? (e.touches[0]?.clientY ?? null) : null;
  };
  const onTouchMove = (e: TouchEvent) => {
    if (start.current === null) return;
    setPull(Math.max(0, (e.touches[0]?.clientY ?? start.current) - start.current));
  };
  const onTouchEnd = () => {
    if (start.current !== null && pull >= PULL_THRESHOLD) {
      setPulled(true);
      onRefresh();
    }
    start.current = null;
    setPull(0);
  };
  const spinning = refreshing && pulled;
  const showPuck = spinning || pull > 8;
  return (
    <div ref={root} className="mfp-pull" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
      {showPuck ? (
        <div className="mfp-pull__indicator" role={spinning ? 'status' : undefined} aria-label={spinning ? label : undefined}>
          <span className="mfp-pull__puck" style={spinning ? undefined : { transform: `rotate(${Math.min(pull, PULL_THRESHOLD) * 4}deg)` }}>
            <span className={spinning ? 'mfp-spinner' : 'mfp-pull__arrow'} aria-hidden="true" />
          </span>
        </div>
      ) : null}
      {children}
    </div>
  );
}

/**
 * A query still waiting for the network to make its first read (TanStack pauses it offline instead of failing): the
 * screen has nothing to show and nothing will arrive until the connection is back (RN-APP-DADOS-004).
 */
export function isWaitingForNetwork(query: { readonly isPending: boolean; readonly fetchStatus: string }): boolean {
  return query.isPending && query.fetchStatus === 'paused';
}

/** Whether every refetched query came back without an error (the results of TanStack's `refetch()`). */
export function refetchSucceeded(results: ReadonlyArray<{ readonly isError: boolean } | undefined>): boolean {
  return results.every((r) => !r?.isError);
}

export interface ScreenRefreshOptions {
  /** Refetch every query of the screen; resolves when all are back, with `false` when one of them failed. */
  readonly refetch: () => Promise<boolean>;
  readonly online: boolean;
  /** Called instead of refetching when offline (the screen shows "Sem conexão. Os dados são de {hora}"). */
  readonly onOffline: () => void;
  /** Announced at the end of a refresh the member asked for, only when it worked. */
  readonly doneText: string;
  /** Announced when the refresh failed (the screen keeps the data it had and shows the failure banner). */
  readonly failedText: string;
}

/**
 * A refresh the member asked for (pull or "Atualizar"): one at a time, announced when it ends. A refresh that fails
 * (server down, 5xx, network without internet) is not announced as "Atualizado": `failed` stays on until the next
 * refresh that works, and the screen shows the banner with the time of its data (APP-P-10, CMP-003 of cr01).
 */
export function useScreenRefresh({ refetch, online, onOffline, doneText, failedText }: ScreenRefreshOptions) {
  const [refreshing, setRefreshing] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const refresh = useCallback(() => {
    if (busy.current) return;
    if (!online) {
      onOffline();
      return;
    }
    busy.current = true;
    setRefreshing(true);
    setAnnouncement('');
    void refetch()
      .catch(() => false)
      .then((ok) => {
        busy.current = false;
        setRefreshing(false);
        setFailed(!ok);
        setAnnouncement(ok ? doneText : failedText);
      });
  }, [refetch, online, onOffline, doneText, failedText]);
  useEffect(() => {
    if (!announcement) return undefined;
    const t = setTimeout(() => setAnnouncement(''), 3000);
    return () => clearTimeout(t);
  }, [announcement]);
  return { refresh, refreshing, announcement, failed } as const;
}
