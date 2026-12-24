import type { ActionStep, PendingCommand, ProposalContent, ProposalLink } from '../../../domain/pending-action.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import type { Args } from './confirmation-card.ts';
import { proposeMealLog } from './meal-proposal.ts';
import { proposeWorkoutPlan } from './plan-proposal.ts';
import { proposeRecipe } from './recipe-proposal.ts';
import type { Read, Refusal } from './reads.ts';

interface ProposedCommand {
  readonly name: string;
  readonly body: Args;
  readonly fills?: PendingCommand['fills'];
}

/** What a proposal shows, and the commands that save exactly that, in order. */
export interface Proposed {
  readonly content: ProposalContent;
  /** `line`: for the record of actions, with no health value (RN-IA-LIMITES-015). */
  readonly commands: ReadonlyArray<ProposedCommand & Pick<ActionStep, 'line'> & { readonly undo?: ProposedCommand }>;
  readonly link: ProposalLink;
}

export type DescribeProposal = (args: Args, context: ToolContext, read: Read) => Promise<Proposed | Refusal>;

/** By the command that gives its name to the proposal. */
export const PROPOSALS: Readonly<Record<string, DescribeProposal>> = {
  CreateRecipe: proposeRecipe,
  LogFood: proposeMealLog,
  SetWorkoutPlan: proposeWorkoutPlan,
};
