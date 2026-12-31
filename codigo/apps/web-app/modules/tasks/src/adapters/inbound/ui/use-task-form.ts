// Reading a task to change it, and the commands that create, change and delete one.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useTasksDependencies } from '../../../di/tasks-dependencies.tsx';
import type { BoardContext } from '../../../domain/board.ts';
import type { TasksGateway } from '../../../domain/tasks-gateway.ts';
import { keys } from './use-board.ts';

/** The task as it is now: a form over an old copy would lose what somebody else changed (RN-TAR-QUADRO-017). */
export function useTaskToEdit(context: BoardContext | null | undefined, seriesId: string | undefined, occurrenceKey: string | null, today: string) {
  const { gateway } = useTasksDependencies();
  const familyId = context?.familyId ?? '';
  const read = (signal?: AbortSignal) => gateway.getTask({ familyId, seriesId: seriesId ?? '', ...(occurrenceKey ? { occurrenceKey } : {}), today }, signal ? { signal } : {});
  // The day the form opened on: with the new day in the key, midnight would load it again over what was filled in.
  const [opened] = useState(today);
  const task = useQuery({
    queryKey: [...keys.family(familyId), 'edit', seriesId, occurrenceKey, opened],
    queryFn: ({ signal }) => read(signal),
    enabled: familyId !== '' && seriesId !== undefined,
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
  return { task, read } as const;
}

/** Runs a command over the tasks and reads the boards again. */
export function useTaskCommand(context: BoardContext) {
  const { gateway } = useTasksDependencies();
  const client = useQueryClient();
  // Without waiting: the board shows its own loading, and a slow read must not hold the form.
  const readAgain = () => void client.invalidateQueries({ queryKey: keys.family(context.familyId), predicate: ({ queryKey }) => queryKey[2] !== 'edit' });
  // A second click comes before `isPending` reaches the screen, and the service would do it all again.
  const running = useRef(false);
  const command = useMutation({
    mutationFn: (run: (gateway: TasksGateway, familyId: string) => Promise<void>) => run(gateway, context.familyId),
    onSuccess: readAgain,
    onSettled: () => {
      running.current = false;
    },
  });
  const mutate: typeof command.mutate = (...call) => {
    if (running.current) return;
    running.current = true;
    command.mutate(...call);
  };
  return { ...command, mutate, readAgain } as const;
}

/** Takes whoever tried to save to the first field that is missing; the ref goes around the fields. */
export function useFocusOnError(tried: number) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tried === 0) return;
    root.current?.querySelector('.mfp-field__error')?.parentElement?.querySelector<HTMLElement>('input, button, textarea')?.focus();
  }, [tried]);
  return root;
}
