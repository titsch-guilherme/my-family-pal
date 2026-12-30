// Journey 01: who gets in the MCP server of the members, and how it ends. Black box against dev (ADR-0085): the client signs
// in on the real page, and what the person does in the app goes by the public API.
//
// Covers (requirement · case):
//   RF-IA-MCP-001 · C01 Nasce desligado; C02 Liberar um membro não libera a família; C04 Acesso retirado; C05 Dependente
//   não entra; C06 Saída da família
//   RF-IA-MCP-002 · C01 Conectar; C04 Sem login; C05 Qualquer cliente de IA; C06 Token de outro lugar; C07 O token do cliente
//   não abre o resto; C08 O token não leva dados pessoais
//   RF-IA-MCP-003 · C02 Sem aceite não funciona; C04 Voltar atrás
//   RF-IA-MCP-007 · C02 Desconectar
//   RF-IA-MCP-010 · C01 Primeira conexão sem atrito; C04 Permitir; C05 Recusar; C06 Só na primeira vez
//   RF-IA-MCP-009 · C01 Liberar uma conta de teste; C02 Só conta de teste
import { setMcpAccess } from '@mfp/e2e-web/support/test-accounts.mjs';
import { expect, test } from '../../support/journey.mjs';
import { answerWith, claimsOf, connect, knock } from '../../support/mcp.mjs';
import { acceptNotice, join, startFamily } from '../../support/member.mjs';

/** What the screen of the app shows of the AI client that waits for the person. */
const requestOf = async (app) => (await app.query('family', 'GetMyMcpAccess', {}, (mine) => mine.requests?.length === 1)).requests[0];
/** One that was refused or disconnected stops until the person allows it. */
const allowAgain = async (app, client) => {
  expect(await client.call(WHO)).toMatchObject({ isError: true, code: 'client_approval_required', openInApp: { url: expect.stringContaining('/app/assistant/mcp') } });
  const request = await requestOf(app);
  expect(request.worksUntil, 'as 24 horas são uma vez só').toBeUndefined();
  await app.command('family', 'AllowMcpClient', { connectionId: request.connectionId });
};

const WHO = 'get_current_user_context';
const TOKEN_CLAIMS = ['sub', 'amr', 'acr', 'iss', 'version', 'client_id', 'origin_jti', 'event_id', 'token_use', 'scope', 'auth_time', 'exp', 'iat', 'jti', 'username', 'aud'];

