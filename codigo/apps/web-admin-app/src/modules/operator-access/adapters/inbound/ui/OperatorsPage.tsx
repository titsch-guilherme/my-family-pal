import { Button, Card, EmptyState, useSnackbar } from '@mfp/ui';
import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import type { OperatorRole } from '../../../domain/operator.ts';
import { TeamRefusal, type TeamAction } from '../../../domain/team.ts';
import './operators.css';
import { TeamActionDialog, type TeamRequest } from './TeamActionDialog.tsx';
import { TeamTable } from './TeamTable.tsx';
import { roleName, roleNames, t } from './texts.ts';
import { CONFIRMED_PARAM, useConfirmTeamAction, useResumeTeamAction, useTeam } from './use-operator-team.ts';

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
  switch (error instanceof TeamRefusal ? error.reason : 'not-done') {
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

/** RF-BKO-ACESSO-006 and -008: who has access to the backoffice. The tab of the MCP and API clients comes with the MCP server. */
export function OperatorsPage() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const team = useTeam();
  const confirm = useConfirmTeamAction(pathname);
  const { waiting, resume } = useResumeTeamAction();
  const notify = useSnackbar();
  const [request, setRequest] = useState<TeamRequest | null>(null);
  const [changed, setChanged] = useState<string | null>(null);
  const confirmed = params.get(CONFIRMED_PARAM);

  const done = (action: TeamAction) => {
    setChanged(action.type === 'invite' ? null : action.memberId);
    notify({ text: doneText(action) });
  };

  useEffect(() => {
    // `waiting` forgets the action as it reads it, so it runs once even when React repeats the effect.
    const action = waiting(confirmed);
    if (!confirmed) return;
    setParams({}, { replace: true });
    if (action) {
      resume({ action, confirmationId: confirmed }).then(
        () => done(action),
        (error: unknown) => notify({ text: failureText(error), tone: 'error', duration: 0 }),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the arrival from the sign-in matters
  }, [confirmed]);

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
        <button type="button" className="mfp-tabs__tab" role="tab" id="operators-people-tab" aria-selected aria-controls="operators-people">
          {t.opsTeam.people}
        </button>
      </div>
      <div className="admin-team" id="operators-people" role="tabpanel" aria-labelledby="operators-people-tab">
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
