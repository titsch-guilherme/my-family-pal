import { Badge, Button, EmptyState, Field } from '@mfp/ui';
import { useEffect, useState } from 'react';
import { PAGE_SIZE, type CatalogFilter, type ItemSummary } from '../../../domain/base-catalog.ts';
import { CATEGORIES } from '../../../domain/reference-names.generated.ts';
import { ItemCard } from './ItemCard.tsx';
import { ItemHistory } from './ItemHistory.tsx';
import { LoadFailed } from './LoadFailed.tsx';
import { Pager, usePages } from './Pager.tsx';
import { nameIn, numberText, originName, t } from './texts.ts';
import { useCatalogItem, useCatalogSearch } from './use-base-catalog.ts';

/** Each search is an event of the audit trail: it waits for the operator to stop typing. */
const TYPING_MS = 500;
/** The contract takes no shorter term. */
const TERM_MIN = 2;

const situation = ({ status, verified }: ItemSummary) => {
  if (status === 'inactive') return <Badge tone="warning">{t.ops.statusDeactivated}</Badge>;
  return verified ? <Badge tone="success">{t.opsCatalog.verified}</Badge> : <Badge>{t.ops.statusActive}</Badge>;
};

const underName = ({ id, barcode, state }: ItemSummary): string => (state === 'liquid' ? t.opsCatalog.per100ml(barcode ?? id) : (barcode ?? id));

function ItemTable(props: { readonly caption: string; readonly items: readonly ItemSummary[]; readonly selected: string | undefined; readonly onSelect: (id: string) => void }) {
  return (
    <div className="mfp-data-table__wrap">
      <table className="mfp-data-table">
        <caption aria-live="polite">{props.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.ops.item}</th>
            <th scope="col">{t.opsCatalog.category}</th>
            <th scope="col">{t.opsCatalog.origin}</th>
            <th scope="col" className="mfp-data-table__num">
              {t.opsCatalog.kcalPer100}
            </th>
            <th scope="col">{t.ops.status}</th>
          </tr>
        </thead>
        <tbody>
          {props.items.map((item) => (
            <tr key={item.id} aria-selected={item.id === props.selected}>
              <td>
                <Button variant="text" size="sm" className="admin-catalog__item" onClick={() => props.onSelect(item.id)}>
                  {item.name}
                </Button>
                <br />
                <span className="mfp-data-table__muted">{underName(item)}</span>
              </td>
              <td>{nameIn(CATEGORIES, item.category)}</td>
              <td>{originName(item.origin)}</td>
              <td className="mfp-data-table__num">{item.kcalPer100 === null ? '—' : numberText(item.kcalPer100)}</td>
              <td>{situation(item)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SelectedItem({ itemId }: { readonly itemId: string }) {
  const record = useCatalogItem(itemId);
  if (record.data) {
    return (
      <>
        <ItemCard key={itemId} item={record.data.item} />
        <ItemHistory {...record.data} />
      </>
    );
  }
  return record.isError ? <LoadFailed query={record} /> : null;
}

/** RF-BKO-CATBASE-001. `onFilter` tells the page what its export takes. */
export function ItemsTab({ filter, onFilter }: { readonly filter: CatalogFilter; readonly onFilter: (filter: CatalogFilter) => void }) {
  const [typed, setTyped] = useState(filter.term ?? '');
  const pages = usePages();
  const [picked, setPicked] = useState<string>();

  const apply = (next: CatalogFilter) => {
    pages.restart();
    setPicked(undefined);
    onFilter(next);
  };
  /** A chip that is on goes off; it takes the place of the other values of its field. */
  const chip = <K extends 'status' | 'verified' | 'origin'>(field: K, value: NonNullable<CatalogFilter[K]>, label: string) => {
    const { [field]: current, ...rest } = filter;
    return (
      <button type="button" className="mfp-chip" aria-pressed={current === value} onClick={() => apply(current === value ? rest : { ...rest, [field]: value })}>
        {label}
      </button>
    );
  };
  const search = () => {
    const { term, ...rest } = filter;
    const wanted = typed.trim();
    if (wanted === (term ?? '') || (wanted !== '' && wanted.length < TERM_MIN)) return;
    apply(wanted ? { ...rest, term: wanted } : rest);
  };
  useEffect(() => {
    const waiting = setTimeout(search, TYPING_MS);
    return () => clearTimeout(waiting);
    // A chip pressed meanwhile starts the wait again: the search must take it.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `search` is made of these two
  }, [typed, filter]);

  const found = useCatalogSearch(filter, pages.cursor);
  const { data } = found;
  const selected = data?.items.find(({ id }) => id === picked)?.id ?? data?.items[0]?.id;
  const total = data ? numberText(data.total) : '';

  return (
    <>
      <form
        className="admin-catalog__search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          search();
        }}
      >
        <Field type="search" label={t.opsCatalog.searchField} maxLength={120} autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </form>
      <div className="admin-catalog__row" role="group" aria-label={t.ops.filters}>
        {chip('status', 'active', t.opsCatalog.filterActive)}
        {chip('status', 'inactive', t.opsCatalog.filterDeactivated)}
        {chip('verified', true, t.opsCatalog.filterVerified)}
        {chip('verified', false, t.opsCatalog.filterUnverified)}
        {chip('origin', 'usda', t.opsCatalog.originUsda)}
        {chip('origin', 'open-food-facts', t.opsCatalog.originOff)}
      </div>
      {data && data.items.length > 0 ? (
        <div className="admin-catalog__grid" aria-busy={found.isPlaceholderData}>
          <div className="admin-catalog__column">
            <ItemTable caption={filter.term ? t.opsCatalog.found(total, filter.term) : t.opsCatalog.overline(total)} items={data.items} selected={selected} onSelect={setPicked} />
            <Pager pages={pages} next={data.nextCursor} loading={found.isPlaceholderData}>
              <span>
                {t.ops.page(numberText(pages.number), numberText(Math.max(1, Math.ceil(data.total / PAGE_SIZE))))} · {t.ops.perPage(numberText(PAGE_SIZE))}
              </span>
            </Pager>
          </div>
          <div className="admin-catalog__column">{selected ? <SelectedItem itemId={selected} /> : null}</div>
        </div>
      ) : data ? (
        <EmptyState title={t.opsCatalog.noResults} body={t.opsCatalog.noResultsBody} />
      ) : found.isError ? (
        <LoadFailed query={found} />
      ) : null}
    </>
  );
}
