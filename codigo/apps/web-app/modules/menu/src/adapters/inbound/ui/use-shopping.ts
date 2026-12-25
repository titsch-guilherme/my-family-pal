// Screen state of the shopping list: the query, and the commands with their result on screen at once.

import { useSnackbar } from '@mfp/ui';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { useMenuGateway } from '../../../di/menu-dependencies.tsx';
import type { MenuContext } from '../../../domain/menu.ts';
import type { ShoppingList } from '../../../domain/shopping.ts';
import { commandErrorText } from './error-text.ts';
import { errorCode } from './use-menu.ts';

// Outside `menuKeys.all`: a command of the menu reads its queries again seconds later, in the middle of a change here;
// the list is read on every open and on coming back to the app (RN-ALI-COMPRAS-014).
const shoppingKey = (familyId: string) => ['shopping', familyId] as const;

export function useShoppingList(context: MenuContext | null | undefined) {
  const gateway = useMenuGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: shoppingKey(familyId),
    queryFn: async ({ signal }) => {
      const list = await gateway.getShoppingList(familyId, { signal });
      if (list.ready) return list;
      await gateway.prepareShoppingList(familyId);
      return gateway.getShoppingList(familyId, { signal });
    },
    enabled: !!familyId,
    staleTime: 0,
  });
}

/**
 * Runs the changes of the list one after the other, each already on screen (`apply`). The list is read again when the
 * last one is answered, so a read in the middle never undoes a later tap; a refused change says why and goes away with
 * that read.
 */
export function useShoppingChange(familyId: string) {
  const client = useQueryClient();
  const snackbar = useSnackbar();
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const waiting = useRef(0);
  return useCallback(
    <T,>(apply: (list: ShoppingList) => ShoppingList, send: () => Promise<T>): Promise<T | undefined> => {
      const queryKey = shoppingKey(familyId);
      waiting.current += 1;
      void client.cancelQueries({ queryKey });
      client.setQueryData<ShoppingList>(queryKey, (list) => list && apply(list));
      const done = queue.current.then(send).catch((error: unknown) => {
        snackbar({ text: commandErrorText(errorCode(error) ?? 'network')!, tone: 'error' });
        return undefined;
      });
      queue.current = done.then(() => {
        waiting.current -= 1;
        if (waiting.current === 0) void client.invalidateQueries({ queryKey });
      });
      return done;
    },
    [client, familyId, snackbar],
  );
}
