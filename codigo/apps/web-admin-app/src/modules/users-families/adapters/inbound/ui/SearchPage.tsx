import { Banner, Button, Chip, EmptyState, Field } from '@mfp/ui';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useUsersFamiliesHost } from '../../../di/users-families-host.tsx';
import { MIN_TERM_LENGTH, pastedFamily, SEARCH_FILTERS, searchableTerm, type AccountSearch, type SearchFilter } from '../../../domain/account-search.ts';
import { AccountsTable } from './AccountsTable.tsx';
import { recordPath } from './paths.ts';
import { t } from './texts.ts';
import { useAccountSearch, useSubmittedSearch } from './use-account-search.tsx';
import './users-families.css';

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5" />
  </svg>
);

function Results(props: { readonly search: AccountSearch; readonly results: ReturnType<typeof useAccountSearch> }) {
  const { search, results } = props;
  const { reasons } = useUsersFamiliesHost();
  useEffect(() => {
    // The reason given for a family also opens the record of whoever is in it (RN-BKO-VISAO-002).
    for (const hit of results.data?.pages.flatMap((page) => page.hits) ?? []) if (hit.kind === 'user' && hit.familyId) reasons.share(hit.familyId, [hit.id]);
  }, [results.data, reasons]);
  if (!results.data) {
    if (!results.isError) return <p role="status" aria-busy="true" />;
    return (
      <EmptyState
        role="alert"
        tone="danger"
        title={t.ops.loadError}
        actions={
          <Button busy={results.isFetching} onClick={() => void results.refetch()}>
            {t.ops.retry}
          </Button>
        }
      />
    );
  }
  const { pages } = results.data;
  const hits = pages.flatMap((page) => page.hits);
  if (hits.length === 0) return <EmptyState role="status" title={t.opsSearch.noneTitle(search.term)} body={t.opsSearch.noneBody} />;
  // The API does not count the results: with more to come, the total is only a minimum.
  const more = results.hasNextPage ? '+' : '';
  return (
    <>
      <AccountsTable caption={t.opsSearch.results(`${hits.length}${more}`, search.term)} hits={hits} />
      <div className="mfp-data-table__footer">
        <span>{t.ops.page(String(pages.length), more ? `${pages.length + 1}${more}` : String(pages.length))}</span>
        <span>{t.opsSearch.audited}</span>
      </div>
      {results.isFetchNextPageError ? <Banner tone="danger">{t.ops.loadError}</Banner> : null}
      {more ? (
        <Button variant="outline" busy={results.isFetchingNextPage} onClick={() => void results.fetchNextPage()}>
          {t.foods.loadMore}
        </Button>
      ) : null}
    </>
  );
}

/** RF-BKO-VISAO-001. */
export function SearchPage() {
  const { readOnly } = useUsersFamiliesHost();
  const navigate = useNavigate();
  const [search, submit] = useSubmittedSearch();
  const [typed, setTyped] = useState(search?.term ?? '');
  const [filter, setFilter] = useState<SearchFilter>(search?.filter ?? 'all');
  const results = useAccountSearch(search);
  // Only a search made here goes to the record: coming back from it must not jump again.
  const justSubmitted = useRef(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const term = searchableTerm(typed);
    if (!term) return;
    justSubmitted.current = true;
    submit({ term, filter });
  };
  const choose = (next: SearchFilter) => {
    setFilter(next);
    if (search) submit({ ...search, filter: next });
  };

  const firstPage = results.data?.pages[0];
  useEffect(() => {
    if (!search || !firstPage || !justSubmitted.current) return;
    justSubmitted.current = false;
    const family = pastedFamily(search, firstPage);
    if (family) void navigate(recordPath(family));
  }, [search, firstPage, navigate]);

  const filterText: Record<SearchFilter, string> = { all: t.opsSearch.all, users: t.opsSearch.users, families: t.opsSearch.families, blocked: t.opsSearch.blocked };
  return (
    <>
      <header className="admin-head">
        <div>
          <p className="mfp-top-bar__overline">{t.opsSearch.title}</p>
          <h1 className="mfp-text-h1">{t.ops.search}</h1>
        </div>
      </header>
      <form className="admin-search" role="search" onSubmit={onSubmit}>
        <Field
          label={t.opsSearch.field}
          leading={<SearchIcon />}
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          required
          minLength={MIN_TERM_LENGTH}
          maxLength={254}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
      </form>
      <div className="admin-row" role="group" aria-label={t.ops.filters}>
        {SEARCH_FILTERS.map((option) => (
          <Chip key={option} selected={option === filter} onClick={() => choose(option)}>
            {filterText[option]}
          </Chip>
        ))}
      </div>
      {readOnly ? <Banner>{t.opsSearch.readOnly}</Banner> : null}
      {search ? <Results search={search} results={results} /> : <EmptyState title={t.opsSearch.emptyTitle} body={t.opsSearch.emptyBody} />}
    </>
  );
}
