import { newIdempotencyKey } from './ids.ts';

/**
 * The `Idempotency-Key` of the commands that create something (DIV-2084). When the answer is lost, the service may have
 * done the command: whoever tries again sends the same body, so it goes with the same key and the service answers with
 * what it made, instead of making another one. Another body is another action and gets its own key (the service refuses a
 * known key with another body). In memory only.
 */
export interface CreationKeys<Creation extends string> {
  /**
   * Sends a creation with the key of the same one that got no answer, or a new key. `shown`: what the person was looking
   * at, for a command that goes by position: with the list already updated, the same position is another item.
   */
  creating<T>(name: Creation, body: object, send: (key: string) => Promise<T>, shown?: unknown): Promise<T>;
  /** A command was answered: the creations it may have changed get a new key. */
  answered(name: string): void;
}

/**
 * `undoneBy`: for each creation, the commands that change or take away what it made. After one of them the same body is a
 * new wish: with the old key the service would answer with the item already changed, and nothing new would be made.
 */
export function createCreationKeys<Creation extends string>(
  undoneBy: Readonly<Record<Creation, ReadonlyArray<string>>>,
  newKey: () => string = newIdempotencyKey,
): CreationKeys<Creation> {
  const unanswered = new Map<string, { readonly name: Creation; readonly key: string }>();
  const answered = (name: string) => {
    for (const [id, creation] of unanswered) if (undoneBy[creation.name].includes(name)) unanswered.delete(id);
  };
  return {
    async creating(name, body, send, shown) {
      const id = `${name} ${JSON.stringify([body, shown])}`;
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
