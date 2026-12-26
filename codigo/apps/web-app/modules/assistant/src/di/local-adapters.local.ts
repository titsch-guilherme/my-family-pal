// Local-only adapters of the assistant module (ADR-0067): the dev server (pnpm local:up, standalone) and the tests load
// this file; the production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake and its
// fictitious data never reach a published bundle. Inside the local build the `dev.fakeAdapters` flag of config.json
// still picks fake (memory profile) or HTTP (full profile).
import { useFlag } from '@mfp/web-config/react';
import { createFakeAssistantGateway, PROTOTYPE_CONVERSATIONS, PROTOTYPE_DRAFTS, prototypePhoto } from '../adapters/outbound/fake-assistant-gateway.ts';
import { createFakeDictation } from '../adapters/outbound/fake-dictation.ts';
import type { AssistantGateway } from '../domain/assistant-gateway.ts';
import type { Conversation } from '../domain/conversation.ts';
import type { Dictation } from '../domain/dictation.ts';
import { createFakeWorkoutGateway, PROTOTYPE_MODES } from '../adapters/outbound/fake-workout-gateway.ts';
import type { WorkoutGateway } from '../domain/workout-gateway.ts';

export interface LocalAdapters {
  readonly gateway: () => AssistantGateway;
  /** Recorded conversation of the prototype state (`?state=`), or `undefined` to start empty. */
  readonly conversation: () => Conversation | undefined;
  readonly draft: () => string;
  readonly dictation: () => Dictation;
  readonly workouts: () => WorkoutGateway;
  /** Whether the state of the prototype has the panel open, or the strip of who left it. */
  readonly workoutMode: () => { readonly open?: boolean; readonly left?: boolean };
  /** Photo already chosen for the next message. */
  readonly draftPhoto: () => Blob | undefined;
}

const askedState = (): string => {
  try {
    return new URLSearchParams(globalThis.location?.search ?? '').get('state') ?? '';
  } catch {
    return '';
  }
};

let fake: AssistantGateway | undefined;
let workouts: WorkoutGateway | undefined;

const adapters: LocalAdapters = {
  gateway: () => (fake ??= createFakeAssistantGateway({ state: askedState() })),
  conversation: () => PROTOTYPE_CONVERSATIONS[askedState()],
  draft: () => PROTOTYPE_DRAFTS[askedState()] ?? '',
  dictation: () => createFakeDictation(askedState()),
  workouts: () => (workouts ??= createFakeWorkoutGateway(askedState())),
  workoutMode: () => PROTOTYPE_MODES[askedState()] ?? {},
  draftPhoto: () => (askedState() === 'foto-anexada' ? prototypePhoto(56, 44, '#5b5f58') : undefined),
};

/** The local adapters when config.json turns `dev.fakeAdapters` on (memory profile); `undefined` otherwise. */
export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? adapters : undefined);
