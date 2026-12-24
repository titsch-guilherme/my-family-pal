// Dragging a row of a list by its grip (RF-ALI-COMPRAS-006 C01): the row follows the pointer and the others make room;
// the new place is told once, on release. The rows do not change place in the page while dragging. Without dragging, a
// click on the grip opens the move actions (C02).

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';

interface Dragging {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly by: number;
  readonly height: number;
}

/** Movement that makes a press a drag, in px. */
const SLOP = 5;

export function useListDrag(ids: ReadonlyArray<string>, onMove: (id: string, beforeId: string | null) => void) {
  const rows = useRef(new Map<string, HTMLElement>());
  const press = useRef<{ readonly id: string; readonly y: number; readonly middles: ReadonlyArray<number>; readonly height: number } | null>(null);
  const dragged = useRef(false);
  const [drag, setDrag] = useState<Dragging | null>(null);

  const grip = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      dragged.current = false;
      const boxes = ids.map((x) => rows.current.get(x)?.getBoundingClientRect());
      press.current = { id, y: e.clientY, middles: boxes.map((b) => (b ? b.top + b.height / 2 : 0)), height: boxes[ids.indexOf(id)]?.height ?? 0 };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = press.current;
      if (!p) return;
      const by = e.clientY - p.y;
      if (!dragged.current && Math.abs(by) < SLOP) return;
      dragged.current = true;
      const from = ids.indexOf(p.id);
      // A row is passed when the edge of the dragged one crosses its middle.
      const edge = p.middles[from]! + by + (Math.sign(by) * p.height) / 2;
      const to = by > 0 ? p.middles.filter((m, i) => i > from && m < edge).length + from : from - p.middles.filter((m, i) => i < from && m > edge).length;
      setDrag({ id: p.id, from, to, by, height: p.height });
    },
    onPointerUp: () => {
      press.current = null;
      setDrag(null);
      if (drag && drag.to !== drag.from) onMove(drag.id, ids[drag.to > drag.from ? drag.to + 1 : drag.to] ?? null);
    },
    onPointerCancel: () => {
      press.current = null;
      setDrag(null);
    },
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
