import { createHash, randomUUID } from 'node:crypto';
import { CONTENT_NOTICE, downloadsIn, type Answer, type Download } from '../domain/answer.ts';
import type { CallBudget } from '../domain/call-budget.ts';
import { ToolFailure, failureOf, passkeyMissing, rateLimited, reasonRequired, serviceUnavailable } from '../domain/failure.ts';
import type { Operation, Tool } from '../domain/tool.ts';
import type { ManagementApi } from '../ports/management-api.ts';
import type { Operator } from '../ports/operator-authenticator.ts';
import type { OperatorPasskeys } from '../ports/operator-passkeys.ts';

export type Arguments = Readonly<Record<string, unknown>>;

export interface Call {
  readonly tool: Tool;
  readonly args: Arguments;
  readonly operator: Operator;
  readonly correlationId: string;
  readonly traceparent: string;
}

export interface CallOutcome {
  readonly answer: Answer;
  readonly downloads: readonly Download[];
}

const split = (args: Arguments, names: readonly string[]): [Arguments, Arguments] => {
  const entries = Object.entries(args);
  return [Object.fromEntries(entries.filter(([name]) => names.includes(name))), Object.fromEntries(entries.filter(([name]) => !names.includes(name)))];
};

/** The same confirmation always has the same key, so a repeated call finds the first answer instead of acting twice. */
const keyOf = (confirmationId: string | undefined): string =>
  confirmationId === undefined ? randomUUID() : `mcp-${createHash('sha256').update(confirmationId).digest('hex')}`;

const operationFor = (tool: Tool, args: Arguments): [Operation, Arguments] => {
  if (!tool.selector) return [tool.operations[''] as Operation, args];
  const [{ [tool.selector]: value }, rest] = split(args, [tool.selector]);
  const operation = typeof value === 'string' && Object.hasOwn(tool.operations, value) ? tool.operations[value] : undefined;
  if (!operation) throw new ToolFailure('validation-failed', `Informe \`${tool.selector}\`: ${Object.keys(tool.operations).join(' ou ')}.`, 'fix');
  return [operation, rest];
};

export interface CallToolDeps {
  readonly api: ManagementApi;
  readonly passkeys: OperatorPasskeys;
  readonly budget: CallBudget;
  /** Page of the dashboard that approves the action of a confirmation. */
  readonly approvalUrl: (confirmationId: string) => string;
  readonly now?: (() => number) | undefined;
}

/**
 * Runs a tool as one call to the management API, with the operator's own token. There is no rule here: the API checks the
 * role, the reason, the confirmation and the passkey again, and a refusal is in its audit trail.
 */
export const createCallTool =
  ({ api, passkeys, budget, approvalUrl, now = Date.now }: CallToolDeps) =>
  async ({ tool, args, operator, correlationId, traceparent }: Call): Promise<CallOutcome> => {
    const wait = budget.spend(operator.id, now());
    if (wait !== undefined) throw rateLimited(wait);

    // The login lets the operator skip the passkey, so whoever has none yet is stopped here, as in the panel (DEC-1210).
    if (!(await passkeys.has(operator, { correlationId, traceparent }))) throw passkeyMissing();

    const [operation, parameters] = operationFor(tool, args);
    if (operation.reasonRequired && !parameters.reason) throw reasonRequired();

    const context = { method: operation.method, path: operation.path, accessToken: operator.accessToken, correlationId, traceparent };
    const twoStep = operation.confirmation === 'two-step';
    const confirmationId = twoStep && typeof parameters.confirmationId === 'string' ? parameters.confirmationId : undefined;
    const isPreview = twoStep && confirmationId === undefined;

    const send = () => {
      if (operation.method === 'GET') {
        const [headerParams, query] = split(parameters, operation.headerParams);
        return api.send({ ...context, query, headerParams });
      }
      // The step is never the model's choice: whatever it sends as `dryRun` is dropped.
      const { dryRun: _dryRun, ...body } = parameters;
      return api.send({ ...context, body: isPreview ? { ...body, confirmationId: undefined, dryRun: true } : body, idempotencyKey: keyOf(confirmationId) });
    };

    const answer = await send();
    if (!answer) throw serviceUnavailable(confirmationId !== undefined);
    if (answer.status !== 200) throw failureOf(answer, operation, confirmationId === undefined ? undefined : approvalUrl(confirmationId));

    const data = operation.method === 'GET' ? answer.body : ((answer.body as { readonly result?: unknown } | undefined)?.result ?? {});
    return { answer: { kind: isPreview ? 'preview' : 'result', notice: CONTENT_NOTICE, data }, downloads: isPreview ? [] : downloadsIn(data) };
  };

export type CallTool = ReturnType<typeof createCallTool>;
