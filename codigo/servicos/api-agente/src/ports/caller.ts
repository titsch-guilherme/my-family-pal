/** Who is chatting, from the validated token, and what goes along to the services called on their behalf. */
export interface Caller {
  readonly userId: string;
  /**
   * The user's own access token, forwarded to the services (ADR-0017). A function, so the value never ends up in a
   * serialized object (log, prompt, table).
   */
  readonly downstreamToken: () => string;
  /** IANA time zone of the device (`X-Time-Zone`, DEC-120): what "today" means for the person. */
  readonly timeZone: string;
  readonly correlationId: string;
  readonly traceparent: string;
}
