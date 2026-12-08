import { Button, EmptyState } from '@mfp/ui';
import { isHttpError } from '@mfp/web-networking';
import { initialsOf, type FamilyMember } from '../../../domain/family-member.ts';
import { useFamilyMembers } from './use-family-members.ts';

const ROLE_LABEL: Record<string, string> = { admin: 'Administrador', member: 'Membro' };

function MemberRow(props: { readonly member: FamilyMember; readonly tone: number }) {
  const { member } = props;
  const badge =
    member.status === 'pending'
      ? { label: 'Convite pendente', className: 'mfp-badge mfp-badge--warning' }
      : member.kind === 'dependent'
        ? { label: 'Dependente', className: 'mfp-badge mfp-badge--info' }
        : { label: ROLE_LABEL[member.role ?? 'member'] ?? 'Membro', className: member.role === 'admin' ? 'mfp-badge mfp-badge--success' : 'mfp-badge' };
  return (
    <li className="mfp-list-item">
      <span className="mfp-list-item__leading">
        <span className={`mfp-avatar mfp-avatar--tone-${props.tone}`} aria-hidden="true">
          {initialsOf(member.displayName)}
        </span>
      </span>
      <span className="mfp-list-item__content">
        <span className="mfp-list-item__title">{member.displayName}</span>
      </span>
      <span className="mfp-list-item__trailing">
        <span className={badge.className}>{badge.label}</span>
      </span>
    </li>
  );
}

export function FamilyMembersPage() {
  const { data, error, isPending, refetch } = useFamilyMembers();

  if (isPending) return <p role="status">Carregando membros…</p>;
  if (error) {
    const forbidden = isHttpError(error) && error.status === 403;
    return (
      <EmptyState
        role="alert"
        tone="danger"
        title={forbidden ? 'Você não tem acesso a esta família' : 'Não foi possível carregar os membros'}
        actions={forbidden ? undefined : <Button onClick={() => void refetch()}>Tentar de novo</Button>}
      />
    );
  }
  if (data.members.length === 0) {
    return <EmptyState title="Sua família ainda está vazia" body="Convide alguém para começar." />;
  }
  return (
    <section aria-labelledby="family-title" className="mfp-stack">
      <h1 id="family-title" className="mfp-text-h1">
        Família
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">
        {data.activeCount} {data.activeCount === 1 ? 'membro' : 'membros'}
        {data.pendingCount > 0 ? ` · ${data.pendingCount} convite pendente` : ''}
      </p>
      <ul className="mfp-list mfp-list--divided" aria-label="Membros da família">
        {data.members.map((member, index) => (
          <MemberRow key={member.id} member={member} tone={(index % 4) + 1} />
        ))}
      </ul>
    </section>
  );
}
