import { isTestOperator, type Clock, type ConnectionStore, type Effect, type Operator, type OperatorRole, type Session, type TwoStepCommand } from '@mfp/admin-kit/core';
import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import { assertAdminRemains, assertRoomForTestOperator, inviteExpiresAt } from '../domain/operator.ts';
import type { ActivityStore, AdminLock, OperatorDirectory, OperatorReader } from '../ports/backoffice.ts';
import { assertSameGroup, teamOf } from './team.ts';

export interface CommandDeps {
  readonly operators: OperatorDirectory;
  readonly adminLock: AdminLock;
  readonly activity: Pick<ActivityStore, 'forgetPasskeys'>;
  readonly connections: ConnectionStore;
  readonly clock: Clock;
}

const ROLE_NAMES: Readonly<Record<OperatorRole, string>> = {
  'platform-admin': 'Administrador da plataforma',
  support: 'Suporte',
  'catalog-curator': 'Curador de catálogo',
  'read-only': 'Leitura',
};
const namesOf = (roles: ReadonlyArray<OperatorRole>): string => roles.map((role) => ROLE_NAMES[role]).join(', ');
const targetOf = (operator: Operator): Effect['target'] => ({ type: 'operator', id: operator.operatorId, label: operator.name });

type Team = Pick<OperatorReader, 'find' | 'list'>;

const existing = async (operators: Team, operatorId: string): Promise<Operator> => {
  const operator = await operators.find(operatorId);
  // Cognito also finds an account by its e-mail or, after a reset, by its new `sub`. Only the `operatorId` names an operator:
  // the rule of the last administrator compares it.
  if (operator?.operatorId !== operatorId) throw new NotFoundError('Operador não encontrado.', 'operator_not_found');
  return operator;
};

const notDeactivated = (operator: Operator): Operator => {
  if (operator.status === 'deactivated') throw new ConflictError('O operador está desativado.', 'operator_deactivated');
  return operator;
};

const alreadyOperator = (): ConflictError => new ConflictError('Este e-mail já é de um operador.', 'operator_already_exists');

/** Cognito ends the renewal of the sessions, and this ends the tokens already issued (RN-BKO-MCP-007). */
const cutClients = ({ connections, clock }: Pick<CommandDeps, 'connections' | 'clock'>, operatorId: string): Promise<number> => connections.revokeAll(operatorId, clock.now());

export interface InviteOperator {
  readonly email: string;
  readonly name: string;
  readonly roles: ReadonlyArray<OperatorRole>;
}

export interface InvitedOperator {
  readonly operatorId: string;
  readonly inviteExpiresAt: string;
}

/** Inviting a deactivated operator again is how it comes back (states of the operator, DEC-1018). */
export const inviteOperator = ({ operators, activity }: CommandDeps): TwoStepCommand<InviteOperator, InvitedOperator> => {
  const returning = async (email: string, session: Session): Promise<Operator | undefined> => {
    assertSameGroup(email, session);
    const team = await teamOf(operators, session).list();
    const operator = team.find((o) => o.email.toLowerCase() === email.toLowerCase());
    if (operator && operator.status !== 'deactivated') throw alreadyOperator();
    if (!operator && isTestOperator(email)) assertRoomForTestOperator(team.length);
    return operator;
  };
  return {
    async preview({ email, name, roles }, session) {
      const operator = await returning(email, session);
      const invited = `${name} recebe por e-mail um convite válido por 72 horas, com o papel ${namesOf(roles)}.`;
      return operator
        ? { effect: `${invited} A conta desativada volta, com o mesmo histórico.`, target: { type: 'operator', id: operator.operatorId, label: name } }
        : { effect: invited, target: { type: 'operator', id: 'new', label: name } };
    },
    async execute({ email, name, roles }, session) {
      const invitation = { email: email.toLowerCase(), name, roles };
      const deactivated = await returning(email, session);
      const operator = await (deactivated ? operators.reactivate(deactivated, invitation) : operators.invite(invitation));
      if (deactivated) await activity.forgetPasskeys(operator.operatorId);
      return { result: { operatorId: operator.operatorId, inviteExpiresAt: inviteExpiresAt(operator.invitedAt as Date).toISOString() } };
    },
  };
};

