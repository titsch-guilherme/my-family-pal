/** What the client does next: fix the call, wait and repeat it, ask the person, or send them to the app. */
export type NextStep = 'fix' | 'wait' | 'ask-person' | 'open-app';

export interface FailureDetails {
  readonly retryAfterSeconds?: number;
  readonly problems?: readonly string[];
  /** Where in the app, when only the app does it. */
  readonly openInApp?: AppPlace;
}

export interface AppPlace {
  readonly url: string;
  readonly path: string;
}

/** A tool call that did not do what was asked, with a stable code and what to do about it (RN-IA-MCP-011). */
export class ToolFailure extends Error {
  readonly code: string;
  readonly nextStep: NextStep;
  readonly details: FailureDetails;

  constructor(code: string, message: string, nextStep: NextStep, details: FailureDetails = {}) {
    super(message);
    this.name = 'ToolFailure';
    this.code = code;
    this.nextStep = nextStep;
    this.details = details;
  }
}

/** This connection is over: the client has to authorize again, which is not an answer of the tool. */
export class SignInRequired extends Error {
  constructor() {
    super('The connection was ended.');
    this.name = 'SignInRequired';
  }
}

export const SUPPORT = 'support@my-family-pal.com';

export const accessNotGranted = (): ToolFailure =>
  new ToolFailure('access_not_granted', `This person does not have access to the MCP server of My Family Pal. Only the team grants it: ${SUPPORT}. Nothing was read or changed.`, 'ask-person');

export const consentRequired = (openInApp: AppPlace): ToolFailure =>
  new ToolFailure('consent_required', 'The person has to read and accept, in the app, the notice about the data that goes to the AI client. Nothing was read or changed.', 'open-app', { openInApp });

export const approvalRequired = (openInApp: AppPlace): ToolFailure =>
  new ToolFailure('client_approval_required', 'The person has to allow this AI client in the app: the time it works without that is over. Nothing was read or changed.', 'open-app', { openInApp });

export const assistantPaused = (): ToolFailure =>
  new ToolFailure('assistant_paused', 'The team paused the assistant of this person or family, and this server with it. It works again when the pause ends, without connecting again. Nothing was read or changed.', 'ask-person');

export const rateLimited = (retryAfterSeconds: number): ToolFailure =>
  new ToolFailure('rate_limited', `Too many calls. Wait ${retryAfterSeconds} s and repeat this one.`, 'wait', { retryAfterSeconds });

export const invalidArguments = (problems: readonly string[]): ToolFailure =>
  new ToolFailure('invalid_arguments', 'The arguments do not conform to the schema of the tool. Nothing was read or changed.', 'fix', { problems });

export const confirmationInvalid = (): ToolFailure =>
  new ToolFailure('confirmation_invalid', 'This confirmation expired, was already used, or is of another client or of other data. Nothing was changed. Call again without `confirmation_id` for a new preview, and show it to the person.', 'fix');

export const onlyInApp = (openInApp: AppPlace): ToolFailure =>
  new ToolFailure('open_in_app', 'Only the app does this. Nothing was changed: tell the person where it is.', 'open-app', { openInApp });

export const serviceUnavailable = (sent: boolean): ToolFailure =>
  sent
    ? new ToolFailure('service_unavailable', 'The service did not answer, and the change may have been made. Look it up before trying again.', 'ask-person')
    : new ToolFailure('service_unavailable', 'The service did not answer. Nothing was changed. Try again in a few seconds.', 'wait', { retryAfterSeconds: 5 });

/** What a service said when it refused: its own code and message, as in the app (RF-IA-MCP-008). */
export interface ServiceRefusal {
  readonly status: number;
  readonly code?: string | undefined;
  readonly detail?: string | undefined;
}

type RefusedState = 'denied' | 'rejected' | 'not_found';

const OWN: Readonly<Record<RefusedState, readonly [code: string, message: string]>> = {
  denied: ['not_allowed', 'The person has no permission for this.'],
  rejected: ['rejected', 'The service refused these values.'],
  not_found: ['not_found', 'Not found in this family.'],
};

const stateOf = (status: number): RefusedState => (status === 401 || status === 403 ? 'denied' : status === 404 ? 'not_found' : 'rejected');

/** `reason`: why the preview itself was refused, before any command went out. */
export const refused = (state: RefusedState, refusal: ServiceRefusal | undefined, reason?: string): ToolFailure => {
  const said = refusal && stateOf(refusal.status) === state ? refusal : undefined;
  const [code, message] = OWN[state];
  // One answer for what does not exist and for what is of another family (RF-IA-MCP-004).
  if (state === 'not_found') return new ToolFailure(code, message, 'fix');
  return new ToolFailure(said?.code ?? code, reason ?? said?.detail ?? message, state === 'rejected' ? 'fix' : 'ask-person');
};
