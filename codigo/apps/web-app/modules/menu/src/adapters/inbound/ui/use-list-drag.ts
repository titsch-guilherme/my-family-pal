// Dragging a row of a list by its grip (RF-ALI-COMPRAS-006 C01): the row follows the pointer and the others make room;
// the new place is told once, on release. The rows do not change place in the page while dragging. Near the top or the
// bottom of the page the list rolls under the pointer. Without dragging, a click on the grip opens the move actions (C02).

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';

interface Dragging {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly by: number;
  readonly height: number;
}

/** Movement that makes a press a drag, in px. */
const SLOP = 5;
/** Distance from the edge of what is seen where the page rolls, and the most it rolls in a frame, in px. */
const EDGE = 96;
const MAX_STEP = 14;

interface Press {
  readonly id: string;
  readonly y: number;
  readonly middles: ReadonlyArray<number>;
  readonly height: number;
  readonly scroller: Element;
  readonly scrollTop: number;
}

/** The element that rolls with `el`: an area of its own, or the page. */
function scrollerOf(el: Element): Element {
  for (let at = el.parentElement; at; at = at.parentElement) {
    if (at.scrollHeight > at.clientHeight && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return document.scrollingElement ?? document.documentElement;
}

/** How much to roll in this frame with the pointer at `y`: faster the closer it is to the edge, 0 away from it. */
function rollBy(scroller: Element, y: number): number {
  const page = scroller.contains(document.body);
  const box = scroller.getBoundingClientRect();
  const top = page ? 0 : Math.max(0, box.top);
  const bottom = page ? window.innerHeight : Math.min(window.innerHeight, box.bottom);
  const near = (distance: number) => Math.ceil(MAX_STEP * Math.min(1, Math.max(0, EDGE - distance) / EDGE));
  return near(bottom - y) - near(y - top);
}

export function useListDrag(ids: ReadonlyArray<string>, onMove: (id: string, beforeId: string | null) => void) {
  const rows = useRef(new Map<string, HTMLElement>());
  const press = useRef<Press | null>(null);
  const pointer = useRef(0);
  const frame = useRef(0);
  const dragged = useRef(false);
  const [drag, setDrag] = useState<Dragging | null>(null);

  const place = () => {
    const p = press.current;
    if (!p) return;
    const from = ids.indexOf(p.id);
    if (from < 0) return;
    // The row stops at the ends of the list, so it never makes the page longer.
    const [first, last, own] = [p.middles[0]!, p.middles.at(-1)!, p.middles[from]!];
    const by = Math.min(last - own + p.height, Math.max(first - own - p.height, pointer.current - p.y + p.scroller.scrollTop - p.scrollTop));
    // A row is passed when the edge of the dragged one crosses its middle.
    const edge = own + by + (Math.sign(by) * p.height) / 2;
    const to = by > 0 ? p.middles.filter((m, i) => i > from && m < edge).length + from : from - p.middles.filter((m, i) => i < from && m > edge).length;
    setDrag({ id: p.id, from, to, by, height: p.height });
  };
  const placeNow = useRef(place);
  placeNow.current = place;

  const roll = () => {
    frame.current = 0;
    const p = press.current;
    const step = p && dragged.current ? rollBy(p.scroller, pointer.current) : 0;
    if (!p || !step) return;
    const before = p.scroller.scrollTop;
    p.scroller.scrollTop += step;
    if (p.scroller.scrollTop === before) return;
    placeNow.current();
    frame.current = requestAnimationFrame(roll);
  };
  const stop = () => {
    press.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setDrag(null);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const grip = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      dragged.current = false;
      const boxes = ids.map((x) => rows.current.get(x)?.getBoundingClientRect());
      const scroller = scrollerOf(e.currentTarget);
      press.current = {
        id,
        y: e.clientY,
        middles: boxes.map((b) => (b ? b.top + b.height / 2 : 0)),
        height: boxes[ids.indexOf(id)]?.height ?? 0,
        scroller,
        scrollTop: scroller.scrollTop,
      };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = press.current;
      if (!p) return;
      if (!dragged.current && Math.abs(e.clientY - p.y) < SLOP) return;
      dragged.current = true;
      pointer.current = e.clientY;
      place();
      if (!frame.current) frame.current = requestAnimationFrame(roll);
    },
    onPointerUp: () => {
      stop();
      if (drag && drag.to !== drag.from) onMove(drag.id, ids[drag.to > drag.from ? drag.to + 1 : drag.to] ?? null);
    },
    onPointerCancel: stop,
  });

  const shift = (index: number): number => {
    if (!drag || index < 0) return 0;
    if (index === drag.from) return drag.by;
    if (index > drag.from && index <= drag.to) return -drag.height;
    return index < drag.from && index >= drag.to ? drag.height : 0;
  };

  const row = (id: string) => {
    const by = shift(ids.indexOf(id));
    return {
      ref: (el: HTMLElement | null) => void (el ? rows.current.set(id, el) : rows.current.delete(id)),
      ...(by ? { style: { transform: `translateY(${by}px)` } satisfies CSSProperties } : {}),
      ...(drag?.id === id ? { 'data-lifted': true } : {}),
    };
  };

  /** Whether the last press was a drag: the click that ends it is not a tap on the grip. */
  return { grip, row, dragging: drag !== null, wasDragged: () => dragged.current } as const;
}
