// Skeleton (05-design/design-system/componentes/3-aprovado/Skeleton): the shape of a screen's own content while its
// data arrives for the first time (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007). Refreshing a screen that already
// has data keeps the ProgressBar at the top: the skeleton never covers data on screen.

import { useEffect, useState, useSyncExternalStore, type HTMLAttributes, type ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/** Data that arrives within this time shows directly, without the skeleton (RN-APP-DADOS-007: no flash). */
export const SKELETON_DELAY_MS = 300;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const subscribeMotion = (onChange: () => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => undefined;
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener?.('change', onChange);
  return () => query.removeEventListener?.('change', onChange);
};

/** The system asks for less movement ("Reduzir movimento", `prefers-reduced-motion`). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => (typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(REDUCED_MOTION).matches),
    () => false,
  );
}

/**
 * True once `active` has been true for `delayMs` without a break: the screen only draws the skeleton when the first
 * load takes longer than that (RF-APP-DADOS-001 C04).
 */
export function useDelayedFlag(active: boolean, delayMs = SKELETON_DELAY_MS): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!active) {
      setShown(false);
      return undefined;
    }
    const timer = setTimeout(() => setShown(true), delayMs);
    return () => clearTimeout(timer);
  }, [active, delayMs]);
  return active && shown;
}

export type SkeletonShapeKind = 'text' | 'text-sm' | 'title' | 'circle' | 'block' | 'bubble' | 'chip';

export function SkeletonShape({ kind, className, ...rest }: { readonly kind: SkeletonShapeKind } & HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('mfp-skeleton__shape', `mfp-skeleton__shape--${kind}`, className)} aria-hidden="true" {...rest} />;
}

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** What is loading, announced once to screen readers ("Carregando membros"). */
  readonly label: string;
  readonly children: ReactNode;
}

/**
 * Container of the shapes: `role="status"` with the label, the shapes hidden from assistive technology. With reduced
 * motion the shapes stand still (`mfp-skeleton--still`, on top of the CSS media query).
 */
export function Skeleton({ label, className, children, ...rest }: SkeletonProps) {
  const still = useReducedMotion();
  return (
    <div className={cx('mfp-skeleton', still && 'mfp-skeleton--still', className)} role="status" aria-label={label} aria-busy="true" data-motion={still ? 'still' : 'shine'} {...rest}>
      {children}
    </div>
  );
}

export interface SkeletonListProps extends Omit<SkeletonProps, 'children'> {
  /** Rows that fit the first fold of the screen (the prototype of Família draws 5). */
  readonly rows?: number;
  /** Rows end with a chip (the status Badge of a member, of a goal). */
  readonly chip?: boolean;
  /** Rows start with a circle (the Avatar or the icon of the item). */
  readonly leading?: boolean;
}

/** A list of the screen's own rows: circle, two lines of text and, when the real row has one, the chip. */
export function SkeletonList({ rows = 5, chip = true, leading = true, ...rest }: SkeletonListProps) {
  return (
    <Skeleton {...rest}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="mfp-skeleton__row" aria-hidden="true">
          {leading ? <SkeletonShape kind="circle" /> : null}
          <span className="mfp-skeleton__lines">
            <SkeletonShape kind="text" />
            <SkeletonShape kind="text-sm" />
          </span>
          {chip ? <SkeletonShape kind="chip" /> : null}
        </div>
      ))}
    </Skeleton>
  );
}

/** One item on its own: its image (circle or block), the title and the lines about it. */
export function SkeletonDetail({ media = 'circle', rows = 4, ...rest }: Omit<SkeletonProps, 'children'> & { readonly media?: 'circle' | 'block'; readonly rows?: number }) {
  return (
    <Skeleton {...rest}>
      {media === 'block' ? <SkeletonShape kind="block" /> : null}
      <div className="mfp-skeleton__head" aria-hidden="true">
        {media === 'circle' ? <SkeletonShape kind="circle" /> : null}
        <SkeletonShape kind="title" />
      </div>
      {lines(rows)}
    </Skeleton>
  );
}

const lines = (rows: number) =>
  Array.from({ length: rows }, (_, index) => (
    <div key={index} className="mfp-skeleton__row" aria-hidden="true">
      <span className="mfp-skeleton__lines">
        <SkeletonShape kind="text" />
        <SkeletonShape kind="text-sm" />
      </span>
    </div>
  ));

/** A summary (numbers, chart) over the rows it sums up. */
export function SkeletonSummary({ rows = 4, ...rest }: Omit<SkeletonProps, 'children'> & { readonly rows?: number }) {
  return (
    <Skeleton {...rest}>
      <SkeletonShape kind="block" />
      {lines(rows)}
    </Skeleton>
  );
}

/** Cards with a title each; `cardHeight` is the real height of the card (px). */
export function SkeletonCards({ cards = 3, cardHeight, ...rest }: Omit<SkeletonProps, 'children'> & { readonly cards?: number; readonly cardHeight?: number }) {
  return (
    <Skeleton {...rest}>
      {Array.from({ length: cards }, (_, index) => (
        <div key={index} className="mfp-skeleton__card" aria-hidden="true">
          <SkeletonShape kind="title" />
          <SkeletonShape kind="block" style={cardHeight ? { height: cardHeight } : undefined} />
        </div>
      ))}
    </Skeleton>
  );
}

/** Messages, from one side and the other. */
export function SkeletonChat({ messages = 4, ...rest }: Omit<SkeletonProps, 'children'> & { readonly messages?: number }) {
  return (
    <Skeleton {...rest}>
      {Array.from({ length: messages }, (_, index) => (
        <SkeletonShape key={index} kind="bubble" className={index % 2 ? 'mfp-skeleton__shape--end' : undefined} />
      ))}
    </Skeleton>
  );
}

export interface FirstLoadProps {
  /** The screen has nothing to show yet (no data in memory for this tab, RN-APP-DADOS-002). */
  readonly loading: boolean;
  /** The skeleton drawn after the delay. */
  readonly skeleton: ReactNode;
  readonly delayMs?: number;
}

/** Nothing for the first 300 ms of a first load, then the skeleton until the data arrives (RN-APP-DADOS-007). */
export function FirstLoad({ loading, skeleton, delayMs = SKELETON_DELAY_MS }: FirstLoadProps) {
  return useDelayedFlag(loading, delayMs) ? <>{skeleton}</> : null;
}
