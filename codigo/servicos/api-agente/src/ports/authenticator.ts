export interface AuthenticatedUser {
  readonly userId: string;
  readonly accessToken: string;
}

export type RequestHeaders = Readonly<Record<string, string | string[] | undefined>>;

/** Validates the credentials of every call, besides the inbound authorizer of the runtime (defense in depth). */
export interface Authenticator {
  /** Throws `UnauthorizedError` when there is no valid session. */
  authenticate(headers: RequestHeaders): Promise<AuthenticatedUser>;
}
