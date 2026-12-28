// What a person does outside the AI client, by the public API of the app: it prepares the data of a journey and checks the
// effect of what the client did (ADR-0085 §2).
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const { acceptanceVersion } = JSON.parse(readFileSync(new URL('../../contratos/legal/legal-versions.json', import.meta.url), 'utf8'));

const PATIENCE = { tries: 20, everyMs: 1_000 };
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Where the assistant answers: an address of its own, that the app reads from its public configuration. */
export const agentUrlOf = async ({ baseUrl }, fetchImpl = fetch) => (await (await fetchImpl(`${baseUrl}/app/config.json`)).json()).agentBaseUrl || baseUrl;

/** Signs in with a test account. Errors carry the step and the status only: never a token, a password or an invite. */
export const signedIn = async (env, account, fetchImpl = fetch) => {
  const entry = await fetchImpl(`${env.baseUrl}/api/auth/v1/password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-mfp-auth': '1' },
    body: JSON.stringify({ email: account.email, password: account.password }),
  });
  if (!entry.ok) throw new Error(`The sign-in of the test account answered ${entry.status}.`);
  const token = (await entry.json()).accessToken;
  const authorization = `Bearer ${token}`;

  /** `{ status, body }`, for the steps that expect a refusal. */
  const ask = async (path, params = {}, origin = env.baseUrl) => {
    const response = await fetchImpl(`${origin}${path}?${new URLSearchParams(params)}`, { headers: { authorization } });
    return { status: response.status, body: await response.json().catch(() => undefined) };
  };
  const send = async (service, name, payload = {}) => {
    const response = await fetchImpl(`${env.baseUrl}/api/${service}/v1/commands/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization, 'idempotency-key': randomUUID() },
      body: JSON.stringify(payload),
    });
    return { status: response.status, body: await response.json().catch(() => undefined) };
  };
  const command = async (service, name, payload) => {
    const { status, body } = await send(service, name, payload);
    if (status < 200 || status > 299) throw new Error(`${name} answered ${status} (${body?.code}).`);
    return body;
  };
  /** Asks until the answer is the expected one: the reads come a little after the commands. */
  const until = async (path, params, isReady, { tries, everyMs, origin } = PATIENCE) => {
    let last;
    for (let attempt = 0; attempt < tries; attempt += 1) {
      if (attempt > 0) await pause(everyMs);
      last = await ask(path, params, origin);
      if (last.status === 200 && isReady(last.body)) return last.body;
    }
    throw new Error(`${path} did not get to what was expected; it last answered ${last.status}.`);
  };
  const query = (service, name, params, isReady = () => true) => until(`/api/${service}/v1/queries/${name}`, params, isReady);

  return { token, send, command, query, actions: (isReady) => until('/agent/v1/queries/ListMyAssistantActions', { limit: 50 }, isReady, { ...PATIENCE, origin: env.agentUrl }) };
};

const contextOf = async (member) => (await member.query('family', 'GetMyContext', {}, ({ family }) => family)).family;

/** Accepts the terms and creates a family of their own. */
export const startFamily = async (member, name) => {
  await member.command('family', 'RegisterUserAccount', { termsVersion: acceptanceVersion });
  await member.command('family', 'CreateFamily', { name });
  return contextOf(member);
};

/** Enters the family of `host` by the link of an invite: `create` is the command that makes it. */
export const join = async (host, familyId, member, create, payload) => {
  await host.command('family', create, { familyId, ...payload });
  const isIt = ({ state, targetMemberId, invitedName }) => state === 'open' && (payload.memberId ? targetMemberId === payload.memberId : invitedName === payload.invitedName);
  const { items } = await host.query('family', 'ListPendingInvites', { familyId }, (list) => list.items.some(isIt));
  const { inviteId } = items.find(isIt);
  const { url } = await host.query('family', 'GetInviteShareLink', { familyId, inviteId });
  await member.command('family', 'RegisterUserAccount', { termsVersion: acceptanceVersion });
  await member.command('family', 'AcceptInvite', { inviteToken: new URL(url).pathname.split('/').pop() });
  return contextOf(member);
};

/** Reads the notice in force and accepts it, as the screen of the app does. */
export const acceptNotice = async (member) => {
  const { notice } = await member.query('family', 'GetMyMcpAccess', {}, ({ access }) => access === 'granted');
  await member.command('family', 'AcceptMcpNotice', { noticeVersion: notice.currentVersion });
};
