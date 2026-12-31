// Reading the stars and the rewards, and running what changes them.

import { useOnlineStatus, useSnackbar } from '@mfp/ui';
import { newIdempotencyKey } from '@mfp/web-networking';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import type { BoardContext } from '../../../domain/board.ts';
import { TaskRefusedError, type TasksGateway } from '../../../domain/tasks-gateway.ts';
import { t } from './texts.ts';
import { keys, REFRESH_EVERY_MS } from './use-board.ts';
import { useTaskCommand } from './use-task-form.ts';

/** The balances and the history of a member, a page at a time. */
export function useStars(context: BoardContext | null | undefined, memberId: string) {
  const { gateway } = useTasksDependencies();
  const familyId = context?.familyId ?? '';
  return useInfiniteQuery({
    queryKey: keys.stars(familyId, memberId),
    queryFn: ({ signal, pageParam }) => gateway.getStars({ familyId, memberId, ...(pageParam ? { nextToken: pageParam } : {}) }, { signal }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextToken,
    enabled: familyId !== '',
    staleTime: 0,
    // With the requests, which are read as often: one answered elsewhere leaves the list and the held stars together.
    refetchInterval: REFRESH_EVERY_MS,
  });
}

/** The balances of whoever the person may see. */
export function useBalances(context: BoardContext | null | undefined) {
  const { gateway } = useTasksDependencies();
  const familyId = context?.familyId ?? '';
  return useQuery({ queryKey: keys.stars(familyId, ''), queryFn: ({ signal }) => gateway.getStars({ familyId }, { signal }), enabled: familyId !== '', staleTime: 0, refetchInterval: REFRESH_EVERY_MS });
}

/** The rewards and their requests. `null` reads nothing: on the board only an adult answers requests. */
export function useRewards(context: BoardContext | null | undefined) {
  const { gateway } = useTasksDependencies();
  const familyId = context?.familyId ?? '';
  // A request shows on the other devices as soon as the tasks do (RNF-DESEMP-011).
  return useQuery({ queryKey: keys.rewards(familyId), queryFn: ({ signal }) => gateway.listRewards({ familyId }, { signal }), enabled: familyId !== '', staleTime: 0, refetchInterval: REFRESH_EVERY_MS });
}

interface Running<T> {
  readonly command: (gateway: TasksGateway, familyId: string) => Promise<T>;
  readonly onDone: (answer: T) => void;
  /** Returns whether it has said what happened; otherwise the message of a failure shows. */
  readonly onRefused?: (refusal: TaskRefusedError) => boolean;
}

/** One command at a time, only with a connection; a refusal reads everything again, because the screen was behind. */
export function useStarsCommand(context: BoardContext) {
  const command = useTaskCommand(context);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const run = <T>({ command: send, onDone, onRefused }: Running<T>) => {
    if (!online) return snackbar({ text: t.data.offlineAction });
    if (command.isPending) return undefined;
    let done: () => void = () => {};
    return command.mutate(
      async (gateway, familyId) => {
        const answer = await send(gateway, familyId);
        done = () => onDone(answer);
      },
      {
        onSuccess: () => done(),
        onError: (error) => {
          if (error instanceof TaskRefusedError) command.readAgain();
          if (!(error instanceof TaskRefusedError && onRefused?.(error))) snackbar({ text: t.common.network });
        },
      },
    );
  };
  // The same wish has the same key for as long as its dialog is open; another amount or cost is another wish.
  const last = useRef({ wish: '', key: '' });
  const attemptOf = (...wish: ReadonlyArray<string | number>): string => {
    const asked = JSON.stringify(wish);
    if (last.current.wish !== asked) last.current = { wish: asked, key: newIdempotencyKey() };
    return last.current.key;
  };
  return { run, attemptOf, isPending: command.isPending } as const;
}
