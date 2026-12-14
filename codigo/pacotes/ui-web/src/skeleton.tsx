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

export type SkeletonShapeKind = 'text' | 'text-sm' | 'title' | 'circle' | 'block' | 'chip';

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
