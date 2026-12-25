import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import type { PreparedChange, SettingsEdit } from '../../../domain/settings.ts';

export const KEY = 'assistant-monitoring';

/** Query parameter that brings back, after the sign-in, the confirmation that asked for it. */
export const CONFIRMED_PARAM = 'confirmed';

/** `enabled: false` only looks at what is already loaded: each read of the use enters the audit trail. */
export function useMonthUsage({ enabled = true }: { readonly enabled?: boolean } = {}) {
  const { usage } = useAssistantMonitoring();
  return useInfiniteQuery({
    queryKey: [KEY, 'usage'],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) => usage.month({ cursor: pageParam ?? undefined, signal }),
    getNextPageParam: (page) => page.nextCursor,
    enabled,
  });
}

export function useSettings() {
  const { settings } = useAssistantMonitoring();
  return useQuery({ queryKey: [KEY, 'settings'], queryFn: ({ signal }) => settings.current({ signal }) });
}

export function useControls() {
  const { controls } = useAssistantMonitoring();
  return useQuery({ queryKey: [KEY, 'controls'], queryFn: ({ signal }) => controls.current({ signal }) });
}

export function useSettingChanges() {
  const { settings } = useAssistantMonitoring();
  return useInfiniteQuery({
    queryKey: [KEY, 'changes'],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) => settings.changes({ cursor: pageParam ?? undefined, signal }),
    getNextPageParam: (page) => page.nextCursor,
  });
}

/** A new cap also moves families in and out of it, so the month is read again too. */
function useRefresh() {
  const queries = useQueryClient();
  return () => queries.invalidateQueries({ queryKey: [KEY] });
}

export function usePrepareChange() {
  const { changeSettings } = useAssistantMonitoring();
  return useMutation({ mutationFn: (edit: SettingsEdit) => changeSettings.prepare(edit) });
}

/** Resolves to `true` when the change was made; `false` when the page is leaving for the sign-in it needs. */
export function useConfirmChange(returnTo: string) {
  const { changeSettings } = useAssistantMonitoring();
  const provider = useSessionProvider();
  const { session } = useSession();
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async (change: PreparedChange) => {
      const outcome = await changeSettings.confirm(change);
      if (outcome.status === 'done') return true;
      const email = session?.user.email;
      await provider.signIn({ returnTo: `${returnTo}?${CONFIRMED_PARAM}=${outcome.confirmationId}`, reauthenticate: true, ...(email ? { loginHint: email } : {}) });
      return false;
    },
    onSettled: refresh,
  });
}

/** Executes the change that waited for the sign-in the operator has just made. */
export function useResumeChange() {
  const { changeSettings } = useAssistantMonitoring();
  const refresh = useRefresh();
  const { mutateAsync } = useMutation({ mutationFn: changeSettings.resume, onSettled: refresh });
  return { waiting: changeSettings.waiting, resume: mutateAsync };
}
