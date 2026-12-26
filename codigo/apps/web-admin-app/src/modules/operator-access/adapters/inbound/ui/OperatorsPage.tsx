import { Button, Card, EmptyState, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import type { OperatorRole } from '../../../domain/operator.ts';
import { ActionRefusal } from '../../../domain/sensitive-action.ts';
import type { TeamAction } from '../../../domain/team.ts';
import { ClientsPanel } from './ClientsPanel.tsx';
import './operators.css';
import { TeamActionDialog, type TeamRequest } from './TeamActionDialog.tsx';
import { TeamTable } from './TeamTable.tsx';
import { roleName, roleNames, t } from './texts.ts';
import { useConfirmTeamAction, useTeam } from './use-operator-team.ts';

const TAB_PARAM = 'tab';
const TABS = ['people', 'clients'] as const;

const doneText = (action: TeamAction): string => {
  switch (action.type) {
    case 'invite':
      return t.opsTeam.inviteDone(action.email);
    case 'change-roles':
      return t.opsTeam.roleChanged(action.name, roleNames(action.roles));
    case 'reset-factors':
      return t.opsTeam.resetDone(action.name);
    case 'deactivate':
      return t.opsTeam.deactivated(action.name);
  }
};

const failureText = (error: unknown): string => {
  switch (error instanceof ActionRefusal ? error.reason : 'not-done') {
    case 'last-admin':
      return t.opsTeam.lastAdmin;
    case 'already-operator':
      return t.opsTeam.alreadyOperator;
    case 'role-not-allowed':
      return t.ops.notAllowed;
    case 'outcome-unknown':
      return t.opsTeam.outcomeUnknown;
    default:
      return t.ops.actionFailed;
  }
};

function RolesCard() {
  const can: readonly (readonly [OperatorRole, string])[] = [
    ['platform-admin', t.opsTeam.canAdmin],
    ['support', t.opsTeam.canSupport],
    ['catalog-curator', t.opsTeam.canCurator],
    ['read-only', t.opsTeam.canRead],
  ];
  return (
    <Card titleAs="h2" title={t.opsTeam.rolesTitle} className="admin-team__card">
      <div className="mfp-data-table__wrap">
        <table className="mfp-data-table mfp-data-table--compact">
          <thead>
            <tr>
              <th scope="col">{t.opsTeam.role}</th>
              <th scope="col">{t.opsTeam.can}</th>
            </tr>
          </thead>
          <tbody>
            {can.map(([role, text]) => (
              <tr key={role}>
                <td>{roleName(role)}</td>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/** RF-BKO-ACESSO-006 and -008: who has access to the backoffice. The clients tab is RF-BKO-MCP-007. */
export function OperatorsPage() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const team = useTeam();
  const notify = useSnackbar();
  const [request, setRequest] = useState<TeamRequest | null>(null);
  const [changed, setChanged] = useState<string | null>(null);
  const tab = params.get(TAB_PARAM) === 'clients' ? 'clients' : 'people';

  const done = (action: TeamAction) => {
    setChanged(action.type === 'invite' ? null : action.memberId);
    notify({ text: doneText(action) });
  };
  const confirm = useConfirmTeamAction({
    returnTo: pathname,
    onResumed: done,
    onResumeFailed: (error) => notify({ text: failureText(error), tone: 'error', duration: 0 }),
  });

  const open = (next: TeamRequest) => {
    confirm.reset();
    setRequest(next);
  };
  const run = (action: TeamAction) =>
    confirm.mutate(action, {
      onSuccess: (made) => {
        if (!made) return;
        setRequest(null);
        done(action);
      },
    });

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="mfp-top-bar__overline">{t.opsTeam.overline}</p>
          <h1 className="mfp-text-h1">{t.ops.operators}</h1>
        </div>
        <Button onClick={() => open({ type: 'invite' })}>{t.opsTeam.invite}</Button>
      </header>
      <div className="mfp-tabs" role="tablist">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            className="mfp-tabs__tab"
            role="tab"
            id={`operators-${name}-tab`}
            aria-selected={tab === name}
            aria-controls="operators-panel"
            onClick={() => setParams(name === 'people' ? {} : { [TAB_PARAM]: name }, { replace: true })}
          >
            {t.opsTeam[name]}
          </button>
        ))}
      </div>
      <div className="admin-team" id="operators-panel" role="tabpanel" aria-labelledby={`operators-${tab}-tab`}>
        {tab === 'clients' ? (
          <ClientsPanel />
        ) : (
          <>
            {team.data ? (
              <TeamTable members={team.data} selected={request && request.type !== 'invite' ? request.member.id : changed} onRequest={open} />
            ) : team.isError ? (
              <EmptyState
                role="alert"
                tone="danger"
                title={t.ops.loadError}
                actions={
                  <Button busy={team.isFetching} onClick={() => void team.refetch()}>
                    {t.ops.retry}
                  </Button>
                }
              />
            ) : null}
            <RolesCard />
          </>
        )}
      </div>
      {request ? (
        <TeamActionDialog
          key={request.type === 'invite' ? 'invite' : `${request.type}:${request.member.id}`}
          request={request}
          busy={confirm.isPending || confirm.data === false}
          error={confirm.error ? failureText(confirm.error) : null}
          onConfirm={run}
          onClose={() => setRequest(null)}
        />
      ) : null}
    </>
  );
}
