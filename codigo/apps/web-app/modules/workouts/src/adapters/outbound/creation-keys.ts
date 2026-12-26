// The `Idempotency-Key` of the commands that create something (DIV-2084). When the answer is lost, the service may have
// done the command: whoever tries again sends the same body, so it goes with the same key and the service answers with
// what it made, instead of making another one. Another body is another action and gets its own key (the service refuses a
// known key with another body). In memory only, per gateway.
import { newIdempotencyKey } from '@mfp/web-networking';

/**
 * What changes or takes away what each creation made. After one of them the same body is a new wish: with the old key the
 * service would answer with the item already changed, and nothing new would be made. `UpdateWorkout` leaves the key of a
 * new plan: saving a new workout again sends it before the plan that got no answer.
 */
const UNDONE_BY = {
  CreateWorkout: ['UpdateWorkout', 'DeleteWorkout'],
  CreateCustomExercise: ['UpdateCustomExercise', 'DeleteCustomExercise'],
  SetWorkoutPlan: ['SetWorkoutPlan', 'ChooseWorkoutPlan', 'ArchiveWorkoutPlan', 'DeleteWorkoutPlan', 'RemoveWorkoutFromPlan', 'DeleteWorkout', 'CopyWorkout'],
  CopyWorkout: ['UpdateWorkout', 'DeleteWorkout', 'SetWorkoutPlan', 'ChooseWorkoutPlan', 'ArchiveWorkoutPlan', 'DeleteWorkoutPlan', 'RemoveWorkoutFromPlan', 'CopyWorkout'],
} as const satisfies Record<string, ReadonlyArray<string>>;

export type Creation = keyof typeof UNDONE_BY;

export interface CreationKeys {
  /** Sends a creation with the key of the same one that got no answer, or a new key. */
  creating<T>(name: Creation, body: object, send: (key: string) => Promise<T>): Promise<T>;
  /** A command was answered: the creations it may have changed get a new key. */
  answered(name: string): void;
}

export function createCreationKeys(newKey: () => string = newIdempotencyKey): CreationKeys {
  const unanswered = new Map<string, { readonly name: Creation; readonly key: string }>();
  const answered = (name: string) => {
    for (const [id, creation] of unanswered) if ((UNDONE_BY[creation.name] as ReadonlyArray<string>).includes(name)) unanswered.delete(id);
  };
  return {
    async creating(name, body, send) {
      const id = `${name} ${JSON.stringify(body)}`;
      const creation = unanswered.get(id) ?? { name, key: newKey() };
      // Kept before sending, for whoever leaves the screen meanwhile and tries again.
      unanswered.set(id, creation);
      const answer = await send(creation.key);
      unanswered.delete(id);
      answered(name);
      return answer;
    },
    answered,
  };
}
