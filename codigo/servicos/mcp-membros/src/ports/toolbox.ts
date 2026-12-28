import type { AssistantTool, Caller, MemberContext, PendingCommand, ToolOutcome } from '@mfp/api-agente/tools';
import type { ServiceRefusal } from '../domain/failure.ts';

/** A tool of the assistant, as this server gives it. */
export interface Tool extends Pick<AssistantTool, 'change' | 'prepare' | 'run' | 'validate'> {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: { readonly type: string; readonly additionalProperties: boolean; readonly properties: object; readonly required: readonly string[] };
  readonly service: string;
  /** Of the contract; `conditional`: only known when what it changes is read. */
  readonly level: 'none' | 'simple' | 'reinforced' | 'conditional';
  readonly adminsOnly: boolean;
  /** The contract gives the whole list: this server cuts it in pages. */
  readonly isPagedHere: boolean;
}

/** The tools and the cards of the assistant, over the published contracts (RN-IA-MCP-005). */
export interface Toolbox {
  readonly tools: readonly Tool[];
  /** `undefined`: in no family. */
  memberOf(caller: Caller): Promise<MemberContext | undefined>;
  send(command: PendingCommand, options: { readonly caller: Caller; readonly member: MemberContext; readonly idempotencyKey: string }): Promise<ToolOutcome>;
  /** What a service said when it last refused a call of this caller. */
  refusalOf(caller: Caller): ServiceRefusal | undefined;
}
