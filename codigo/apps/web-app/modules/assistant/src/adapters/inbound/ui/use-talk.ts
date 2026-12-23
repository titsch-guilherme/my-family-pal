import { useQuery } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore } from 'react';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import type { Talk } from '../../../application/talk.ts';
import type { Conversation } from '../../../domain/conversation.ts';

/** Time between readings while the service still has something to finish. */
const READ_AGAIN_MS = 3_000;

export function useAssistantStart() {
  const { gateway } = useAssistantDependencies();
  // Read again on every visit: the limit, a pause or the person's role may have changed.
  return useQuery({ queryKey: ['assistant', 'start'], queryFn: ({ signal }) => gateway.start({ signal }), staleTime: 0 });
}

/** The conversation on the screen. After a cut or a stop, it is read again from the service as soon as there is a connection. */
export function useTalk(online: boolean): { readonly talk: Talk; readonly conversation: Conversation } {
  const { talk } = useAssistantDependencies();
  const conversation = useSyncExternalStore(talk.subscribe, talk.current);
  const pending = online && conversation.outdated === true && conversation.conversationId !== undefined;
  useEffect(() => {
    if (!pending) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let left = false;
    const read = async () => {
      await talk.reload().catch(() => undefined);
      if (!left) timer = setTimeout(() => void read(), READ_AGAIN_MS);
    };
    void read();
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [pending, talk]);
  return { talk, conversation };
}
