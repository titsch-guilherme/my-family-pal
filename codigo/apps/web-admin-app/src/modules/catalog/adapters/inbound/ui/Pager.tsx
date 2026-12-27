import { Button } from '@mfp/ui';
import { useState, type ReactNode } from 'react';
import { t } from './texts.ts';

export interface Pages {
  /** Of the page that is open; the first one has none. */
  readonly cursor: string | undefined;
  /** From 1. */
  readonly number: number;
  readonly previous: () => void;
  readonly open: (cursor: string) => void;
  readonly restart: () => void;
}

/** The API only goes forward: the way back is what was already open. */
export function usePages(): Pages {
  const [cursors, setCursors] = useState<readonly (string | undefined)[]>([undefined]);
  return {
    cursor: cursors.at(-1),
    number: cursors.length,
    previous: () => setCursors(cursors.slice(0, -1)),
    open: (cursor) => setCursors([...cursors, cursor]),
    restart: () => setCursors([undefined]),
  };
}

export function Pager(props: { readonly pages: Pages; readonly next: string | null | undefined; readonly loading: boolean; readonly children?: ReactNode }) {
  const { pages, next, loading, children } = props;
  return (
    <div className={children ? 'mfp-data-table__footer' : 'mfp-data-table__footer admin-catalog__row--end'}>
      {children}
      <div className="admin-catalog__row">
        <Button variant="text" size="sm" disabled={pages.number === 1 || loading} onClick={pages.previous}>
          {t.ops.previousPage}
        </Button>
        <Button variant="text" size="sm" disabled={!next || loading} onClick={() => next && pages.open(next)}>
          {t.ops.nextPage}
        </Button>
      </div>
    </div>
  );
}
