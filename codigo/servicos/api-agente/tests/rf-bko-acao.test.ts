import { describe, expect, it } from 'vitest';
import { makeChat, type Service } from './chat.ts';
import { HttpMemberContextReader } from '../src/adapters/outbound/tools/http-member-context-reader.ts';
import { ServiceClient } from '../src/adapters/outbound/tools/service-client.ts';
import { KEY, as } from './helpers.ts';
import { ScriptedModel, say } from './scripted-model.ts';

const blocked = () => Response.json({ code: 'account-blocked', status: 403 }, { status: 403 });
const context = () => Response.json({ userId: 'guilherme', displayName: 'Guilherme', family: { familyId: 'fam-1', name: 'F', memberId: 'guilherme', kind: 'adult', role: 'admin' } });

/** One finished conversation of someone the team blocks afterwards. */
const setup = async () => {
  let family: Service = context;
  const service: Service = (made) => (made.query === 'GetMyPreferences' ? Response.json({}) : family(made));
  const members = new HttpMemberContextReader(new ServiceClient('https://api.example.com', async (href) => await service({ query: new URL(href).pathname.split('/').at(-1) ?? '', params: {}, headers: {} })));
  const chat = await makeChat(new ScriptedModel(say('Oi!')), { members });
  await chat.send('Olá');
  const [{ conversationId }] = (await chat.list()) as [{ conversationId: string }];
  const [, answer] = (await chat.read(conversationId)).messages as [unknown, { messageId: string }];
  const ask = async (url: string) => (await chat.app.inject({ url: `/agent/v1/queries/${url}`, headers: as('guilherme') })).json();
  const tell = async (name: string, payload: object) =>
    (await chat.app.inject({ method: 'POST', url: `/agent/v1/commands/${name}`, headers: { ...as('guilherme'), 'idempotency-key': KEY }, payload })).json();
  return { chat, conversationId, messageId: answer.messageId, ask, tell, answerWith: (next: Service) => void (family = next) };
};

describe('[RF-BKO-ACAO-001] the assistant refuses who the team blocked', () => {
  it('[RF-BKO-ACAO-001] C02 while the token is still good, neither the chat nor the history answers, and nothing is erased', async () => {
    const { chat, conversationId, messageId, ask, tell, answerWith } = await setup();
    answerWith(blocked);
    const refused = { status: 403, code: 'account-blocked' };
    expect((await chat.send('Olá?')).problem).toMatchObject(refused);
    expect(await ask('ListConversations')).toMatchObject(refused);
    expect(await ask(`GetConversation?conversationId=${conversationId}`)).toMatchObject(refused);
    expect(await tell('RateAssistantMessage', { conversationId, messageId, rating: 'helped' })).toMatchObject(refused);
    expect(await tell('DeleteConversation', { conversationId })).toMatchObject(refused);
    expect(await tell('DeleteAllConversations', {})).toMatchObject(refused);
    answerWith(context);
    expect(await chat.list()).toHaveLength(1);
  });

  it('[RF-BKO-ACAO-001] C02 any other refusal keeps the general code', async () => {
    const { ask, answerWith } = await setup();
    answerWith(() => Response.json({ code: 'something-else' }, { status: 403 }));
    expect(await ask('ListConversations')).toMatchObject({ status: 403, code: 'forbidden' });
    answerWith(() => new Response('not json', { status: 403 }));
    expect(await ask('ListConversations')).toMatchObject({ status: 403, code: 'forbidden' });
  });

  it('who has no account or family yet still reaches the own history', async () => {
    const { chat, answerWith } = await setup();
    answerWith(() => new Response(null, { status: 404 }));
    expect(await chat.list()).toHaveLength(1);
  });
});
