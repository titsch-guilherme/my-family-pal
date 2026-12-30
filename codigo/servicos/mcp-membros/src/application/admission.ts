import { UnauthorizedError } from '@mfp/service-kit/errors';
import type { Caller, MemberContext } from '@mfp/api-agente/tools';
import { approvalPlace, noticePlace } from '../domain/app-places.ts';
import { SignInRequired, accessNotGranted, approvalRequired, assistantPaused, consentRequired } from '../domain/failure.ts';
import type { AssistantControls, AssistantControlsReader } from '../ports/assistant-controls.ts';
import type { MemberAccess } from '../ports/member-access.ts';
import type { Connection } from '../ports/member-authenticator.ts';
import type { ServiceTokens } from '../ports/service-tokens.ts';
import type { Toolbox } from '../ports/toolbox.ts';

export interface Request {
  readonly connection: Connection;
  readonly correlationId: string;
  readonly traceparent: string;
}

/** What is let in, before anything of the family is read. */
export interface Admitted {
  /** The family the access was given in. */
  readonly familyId: string;
  readonly controls: AssistantControls;
  readonly timeZone: string;
}

/** The services use the same one when a request does not say it (DEC-120). */
const DEFAULT_TIME_ZONE = 'America/Sao_Paulo';

export interface AdmissionDeps {
  readonly access: MemberAccess;
  readonly controls: AssistantControlsReader;
  readonly tokens: ServiceTokens;
  readonly toolbox: Toolbox;
  readonly appOrigin: string;
}

/** Asked again on every call: the access, the notice, the client and the pause (RN-IA-MCP-001, -004 and -013). */
export const createAdmission = ({ access, controls, appOrigin }: AdmissionDeps) =>
  async (connection: Connection): Promise<Admitted> => {
    const found = await access.check(connection);
    if (found.state === 'ended') throw new SignInRequired();
    if (found.state === 'consent_required') throw consentRequired(noticePlace(appOrigin));
    if (found.state === 'approval_required') throw approvalRequired(approvalPlace(appOrigin));
    if (found.state !== 'granted') throw accessNotGranted();
    const set = await controls.read({ familyId: found.familyId, personId: connection.personId });
    if (set.paused) throw assistantPaused();
    return { familyId: found.familyId, controls: set, timeZone: found.timeZone ?? DEFAULT_TIME_ZONE };
  };

export interface OnBehalf {
  readonly caller: Caller;
  readonly member: MemberContext;
}

/** The person for the services, with a token of this call alone. */
export const createOnBehalf = ({ tokens, toolbox }: AdmissionDeps) =>
  async ({ connection, correlationId, traceparent }: Request, { familyId, timeZone }: Admitted, writes?: string): Promise<OnBehalf> => {
    const token = await tokens.issue(connection, writes ? { writes } : {});
    const caller: Caller = { userId: connection.personId, downstreamToken: () => token, timeZone, platform: 'web', correlationId, traceparent };
    const member = await toolbox.memberOf(caller).catch((error: unknown) => {
      // The token is of this server: the person signing in again would not change it.
      if (error instanceof UnauthorizedError) throw new Error('A service refused the derived token.', { cause: error });
      throw error;
    });
    // Out of the family, or not an adult anymore: the access ends with it, and does not go to another family (RN-IA-MCP-002).
    if (!member || member.role === 'dependent' || member.familyId !== familyId) throw accessNotGranted();
    return { caller, member };
  };
