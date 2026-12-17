// On-screen keyboard (RF-APP-TELA-001, RF-APP-TELA-002): browsers do not shrink the page when the keyboard opens, only
// the visual viewport. This module publishes the visible area as CSS variables on `<html>` so the app frame, the
// ActionDock and the Sheet sit above the keyboard (styles.css, "Keyboard"), and keeps the field being edited in view.

import { useSyncExternalStore } from 'react';

/** Less than this is browser chrome coming and going, not a keyboard. */
const MIN_KEYBOARD_HEIGHT = 150;

const NOT_TYPED = ['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file', 'image', 'hidden'];

export const isTextField = (el: Element | null): el is HTMLElement =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLInputElement && !NOT_TYPED.includes(el.type)) ||
  (el instanceof HTMLElement && el.isContentEditable);

/** The field with its label and its help or error message (RN-APP-TELA-001). */
const FIELD = '.mfp-field, .mfp-set-row';

/** Places whose buttons act on the first tap: pressing them must not close the keyboard (RN-APP-TELA-002). */
const KEEPS_KEYBOARD = '.mfp-action-dock, .mfp-sheet__actions, [data-sheet-actions], [data-keeps-keyboard]';

let open = false;
let stop: (() => void) | null = null;
const listeners = new Set<() => void>();

const reveal = () => {
  const field = document.activeElement;
  if (!open || !isTextField(field)) return;
  field.closest(FIELD)?.scrollIntoView?.({ block: 'nearest' });
  // The input itself wins when the whole field does not fit (200% font on a short screen).
  field.scrollIntoView?.({ block: 'nearest' });
};

const start = (vv: VisualViewport) => {
  const root = document.documentElement;
  let frame = 0;
  const revealSoon = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(reveal);
  };
  const update = () => {
    // Pinch zoom also shrinks the visual viewport; it is not a keyboard.
    const zoomed = (vv.scale ?? 1) > 1.01;
    const next = !zoomed && window.innerHeight - vv.height > MIN_KEYBOARD_HEIGHT && isTextField(document.activeElement);
    if (next) {
      const top = vv.offsetTop ?? 0;
      root.style.setProperty('--mfp-visible-top', `${top}px`);
      root.style.setProperty('--mfp-visible-height', `${vv.height}px`);
      root.style.setProperty('--mfp-visible-bottom', `${Math.max(0, window.innerHeight - top - vv.height)}px`);
    }
    if (next === open) return;
    open = next;
    root.toggleAttribute('data-mfp-keyboard', open);
    for (const listener of listeners) listener();
  };
  const onResize = () => {
    update();
    revealSoon();
  };
  const onFocusIn = () => {
    update();
    revealSoon();
  };
  // While focus moves from one field to the next the active element is the body: wait for where it lands.
  let blurTimer: ReturnType<typeof setTimeout> | undefined;
  const onFocusOut = () => {
    clearTimeout(blurTimer);
    blurTimer = setTimeout(update, 0);
  };
  const onMouseDown = (event: MouseEvent) => {
    const button = open && event.target instanceof Element ? event.target.closest('button') : null;
    if (button?.closest(KEEPS_KEYBOARD)) event.preventDefault();
  };
  vv.addEventListener('resize', onResize);
  vv.addEventListener('scroll', update);
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  document.addEventListener('mousedown', onMouseDown);
  update();
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(blurTimer);
    vv.removeEventListener('resize', onResize);
    vv.removeEventListener('scroll', update);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onFocusOut);
    document.removeEventListener('mousedown', onMouseDown);
    root.removeAttribute('data-mfp-keyboard');
    for (const name of ['top', 'height', 'bottom']) root.style.removeProperty(`--mfp-visible-${name}`);
    open = false;
  };
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!stop && window.visualViewport) stop = start(window.visualViewport);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stop?.();
    stop = null;
  };
};

/**
 * True while the on-screen keyboard is open (the visual viewport shrinks with a text field in focus). Any component
 * that uses it also keeps the visible area up to date; without `visualViewport` it is never open.
 */
export function useKeyboardOpen(): boolean {
  return useSyncExternalStore(subscribe, () => open, () => false);
}
