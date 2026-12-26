// The operator's own passkeys (RF-BKO-ACESSO-008, DEC-1414). Registering one happens in the managed login, which tells nobody:
// the trail gets it when the dashboard shows one more than before.
import { isTestOperator, type AuditWriter, type Caller, type Clock, type IdGenerator, type Session, type TwoStepCommand } from '@mfp/admin-kit/core';
import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import type { ActivityStore, AdminLock, OwnPasskeys, Passkey } from '../ports/backoffice.ts';

export interface PasskeyDeps {
  readonly passkeys: OwnPasskeys;
  readonly activity: ActivityStore;
  readonly adminLock: AdminLock;
  readonly clock: Clock;
}

/** Name of the record in the trail. It is not an operation of the API. */
const ADDED = 'AdminAddMyPasskey';

export const listMyPasskeys =
  ({ passkeys }: PasskeyDeps) =>
  async (accessToken: string) => ({
    items: (await passkeys.list(accessToken)).map(({ id, name, createdAt }) => ({ passkeyId: id, name, createdAt: createdAt.toISOString() })),
  });

export interface RemoveMyPasskey {
  readonly passkeyId: string;
}

export const removeMyPasskey = ({ passkeys, activity, adminLock, clock }: PasskeyDeps): TwoStepCommand<RemoveMyPasskey, Record<string, never>> => {
  const gone = (): NotFoundError => new NotFoundError('Esta passkey não existe mais.', 'passkey_not_found');
  const removable = async (accessToken: string, id: string): Promise<{ readonly passkey: Passkey; readonly left: number }> => {
    const own = await passkeys.list(accessToken);
    const passkey = own.find((p) => p.id === id);
    if (!passkey) throw gone();
    if (own.length === 1) throw new ConflictError('Esta é a sua única passkey. Cadastre outra antes.', 'last_passkey');
    return { passkey, left: own.length - 1 };
  };
  return {
    async preview({ passkeyId }, { operator }, { accessToken }: Caller) {
      const { passkey } = await removable(accessToken, passkeyId);
      return { effect: `A passkey ${passkey.name} deixa de abrir o backoffice agora.`, target: { type: 'operator', id: operator.operatorId, label: operator.name } };
    },
    execute: ({ passkeyId }, { operator }, { accessToken }) =>
      // Two removals at once could otherwise leave none.
      adminLock.run(async () => {
        const { passkey, left } = await removable(accessToken, passkeyId);
        if (!(await passkeys.remove(accessToken, passkeyId))) throw gone();
        await activity.note(operator.operatorId, { lastAccessAt: clock.now(), passkeys: left });
        return { result: {}, changes: [{ field: 'passkey', before: passkey.name }] };
      }),
  };
};

export interface NoteAccessDeps {
  readonly activity: ActivityStore;
  readonly trail: AuditWriter;
  readonly ids: IdGenerator;
}

/** Notes the access and how many passkeys there are; each one more than before goes to the trail (RN-BKO-ACESSO-009). */
export const noteAccess = async ({ activity, trail, ids }: NoteAccessDeps, { operator, channel, clientId }: Session, own: ReadonlyArray<Passkey>, at: Date, correlationId: string): Promise<void> => {
  const { operatorId, roles, email } = operator;
  const before = await activity.note(operatorId, { lastAccessAt: at, passkeys: own.length });
  try {
    for (const { name } of own.slice(0, Math.max(0, own.length - before))) {
      await trail.append({
        id: ids.next(), at, operatorId, roles, channel, clientId, correlationId,
        operation: ADDED,
        result: 'done',
        changes: [{ field: 'passkey', after: name }],
        ...(isTestOperator(email) ? { test: true as const } : {}),
      });
    }
  } catch (error) {
    // The next access finds it again.
    await activity.note(operatorId, { lastAccessAt: at, passkeys: before });
    throw error;
  }
};
