/** An AI client as it registered itself: nothing here is proved, except where its login goes back to. */
export interface AiClient {
  readonly name: string;
  /** Domains where its login goes back to, for the person to know it. Absent: an app on their own device. */
  readonly site?: string;
}

/** As much as the record of the actions takes (`EVT-MemberActionRecorded`). */
const MAX_NAME = 60;
const MAX_SITE = 253;

const LOOPBACK: ReadonlySet<string> = new Set(['localhost', '127.0.0.1', '[::1]']);
/** `URL` writes every form of an IPv4 address like this, and an IPv6 one between brackets. */
const isNumber = (hostname: string): boolean => /^(\d+\.){3}\d+$|^\[/.test(hostname);
/** The login goes back to a server. Not so with a loopback address or with the scheme of an app, such as `cursor:`. */
const isSite = ({ protocol, hostname }: URL): boolean => /^https?:$/.test(protocol) && !LOOPBACK.has(hostname);

/**
 * What the person reads of a client before allowing it (RN-IA-MCP-013). Every site is there, because the login may go back to
 * any of them. A client with more than fits is of nobody who can be told apart, so it is not one: `undefined`.
 */
export const aiClientOf = (clientName: string | undefined, callbacks: ReadonlyArray<string>): AiClient | undefined => {
  const urls = callbacks.map((each) => new URL(each));
  const sites = [...new Set(urls.filter(isSite).map(({ hostname }) => hostname))].sort();
  const site = sites.join(', ');
  // An address by number says nothing to the person either.
  if (urls.length === 0 || sites.some(isNumber) || site.length > MAX_SITE) return undefined;
  // Without what has no shape on the screen, or turns the text around.
  const name = (clientName ?? '').replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim() || site || 'MCP';
  return { name: [...name].slice(0, MAX_NAME).join('').trim(), ...(site ? { site } : {}) };
};
