import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useOperatorAccessDependencies } from '../../../di/operator-access-dependencies.tsx';
import type { ApprovalOutcome } from '../../../domain/action-request.ts';

const keyOf = (id: string) => ['action-request', id] as const;

export function useActionRequest(id: string) {
  const { actionRequests } = useOperatorAccessDependencies();
  return useQuery({ queryKey: keyOf(id), queryFn: ({ signal }) => actionRequests.find(id, { signal }) });
}

/** Approves the action; when it needs the passkey, leaves for the managed login and finishes on the way back to `returnTo`. */
export function useApproveAction(id: string, returnTo: string) {
  const { approvals } = useOperatorAccessDependencies();
  const provider = useSessionProvider();
  const { session } = useSession();
  const queries = useQueryClient();
  const settled = { onSettled: () => queries.invalidateQueries({ queryKey: keyOf(id) }) };
  const approve = useMutation({
    mutationFn: async (): Promise<ApprovalOutcome> => {
      const outcome = await approvals.approve(id);
      if (outcome === 'sign-in-needed') {
        const email = session?.user.email;
        await provider.signIn({ returnTo, reauthenticate: true, ...(email ? { loginHint: email } : {}) });
      }
      return outcome;
    },
    ...settled,
  });
  const resume = useMutation({ mutationFn: (finished: Promise<ApprovalOutcome>) => finished, ...settled });

  // React may repeat the effect: the arrival from the sign-in is handled once.
  const handled = useRef<string | null>(null);
  const { mutate } = resume;
  useEffect(() => {
    if (handled.current === id) return;
    handled.current = id;
    const finished = approvals.resume(id);
    if (finished) mutate(finished);
  }, [approvals, id, mutate]);

  return {
    approve: () => {
      resume.reset();
      approve.mutate();
    },
    outcome: approve.data ?? resume.data,
    // Still leaving for the sign-in counts as busy.
    isBusy: approve.isPending || resume.isPending || approve.data === 'sign-in-needed',
    // Asking for the passkey again right after it was used could go round in circles.
    isFailed: approve.isError || resume.isError || (resume.data === 'sign-in-needed' && !approve.data),
  };
}
