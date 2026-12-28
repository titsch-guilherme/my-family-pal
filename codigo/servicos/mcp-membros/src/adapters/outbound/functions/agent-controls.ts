import type { AssistantControls, AssistantControlsReader } from '../../../ports/assistant-controls.ts';
import { askFunction, type LambdaClientLike } from './ask-function.ts';

const LEVELS: ReadonlySet<unknown> = new Set(['none', 'simple', 'reinforced']);

const isControls = (answer: unknown): answer is AssistantControls => {
  const { paused, levels } = (answer ?? {}) as { readonly paused?: unknown; readonly levels?: unknown };
  return typeof paused === 'boolean' && typeof levels === 'object' && levels !== null && Object.values(levels).every((level) => LEVELS.has(level));
};

/** What the team set is with the assistant (`api-agente`). Without a clear answer, nothing goes on: it may be paused. */
export class AgentControls implements AssistantControlsReader {
  readonly #client: LambdaClientLike;
  readonly #functionName: string;

  constructor(client: LambdaClientLike, functionName: string) {
    this.#client = client;
    this.#functionName = functionName;
  }

  async read({ familyId, personId }: { readonly familyId: string; readonly personId: string }): Promise<AssistantControls> {
    const answer = await askFunction(this.#client, this.#functionName, { familyId, personId });
    if (!isControls(answer)) throw new Error('The assistant did not answer what the team set.');
    return answer;
  }
}