export interface ChangeOperatorRoles {
  readonly operatorId: string;
  readonly roles: ReadonlyArray<OperatorRole>;
}

export interface ChangedRoles {
  readonly previous: ReadonlyArray<OperatorRole>;
  readonly current: ReadonlyArray<OperatorRole>;
}

export const changeOperatorRoles = ({ operators, adminLock }: CommandDeps): TwoStepCommand<ChangeOperatorRoles, ChangedRoles> => {
  const check = async ({ operatorId, roles }: ChangeOperatorRoles, session: Session): Promise<Operator> => {
    const team = teamOf(operators, session);
    const operator = notDeactivated(await existing(team, operatorId));
    if (operator.roles.includes('platform-admin') && !roles.includes('platform-admin')) assertAdminRemains(await team.list(), operatorId);
    return operator;
  };
  return {
    async preview(body, session) {
      const operator = await check(body, session);
      return { effect: `${operator.name} passa a ter o papel ${namesOf(body.roles)}. Vale na próxima chamada, em todos os canais.`, target: targetOf(operator) };
    },
    execute: (body, session) =>
      adminLock.run(async () => {
        const operator = await check(body, session);
        await operators.setRoles(operator, body.roles);
        const [previous, current] = [operator.roles, body.roles];
        return { result: { previous, current }, changes: [{ field: 'roles', before: previous, after: current }] };
      }),
  };
};

export interface OperatorTarget {
  readonly operatorId: string;
}

/** An action that leaves the operator without access: refused for the last active administrator. */
const leaving = async (operators: Team, operatorId: string): Promise<Operator> => {
  const operator = await existing(operators, operatorId);
  if (operator.status === 'active' && operator.roles.includes('platform-admin')) assertAdminRemains(await operators.list(), operatorId);
  return operator;
};

export const deactivateOperator = ({ operators, adminLock, ...clients }: CommandDeps): TwoStepCommand<OperatorTarget> => ({
  async preview({ operatorId }, session) {
    const operator = await leaving(teamOf(operators, session), operatorId);
    return { effect: `As sessões de ${operator.name} no painel, na API e no MCP terminam agora. O histórico na trilha continua.`, target: targetOf(operator) };
  },
  execute: ({ operatorId }, session) =>
    adminLock.run(async () => {
      await operators.deactivate(await leaving(teamOf(operators, session), operatorId));
      return { result: { revokedClients: await cutClients(clients, operatorId) } };
    }),
});

export const resetOperatorFactors = ({ operators, adminLock, activity, ...clients }: CommandDeps): TwoStepCommand<OperatorTarget> => ({
  async preview({ operatorId }, session) {
    const operator = notDeactivated(await leaving(teamOf(operators, session), operatorId));
    return { effect: `${operator.name} perde a passkey e o autenticador atuais e recebe um convite novo, válido por 72 horas.`, target: targetOf(operator) };
  },
  execute: ({ operatorId }, session) =>
    adminLock.run(async () => {
      const operator = await operators.resetFactors(notDeactivated(await leaving(teamOf(operators, session), operatorId)));
      await cutClients(clients, operatorId);
      // The new account can sign in with the password and the code: the old count would let its AI client in without a passkey (DEC-1210).
      await activity.forgetPasskeys(operatorId);
      return { result: { inviteExpiresAt: inviteExpiresAt(operator.invitedAt as Date).toISOString() } };
    }),
});

export const signOutEverywhere = ({ operators, ...clients }: CommandDeps): TwoStepCommand<unknown> => ({
  preview: (_body, { operator }) =>
    Promise.resolve({ effect: 'Você sai de todos os aparelhos e clientes e precisa entrar de novo em cada um.', target: targetOf(operator) }),
  async execute(_body, { operator }) {
    await operators.signOutEverywhere(operator);
    return { result: { revokedClients: await cutClients(clients, operator.operatorId) } };
  },
});
