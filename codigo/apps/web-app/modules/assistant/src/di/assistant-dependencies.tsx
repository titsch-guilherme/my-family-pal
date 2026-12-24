// Composition of the assistant module: the HTTP gateway, or the fake of the local build with the `dev.fakeAdapters` flag
// (ADR-0067). Only this layer knows adapters and application at the same time.

import { useQueryClient } from '@tanstack/react-query';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpAssistantGateway } from '../adapters/outbound/http-assistant-gateway.ts';
import { createTalk, type Talk } from '../application/talk.ts';
import { browserDictation } from '../adapters/outbound/browser-dictation.ts';
import { reducePhoto as reduceOnCanvas } from '../adapters/outbound/canvas-photo-reducer.ts';
import type { AssistantGateway } from '../domain/assistant-gateway.ts';
import type { Conversation } from '../domain/conversation.ts';
import type { Dictation } from '../domain/dictation.ts';
import type { ReducePhoto } from '../domain/photo.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

interface AssistantDependencies {
  readonly gateway: AssistantGateway;
  readonly talk: Talk;
  readonly reducePhoto: ReducePhoto;
  readonly dictation: Dictation;
  /** Text already in the field (only the local build's fake uses it). */
  readonly draft: string;
  readonly draftPhoto: Blob | undefined;
}

const TALK_KEY = ['assistant', 'talk'] as const;
const AssistantContext = createContext<AssistantDependencies | null>(null);

/** `gateway` and `conversation` let tests start from a known state. */
export function AssistantDependenciesProvider(props: { readonly gateway?: AssistantGateway; readonly conversation?: Conversation; readonly reducePhoto?: ReducePhoto; readonly dictation?: Dictation; readonly children?: ReactNode }) {
  const http = useHttpClient('agent');
  const cache = useQueryClient();
  const fakes = useLocalAdapters();
  const { gateway: given, conversation, reducePhoto = reduceOnCanvas, dictation: givenDictation } = props;
  const value = useMemo(() => {
    const gateway = given ?? fakes?.gateway() ?? createHttpAssistantGateway(http);
    // The conversation goes on when the person visits another tab and comes back. It lives with the other data of the
    // session, so it goes away with them.
    let talk = cache.getQueryData<Talk>(TALK_KEY);
    if (!talk) {
      talk = createTalk(gateway, conversation ?? fakes?.conversation());
      cache.setQueryDefaults(TALK_KEY, { gcTime: Number.POSITIVE_INFINITY });
      cache.setQueryData(TALK_KEY, talk);
    }
    return { gateway, talk, reducePhoto, dictation: givenDictation ?? fakes?.dictation() ?? browserDictation, draft: fakes?.draft() ?? '', draftPhoto: fakes?.draftPhoto() };
  }, [given, conversation, reducePhoto, givenDictation, fakes, http, cache]);
  return <AssistantContext.Provider value={value}>{props.children}</AssistantContext.Provider>;
}

export function useAssistantDependencies(): AssistantDependencies {
  const value = useContext(AssistantContext);
  if (!value) throw new Error('AssistantDependenciesProvider is missing');
  return value;
}
