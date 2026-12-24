import { failureOf, serviceUnavailable } from '../../../domain/failure.ts';
import type { ManagementApi } from '../../../ports/management-api.ts';
import type { Operator } from '../../../ports/operator-authenticator.ts';
import type { OperatorPasskeys } from '../../../ports/operator-passkeys.ts';

const PATH = '/api/backoffice/v1/queries/AdminGetMyOperator';

/** Asks the management API until the operator has a passkey. The yes is kept while this instance lives; the API still checks each action. */
export class ApiOperatorPasskeys implements OperatorPasskeys {
  readonly #api: ManagementApi;
  readonly #ready = new Set<string>();

  constructor(api: ManagementApi) {
    this.#api = api;
  }

  async has(operator: Operator, trace: { readonly correlationId: string; readonly traceparent: string }): Promise<boolean> {
    if (this.#ready.has(operator.id)) return true;
    const answer = await this.#api.send({ method: 'GET', path: PATH, accessToken: operator.accessToken, ...trace });
    if (!answer) throw serviceUnavailable(false);
    if (answer.status !== 200) throw failureOf(answer, { confirmation: 'none' }, false);
    const { operator: profile } = (answer.body ?? {}) as { readonly operator?: { readonly factors?: { readonly passkeys?: number } } };
    if (!profile?.factors?.passkeys) return false;
    this.#ready.add(operator.id);
    return true;
  }
}
