// Drag to close of the bottom sheet (RF-APP-TELA-002, RN-APP-TELA-004): follows the finger from the handle, the header
// and the content that is at its top; elsewhere the content scrolls. Touch events, not pointer events: the browser
// takes the gesture for scrolling (and cancels the pointer) unless the first move is prevented, and Safari has no
// `touch-action: pan-up`.

import { useEffect, useRef, type RefObject } from 'react';

/** Released past half of the sheet, or with a quick downward flick, it closes (as the Material 3 and iOS sheets do). */
const CLOSE_FRACTION = 0.5;
const FLICK_PX_PER_MS = 0.5;
const SETTLE_MS = 180;

const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The content under the finger is at its top, so pulling down has nothing left to scroll. */
const atTop = (target: EventTarget | null, sheet: HTMLElement) => {
  for (let el = target instanceof Element ? target : null; el; el = el.parentElement) {
    if (el.scrollTop > 0) return false;
    if (el === sheet) return true;
  }
  return false;
};

export interface SheetDragOptions {
  readonly enabled: boolean;
  /** Asked to close. Returns false to stay open: the sheet goes back to its place. */
  readonly onClose: () => boolean;
}

export function useSheetDrag(ref: RefObject<HTMLElement | null>, { enabled, onClose }: SheetDragOptions) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const sheet = ref.current;
    if (!enabled || !sheet) return undefined;
    let gesture: { readonly id: number; readonly x: number; readonly y: number; last: number; lastAt: number; speed: number; dragging: boolean } | null = null;
    let settling: ReturnType<typeof setTimeout> | undefined;

    const move = (y: number, animated: boolean) => {
      sheet.style.transition = animated && !reducedMotion() ? `transform ${SETTLE_MS}ms ease-out` : 'none';
      sheet.style.transform = y > 0 ? `translateY(${y}px)` : '';
    };
    const back = () => move(0, true);

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      // A second finger (pinch) is never a drag.
      if (event.touches.length !== 1 || !touch) {
        if (gesture?.dragging) back();
        gesture = null;
        return;
      }
      if (!atTop(event.target, sheet)) return;
      gesture = { id: touch.identifier, x: touch.clientX, y: touch.clientY, last: touch.clientY, lastAt: event.timeStamp, speed: 0, dragging: false };
    };
    const onMove = (event: TouchEvent) => {
      const touch = [...event.touches].find((t) => t.identifier === gesture?.id);
      if (!gesture || !touch) return;
      const [dx, dy] = [touch.clientX - gesture.x, touch.clientY - gesture.y];
      if (!gesture.dragging) {
        if (dx === 0 && dy === 0) return;
        // The first move decides: up or sideways belongs to the content until the finger lifts.
        if (dy <= Math.abs(dx)) {
          gesture = null;
          return;
        }
        gesture.dragging = true;
        sheet.style.animation = 'none';
      }
      event.preventDefault();
      const elapsed = event.timeStamp - gesture.lastAt;
      if (elapsed > 0) gesture.speed = (touch.clientY - gesture.last) / elapsed;
      gesture.last = touch.clientY;
      gesture.lastAt = event.timeStamp;
      move(Math.max(0, dy), false);
    };
    const onEnd = (event: TouchEvent) => {
      const done = gesture;
      gesture = null;
      if (!done?.dragging) return;
      const distance = done.last - done.y;
      // A finger that stopped before lifting is not a flick.
      const flick = done.speed > FLICK_PX_PER_MS && event.timeStamp - done.lastAt < 100;
      if (event.type === 'touchcancel' || !(flick || distance > sheet.offsetHeight * CLOSE_FRACTION)) {
        back();
        return;
      }
      if (reducedMotion()) {
        if (!close.current()) back();
        return;
      }
      move(sheet.offsetHeight, true);
      settling = setTimeout(() => {
        if (!close.current()) back();
      }, SETTLE_MS);
    };

    sheet.addEventListener('touchstart', onStart, { passive: true });
    sheet.addEventListener('touchmove', onMove, { passive: false });
    sheet.addEventListener('touchend', onEnd);
    sheet.addEventListener('touchcancel', onEnd);
    return () => {
      clearTimeout(settling);
      sheet.removeEventListener('touchstart', onStart);
      sheet.removeEventListener('touchmove', onMove);
      sheet.removeEventListener('touchend', onEnd);
      sheet.removeEventListener('touchcancel', onEnd);
      move(0, false);
    };
  }, [enabled, ref]);
}
