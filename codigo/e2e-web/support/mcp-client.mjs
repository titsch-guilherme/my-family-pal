// An MCP client as Claude Code is one: the official SDK finds out alone where to sign in, opens the page in the browser of
// the person and waits for the answer on the return address registered for it (RF-BKO-MCP-001).
import { createServer } from 'node:http';
import { Client, StreamableHTTPClientTransport, UnauthorizedError } from '@modelcontextprotocol/client';
import { typeSecret } from './secret.mjs';

const CONNECTED = 'Connected. You can close this page.';

/** Listens on the registered return address and gives the parameters the sign-in comes back with. */
const listenForReturn = async (address) => {
  const { hostname, port, pathname } = new URL(address);
  let arrived;
  const answer = new Promise((done) => (arrived = done));
  const server = createServer((request, response) => {
    const url = new URL(request.url, address);
    response.end(CONNECTED);
    if (url.pathname === pathname) arrived(url.searchParams);
  });
  await new Promise((done, fail) => server.once('error', fail).listen(Number(port), hostname, done));
  return { answer, close: () => new Promise((done) => (server.closeAllConnections(), server.close(done))) };
};

/**
 * `openInBrowser(address)` shows the sign-in page to the person and ends when they have answered it. Without
 * `env.mcpClientId` the client registers itself with `name`, as any AI app the person brings does (RF-IA-MCP-002 C05).
 */
export const mcpClient = (env, name = 'E2E') => {
  const saved = {};
  const authProvider = {
    redirectUrl: env.mcpReturn,
    clientMetadata: { client_name: name, redirect_uris: [env.mcpReturn], token_endpoint_auth_method: 'none' },
    clientInformation: () => (env.mcpClientId ? { client_id: env.mcpClientId } : saved.client),
    saveClientInformation: (client) => void (saved.client = client),
    tokens: () => saved.tokens,
    saveTokens: (tokens) => void (saved.tokens = tokens),
    redirectToAuthorization: (address) => void (saved.address = address),
    saveCodeVerifier: (verifier) => void (saved.verifier = verifier),
    codeVerifier: () => saved.verifier,
    saveDiscoveryState: (state) => void (saved.discovery = state),
    discoveryState: () => saved.discovery,
    invalidateCredentials: () => void (saved.tokens = undefined),
  };
  const open = async () => {
    const client = new Client({ name: 'mfp-e2e', version: '0.0.0' });
    const transport = new StreamableHTTPClientTransport(new URL(env.mcpUrl), { authProvider });
    return { client, transport, connect: () => client.connect(transport) };
  };

  return {
    /** Connects for the first time: the server refuses, the person signs in and the client comes back with its own token. */
    signIn: async (openInBrowser) => {
      const first = await open();
      const refused = await first.connect().then(() => false, (error) => error instanceof UnauthorizedError || Promise.reject(error));
      if (!refused) throw new Error('The MCP server took a client without a sign-in.');
      const returned = await listenForReturn(env.mcpReturn);
      try {
        await openInBrowser(saved.address.href);
        await first.transport.finishAuth(await returned.answer);
      } finally {
        await returned.close();
      }
      const again = await open();
      await again.connect();
      return again.client;
    },
    /** The token of this client, to use the management API from a script. */
    token: () => saved.tokens?.access_token,
    /** Asks for a new token with the one kept for it, as a client does when the first is over. */
    renew: async () => {
      const response = await fetch(saved.discovery.authorizationServerMetadata.token_endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'refresh_token', client_id: authProvider.clientInformation().client_id, refresh_token: saved.tokens.refresh_token }),
      });
      if (!response.ok) throw new Error(`The renewal answered ${response.status}.`);
      saved.tokens = { ...saved.tokens, ...(await response.json()) };
      return saved.tokens.access_token;
    },
  };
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

/** Opens the sign-in page of the client in a browser that already knows the person: it comes back by itself. */
export const openIn = (context) => async (address) => {
  const tab = await context.newPage();
  await tab.goto(address);
  await tab.getByText(CONNECTED).waitFor();
  await tab.close();
};
