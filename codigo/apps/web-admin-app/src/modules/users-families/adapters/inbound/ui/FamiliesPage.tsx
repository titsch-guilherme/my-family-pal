import { Button, EmptyState } from '@mfp/ui';
import { isHttpError } from '@mfp/web-networking';
import { useState, type FormEvent } from 'react';
import { isBlocked, memberCountOf, type FamilyRecord } from '../../../domain/family-record.ts';
import { MIN_NAME_LENGTH, type SearchTermError } from '../../../domain/search-term.ts';
import { useSearchFamilies } from './use-search-families.ts';

const INVALID_MESSAGE: Record<SearchTermError, string> = {
  empty: 'Informe um e-mail, um identificador ou o nome da família.',
  'too-short': `Para buscar por nome, use pelo menos ${MIN_NAME_LENGTH} caracteres.`,
};

function FamilyRow(props: { readonly family: FamilyRecord }) {
  const { family } = props;
  return (
    <li className="mfp-list-item">
      <span className="mfp-list-item__content">
        <span className="mfp-list-item__title">{family.name}</span>
        <span className="mfp-list-item__subtitle">
          {family.id} · {memberCountOf(family)} membros ({family.dependentCount} dependentes) · {family.pendingInviteCount} convites pendentes
        </span>
      </span>
      <span className="mfp-list-item__trailing">
        <span className={isBlocked(family) ? 'mfp-badge mfp-badge--danger' : 'mfp-badge mfp-badge--success'}>
          {isBlocked(family) ? 'Bloqueada' : 'Ativa'}
        </span>
      </span>
    </li>
  );
}

export function FamiliesPage() {
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState<string | null>(null);
  const { data, error, isFetching, refetch } = useSearchFamilies(submitted);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(input);
  };

  return (
    <section aria-labelledby="families-title">
      <h1 id="families-title" className="mfp-text-title">
        Usuários e famílias
      </h1>
      <form onSubmit={onSubmit} role="search" className="mfp-field">
        <label className="mfp-field__label" htmlFor="family-search">
          Buscar família
        </label>
        <div className="mfp-field__control">
          <input
            id="family-search"
            className="mfp-field__input"
            type="search"
            autoComplete="off"
            placeholder="E-mail exato, identificador ou nome"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <Button type="submit" busy={isFetching}>
          Buscar
        </Button>
      </form>
      <p className="mfp-text-body mfp-text-secondary">Buscas e aberturas de ficha são registradas na trilha de auditoria.</p>

      {submitted === null ? null : error ? (
        <EmptyState
          role="alert"
          tone="danger"
          title={isHttpError(error) && error.status === 403 ? 'Você não tem permissão para esta busca' : 'Não foi possível buscar'}
          actions={<Button onClick={() => void refetch()}>Tentar de novo</Button>}
        />
      ) : !data ? (
        <p role="status">Buscando…</p>
      ) : data.status === 'invalid' ? (
        <p role="alert">{INVALID_MESSAGE[data.error]}</p>
      ) : data.families.length === 0 ? (
        <EmptyState title="Nenhuma família encontrada" body="Confira o termo; a busca por e-mail é exata." />
      ) : (
        <ul className="mfp-list" aria-label="Resultados da busca">
          {data.families.map((family) => (
            <FamilyRow key={family.id} family={family} />
          ))}
        </ul>
      )}
    </section>
  );
}