test('[RF-IA-MCP-001] [RF-IA-MCP-002] [RF-IA-MCP-003] [RF-IA-MCP-007] [RF-IA-MCP-009] [RF-IA-MCP-010] 01 conectar e perder o acesso', async ({ env, people, browser }) => {
  test.setTimeout(480_000);
  const ana = await people.create('Ana Teste');
  const marina = await people.create('Marina Teste');
  const lia = await people.create('Lia Teste');
  let familyId;
  let ofAna;
  let ofMarina;

  await test.step('pré-voo: Ana cria a família, Marina entra como adulta e Lia como dependente com conta', async () => {
    ({ familyId } = await startFamily(ana.app, 'Família de Teste'));
    await join(ana.app, familyId, marina.app, 'CreateInvite', { invitedName: 'Marina' });
    await ana.app.command('family', 'AddDependent', { familyId, displayName: 'Lia' });
    const { items } = await ana.app.query('family', 'ListFamilyMembers', { familyId }, (list) => list.items.some(({ kind }) => kind === 'dependent'));
    await join(ana.app, familyId, lia.app, 'CreateAccountLinkInvite', { memberId: items.find(({ kind }) => kind === 'dependent').memberId });
  });

  await test.step('sem login o servidor recusa e diz onde entrar; o token do app não serve; qualquer cliente se cadastra sozinho, sempre com PKCE (RF-IA-MCP-002 C04, C05 e C06)', async () => {
    const refused = await knock(env);
    expect(refused.status).toBe(401);
    const place = /resource_metadata="([^"]+)"/.exec(refused.headers.get('www-authenticate'))?.[1];
    const metadata = await (await fetch(place)).json();
    expect(metadata).toMatchObject({ resource: env.mcpUrl, authorization_servers: [expect.stringContaining('cognito-idp')] });
    expect((await knock(env, ana.app.token)).status).toBe(401);

    const issuer = await (await fetch(`${metadata.authorization_servers[0]}/.well-known/openid-configuration`)).json();
    const registered = await fetch(issuer.registration_endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ client_name: 'E2E que se cadastra', redirect_uris: ['https://example.com/callback'], grant_types: ['authorization_code'], token_endpoint_auth_method: 'none', scope: metadata.scopes_supported[0] }),
    });
    expect(registered.status).toBe(201);
    const { client_id: clientId, client_secret: secret } = await registered.json();
    expect(secret).toBeUndefined();
    const authorize = (challenge) => {
      const address = new URL(issuer.authorization_endpoint);
      address.search = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: 'https://example.com/callback', scope: metadata.scopes_supported[0], resource: env.mcpUrl, state: 's', ...challenge }).toString();
      return address.href;
    };
    const { headers } = await fetch(authorize({ code_challenge: 'x'.repeat(43), code_challenge_method: 'S256' }), { redirect: 'manual' });
    expect(headers.get('location')).toContain('/login');
    // Cognito shows the sign-in page even without the challenge, and refuses when the person answers it: no code comes out.
    await answerWith(browser, ana, /This client must use PKCE/)(authorize({}));
  });

  await test.step('Ana entra com a própria conta, mas ninguém a liberou (RF-IA-MCP-001 C01)', async () => {
    ofAna = await connect(env, browser, ana);
    expect(await ofAna.call(WHO)).toMatchObject({ isError: true, code: 'access_not_granted' });
  });

  await test.step('só conta de teste adulta é liberada pela chave de teste (RF-IA-MCP-009 C02 e RF-IA-MCP-001 C05)', async () => {
    await expect(setMcpAccess(env, 'someone@example.com', true)).rejects.toThrow(/answered 4/);
    await expect(setMcpAccess(env, lia.email, true)).rejects.toThrow(/answered 4/);
    expect(await (await connect(env, browser, lia)).call(WHO)).toMatchObject({ code: 'access_not_granted' });
  });

  await test.step('liberada, Ana ainda precisa aceitar o aviso; depois do aceite, o cliente funciona (RF-IA-MCP-009 C01, RF-IA-MCP-003 C02 e RF-IA-MCP-002 C01)', async () => {
    await setMcpAccess(env, ana.email, true);
    expect((await knock(env, ofAna.token())).status, 'o login de antes da liberação não vale').toBe(401);
    ofAna = await connect(env, browser, ana);
    expect(await ofAna.call(WHO)).toMatchObject({ code: 'consent_required', openInApp: { url: expect.stringContaining('/app/') } });
    await acceptNotice(ana.app);
    expect(await ofAna.call(WHO)).toMatchObject({ kind: 'result', data: { displayName: 'Ana Teste' } });
  });

  await test.step('o acesso da Ana não é o da Marina (RF-IA-MCP-001 C02)', async () => {
    expect(await (await connect(env, browser, marina)).call(WHO)).toMatchObject({ code: 'access_not_granted' });
  });

  await test.step('o token do cliente não abre a API do app e não leva dados pessoais, nem depois de renovado (RF-IA-MCP-002 C07 e C08)', async () => {
    const first = ofAna.token();
    const renewed = await ofAna.renew();
    // Compared here, and not by `expect`, which would write a token in the log.
    expect(renewed !== first, 'o token renovado é outro').toBe(true);
    for (const token of [first, renewed]) {
      const claims = claimsOf(token);
      expect([claims.aud].flat()).toContain(env.mcpUrl);
      expect(claims.client_id).toBe(env.mcpClientId);
      // What Cognito always puts, and nothing else: ids and how the sign-in was, nothing of the person (DEC-2450).
      expect(TOKEN_CLAIMS).toEqual(expect.arrayContaining(Object.keys(claims)));
      for (const own of [ana.email, ana.displayName]) expect(JSON.stringify(claims)).not.toContain(own);
      for (const address of [`${env.baseUrl}/api/family/v1/queries/GetMyContext`, `${env.baseUrl}/api/nutrition/v1/queries/SearchFoods?text=ovo`, `${env.agentUrl}/agent/v1/queries/ListMyAssistantActions`]) {
        const { status } = await fetch(address, { headers: { authorization: `Bearer ${token}` } });
        expect([401, 403], address).toContain(status);
      }
    }
    expect(await ofAna.call(WHO)).toMatchObject({ kind: 'result' });
  });

  await test.step('o cliente novo já funciona, e o pedido espera a Ana, com o nome, o site e o prazo (RF-IA-MCP-010 C01)', async () => {
    const request = await requestOf(ana.app);
    expect(request).toMatchObject({ name: 'mcp-e2e' });
    expect(request.site, 'um app no aparelho da pessoa não tem site').toBeUndefined();
    // The 24 hours count from the sign-in, and not from the first call, which is when the request appears.
    expect(Date.parse(request.worksUntil)).toBe((claimsOf(ofAna.token()).auth_time + 24 * 60 * 60) * 1000);
  });

  await test.step('Ana recusa: o cliente para na hora, e um login novo não abre outro período (RF-IA-MCP-010 C05)', async () => {
    await ana.app.command('family', 'RefuseMcpClient', { connectionId: (await requestOf(ana.app)).connectionId });
    expect((await knock(env, ofAna.token())).status).toBe(401);
    ofAna = await connect(env, browser, ana);
  });

  await test.step('Ana permite: o cliente segue sem outro login, e o login seguinte dele não pede de novo (RF-IA-MCP-010 C04 e C06)', async () => {
    await allowAgain(ana.app, ofAna);
    expect(await ofAna.call(WHO)).toMatchObject({ kind: 'result' });
    const before = ofAna;
    ofAna = await connect(env, browser, ana);
    expect(await ofAna.call(WHO)).toMatchObject({ kind: 'result' });
    const { clients, requests = [] } = await ana.app.query('family', 'GetMyMcpAccess', {}, (mine) => mine.clients?.length === 2);
    expect(requests).toEqual([]);
    // Back to a single connection, the newest.
    await ana.app.command('family', 'DisconnectMcpClient', { connectionId: clients[1].connectionId });
    expect((await knock(env, before.token())).status).toBe(401);
    expect(await ofAna.call(WHO)).toMatchObject({ kind: 'result' });
  });

  await test.step('Ana desconecta o cliente: ele é recusado, e um login novo funciona sem outra liberação, com a permissão dela (RF-IA-MCP-007 C02)', async () => {
    const { clients } = await ana.app.query('family', 'GetMyMcpAccess', {}, (mine) => mine.clients?.length === 1 && mine.clients[0].lastUsedAt);
    expect(clients[0]).toMatchObject({ name: 'mcp-e2e' });
    await ana.app.command('family', 'DisconnectMcpClient', { connectionId: clients[0].connectionId });
    expect((await knock(env, ofAna.token())).status).toBe(401);
    expect((await knock(env, await ofAna.renew())).status, 'renovar o token não traz a conexão de volta').toBe(401);
    ofAna = await connect(env, browser, ana);
    await allowAgain(ana.app, ofAna);
    expect(await ofAna.call(WHO)).toMatchObject({ kind: 'result' });
  });

  await test.step('Ana retira o aceite: o cliente cai, e o seguinte espera o aceite outra vez (RF-IA-MCP-003 C04)', async () => {
    await ana.app.command('family', 'WithdrawMcpNotice');
    expect((await knock(env, ofAna.token())).status).toBe(401);
    ofAna = await connect(env, browser, ana);
    expect(await ofAna.call(WHO)).toMatchObject({ code: 'consent_required' });
    await acceptNotice(ana.app);
    await allowAgain(ana.app, ofAna);
    expect(await ofAna.call(WHO)).toMatchObject({ kind: 'result' });
  });

  await test.step('retirado o acesso, a chamada seguinte é recusada (RF-IA-MCP-001 C04)', async () => {
    await setMcpAccess(env, ana.email, false);
    expect(await ofAna.call(WHO)).toMatchObject({ code: 'access_not_granted' });
  });

  await test.step('Marina, liberada, sai da família e perde o acesso; ele não vale na família nova (RF-IA-MCP-001 C06)', async () => {
    await setMcpAccess(env, marina.email, true);
    await acceptNotice(marina.app);
    ofMarina = await connect(env, browser, marina);
    expect(await ofMarina.call(WHO)).toMatchObject({ kind: 'result' });
    await marina.app.command('family', 'LeaveFamily', { familyId });
    expect(await ofMarina.call(WHO)).toMatchObject({ code: 'access_not_granted' });
    await marina.app.command('family', 'CreateFamily', { name: 'Outra Família' });
    expect(await ofMarina.call(WHO)).toMatchObject({ code: 'access_not_granted' });
  });
});
