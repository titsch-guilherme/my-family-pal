// Data and connection on the family screens (RF-APP-DADOS-001 to -004; prototype compartilhado/DadosEConexao).
// TanStack Query keeps the data of the tab in memory (RN-APP-DADOS-002), refetches in the background and again when
// the connection comes back; this hook turns the screen's queries into the shared states drawn by @mfp/ui.

import { DataStatus, formatDataTime, refetchSucceeded, useOnlineStatus, useScreenRefresh, useSnackbar } from '@mfp/ui';
import type { UseQueryResult } from '@tanstack/react-query';
import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { t } from './texts.ts';

export function useDataScreen(queries: readonly UseQueryResult<unknown>[]) {
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const loaded = queries.filter((q) => q.data !== undefined);
  const savedAt = loaded.length ? Math.max(...loaded.map((q) => q.dataUpdatedAt)) : 0;
  const time = savedAt ? formatDataTime(savedAt) : '';
  const refetch = useCallback(async () => refetchSucceeded(await Promise.all(queries.map((q) => (q.isEnabled === false ? undefined : q.refetch())))), [queries]);
  const onOffline = useCallback(() => snackbar({ text: t.data.offlinePull(time) }), [snackbar, time]);
  const { refresh, refreshing, announcement, failed } = useScreenRefresh({ refetch, online, onOffline, doneText: t.data.refreshed, failedText: t.data.refreshFailedShowing(time) });
  const background = queries.some((q) => q.isFetching && q.data !== undefined);
  // RN-APP-DADOS-005: actions that change family data need the connection; nothing is queued.
  const guard = useCallback(
    (action: () => void) => () => {
      if (online) action();
      else snackbar({ text: t.data.offlineAction });
    },
    [online, snackbar],
  );
  const status = (
    <DataStatus
      refreshing={refreshing || background}
      offlineText={!savedAt ? undefined : !online ? t.data.offlineShowing(time) : failed ? t.data.refreshFailedShowing(time) : undefined}
      refreshingLabel={t.data.refreshing}
      announcement={announcement}
    />
  );
  return { online, refresh, refreshing: refreshing || background, status, guard } as const;
}

const StatusContext = createContext<ReactNode>(null);

/** Gives the screen's data status to the views below (the member profiles draw it at the top of their Screen). */
export const DataStatusProvider = ({ status, children }: { readonly status: ReactNode; readonly children: ReactNode }) => (
  <StatusContext.Provider value={status}>{children}</StatusContext.Provider>
);

export const DataStatusSlot = () => <>{useContext(StatusContext)}</>;
