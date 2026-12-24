import { Button, EmptyState } from '@mfp/ui';
import { useSessionProvider } from '@mfp/web-auth/react';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, type ReactNode } from 'react';
import { useActivityLog, useOperatorAccess, useSessionWatch, type Operator } from '../modules/operator-access/index.ts';
import { AccessScreen } from './AccessScreen.tsx';
import { sessionNotice } from './session-notice.ts';
import { t } from './texts.ts';

const OperatorContext = createContext<Operator | null>(null);

export function useOperator(): Operator {
  const operator = useContext(OperatorContext);
  if (!operator) throw new Error('OperatorGate missing');
  return operator;
}

/** Ends the session in every tab of the dashboard; with `onlyHere`, in this one. */
export function useSignOut(): (options?: { readonly onlyHere: boolean }) => Promise<void> {
  const provider = useSessionProvider();
  const activity = useActivityLog();
  const queries = useQueryClient();
  return useCallback(async (options) => {
    if (!options?.onlyHere) activity.clear();
    await provider.signOut();
    // Nothing the operator read stays for the next session of this tab.
    queries.clear();
  }, [provider, activity, queries]);
}

/** Lets only an active operator in, and ends the session at its limits (RN-BKO-ACESSO-004). */
export function OperatorGate(props: { readonly children?: ReactNode }) {
  const { data: access, isError, refetch, isFetching } = useOperatorAccess();
  const signOut = useSignOut();
  const operator = access?.status === 'active' ? access.operator : undefined;
  const refused = access?.status === 'unauthenticated';

  useSessionWatch(operator?.sessionExpiresAt, (reason) => {
    if (reason === 'idle') sessionNotice.leaveIdle();
    // Signed out elsewhere: the record may already belong to a new sign-in, which must go on.
    void signOut({ onlyHere: reason === 'signed-out' });
  });
  useEffect(() => {
    if (refused) void signOut();
  }, [refused, signOut]);

  if (operator) return <OperatorContext.Provider value={operator}>{props.children}</OperatorContext.Provider>;
  if (access?.status === 'inactive') {
    return (
      <AccessScreen role="alert" title={t.opsLogin.noAccessTitle} body={t.opsLogin.noAccessBody}>
        <Button variant="text" block onClick={() => void signOut()}>
          {t.ops.signOut}
        </Button>
      </AccessScreen>
    );
  }
  if (isError) {
    return (
      <EmptyState
        role="alert"
        tone="danger"
        title={t.ops.loadError}
        actions={
          <Button busy={isFetching} onClick={() => void refetch()}>
            {t.ops.retry}
          </Button>
        }
      />
    );
  }
  return <p role="status">Verificando sua sessão…</p>;
}
