// The AI client of a journey: the official SDK, with the sign-in page answered as a person does (ADR-0085 §2).
import { mcpClient } from '@mfp/e2e-web/support/mcp-client.mjs';

const CONNECTED = /You can close this page/;

/** Playwright writes what it was typing in the error of a field that takes nothing, and the error goes to the log. */
export const typeSecret = async (field, secret) => {
  await field.fill(secret).catch(() => {
    throw new Error('The sign-in page did not take the password.');
  });
};

/**
 * Types the e-mail and password on the sign-in page of the families' pool, which Cognito serves in English, and waits for
 * `outcome` on the page that comes next.
 */
export const answerWith = (browser, account, outcome = CONNECTED) => async (address) => {
  const context = await browser.newContext({ locale: 'en-US' });
  try {
    const page = await context.newPage();
    await page.goto(address);
    await page.getByLabel(/^Email/).fill(account.email);
    const password = page.getByLabel('Password', { exact: true });
    const next = page.getByRole('button', { name: 'Next' });
    // One page or two, by what the pool offers.
    if (!(await password.isVisible())) await next.click();
    await typeSecret(password, account.password);
    await page.getByRole('button', { name: /^(Sign in|Continue)$/ }).click();
    await page.getByText(outcome).first().waitFor();
  } finally {
    await context.close();
  }
};

/** What a tool answered: `{ kind, data, … }`, or `{ isError, code, … }`. */
const said = ({ isError = false, structuredContent, content }) => ({ isError, ...(structuredContent ?? JSON.parse(content[0].text)) });

/** Signs in a new client for the person. Each one is a connection of its own. */
export const connect = async (env, browser, account) => {
  const own = mcpClient(env);
  const client = await own.signIn(answerWith(browser, account));
  const call = async (name, args = {}) => said(await client.callTool({ name, arguments: args }));
  return {
    call,
    /** The preview first, and then the same data with its id, as the person said yes. */
    confirmed: async (name, args = {}) => {
      const { kind, data } = await call(name, args);
      if (kind !== 'preview') throw new Error(`${name} answered ${kind} without a preview.`);
      return call(name, { ...args, confirmation_id: data.confirmation_id });
    },
    tools: async () => {
      const names = [];
      let cursor;
      do {
        const page = await client.listTools(cursor ? { cursor } : {});
        names.push(...page.tools.map(({ name }) => name));
        cursor = page.nextCursor;
      } while (cursor);
      return names;
    },
    token: own.token,
    renew: own.renew,
  };
};

/** A call with this token, or with none, outside the SDK: it would try to sign in again by itself. */
export const knock = (env, token) =>
  fetch(env.mcpUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_current_user_context', arguments: {} } }),
  });

/** What the token says, without checking it: the server does. */
export const claimsOf = (token) => JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
