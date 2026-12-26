import { describe, expect, it } from 'vitest';
import { MAX_PHOTO_BYTES } from '../../src/domain/photo.ts';
import type { StreamEvent } from '../../src/domain/stream-event.ts';
import type { PhotoStore } from '../../src/ports/photo-store.ts';
import { conversationOf, makeChat, textOf } from '../chat.ts';
import { contractErrors, streamErrors } from '../contract.ts';
import { GUILHERME, as } from '../helpers.ts';
import { ScriptedModel, call, fail, say } from '../scripted-model.ts';

const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const PDF = new TextEncoder().encode('%PDF-1.7');

/** Photos already uploaded, by owner and id. */
class FakePhotos implements PhotoStore {
  readonly stored = new Map<string, Uint8Array>();
  readonly uploads: unknown[] = [];
  canDelete = true;

  put(attachmentId: string, bytes: Uint8Array = JPEG, userId = 'guilherme'): string {
    this.stored.set(`${userId}/${attachmentId}`, bytes);
    return attachmentId;
  }

  createUpload(userId: string, photo: object) {
    this.uploads.push({ userId, ...photo });
    return Promise.resolve({ uploadUrl: 'https://photos.example.com/signed', expiresAt: '2026-12-08T13:35:00.000Z' });
  }

  take(userId: string, attachmentId: string) {
    const key = `${userId}/${attachmentId}`;
    const bytes = this.stored.get(key);
    if (this.canDelete) this.stored.delete(key);
    return Promise.resolve({ bytes, discarded: this.canDelete });
  }
}

const withPhotos = async (model = new ScriptedModel(), overrides: Parameters<typeof makeChat>[1] = {}) => {
  const photos = new FakePhotos();
  return { photos, chat: await makeChat(model, { photos, ...overrides }) };
};
const partsOf = (events: readonly StreamEvent[]) => events.flatMap((event) => (event.type === 'part.added' ? [event.part] : []));
const asDependent = { members: { read: () => Promise.resolve({ ...GUILHERME, role: 'dependent' as const }) } };

describe('RF-IA-CONVERSA-014 Foto na conversa', () => {
  it('reads the photo once, deletes it and keeps only the mark of it', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(say('É um prato de arroz.'), say('Não vejo mais a foto.')));
    const { events } = await chat.send({ text: 'o que é isso?', attachmentId: photos.put('photo-1') });
    expect(events.flatMap(streamErrors)).toEqual([]);
    expect(textOf(events)).toBe('É um prato de arroz.');
    expect(chat.model.requests[0]?.messages).toEqual([{ role: 'user', text: '[card {"photo":"sent"}]\no que é isso?', photo: { format: 'jpeg', bytes: JPEG } }]);
    expect(photos.stored.size).toBe(0);

    const conversationId = conversationOf(events);
    const read = await chat.read(conversationId);
    expect(contractErrors('GetConversation', read)).toEqual([]);
    expect(read.messages[0].parts).toEqual([{ type: 'attachment', kind: 'image', state: 'discarded' }, { type: 'text', text: 'o que é isso?' }]);

    await chat.send({ text: 'e agora?', conversationId });
    expect(chat.model.requests[1]?.messages.map((each) => 'photo' in each)).toEqual([false, false, false]);
  });

  it('a photo alone is a request, and names the conversation', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(say('Ok.')));
    const { events } = await chat.send({ attachmentId: photos.put('photo-1') });
    expect(await chat.read(conversationOf(events))).toMatchObject({ title: 'Foto enviada', messages: [{ parts: [{ type: 'attachment' }] }, {}] });
  });

  it('goes again to the model in every step of the request, and only there', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(call('search_foods', { text: 'aveia' }), say('Achei.')));
    await chat.send({ text: 'procura', attachmentId: photos.put('photo-1') });
    expect(chat.model.requests.map(({ messages }) => messages.filter((each) => 'photo' in each).length)).toEqual([1, 1]);
    expect(JSON.stringify(chat.calls)).not.toContain('photo');
  });

  it('[RF-IA-CONVERSA-014] C05 Foto de embalagem', async () => {
    const both = { calls: [['search_foods', { text: 'aveia em flocos' }], ['lookup_food_by_barcode', {}]] as const };
    const { chat, photos } = await withPhotos(new ScriptedModel(both, say('Encontrei a aveia em flocos.')), {
      service: () => Response.json({ items: [{ foodId: 'food-1', name: 'Aveia em flocos' }] }),
    });
    const { events } = await chat.send({ text: 'o que é isto?', attachmentId: photos.put('photo-1') }, 'guilherme', { 'x-client-platform': 'android' });
    expect(partsOf(events)).toEqual([{ type: 'device_action', action: 'open_barcode_scanner', labelKey: 'assistant.card.openScanner', state: 'available' }]);
    expect(chat.calls).toMatchObject([{ query: 'SearchFoods', params: { text: 'aveia em flocos' } }]);
    expect(textOf(events)).toBe('Encontrei a aveia em flocos.');
  });

  it('says that the photo stays until it expires when it could not be deleted', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(say('Ok.')));
    photos.canDelete = false;
    const { events } = await chat.send({ attachmentId: photos.put('photo-1') });
    expect((await chat.read(conversationOf(events))).messages[0].parts).toEqual([{ type: 'attachment', kind: 'image', state: 'sent' }]);
  });

  it('counts the photo, and not its bytes, in a call cut halfway', async () => {
    const big = new Uint8Array(1_000_000);
    big.set(JPEG);
    const { chat, photos } = await withPhotos(new ScriptedModel({ deltas: ['Um'], fails: false }));
    const lines: string[] = [];
    const logged = await makeChat(new ScriptedModel({ deltas: ['Um'], fails: false }), { photos }, { write: (line) => void lines.push(line) });
    await logged.send({ attachmentId: photos.put('photo-1', big) });
    const input = Number(/"input_tokens":(\d+)/.exec(lines.join(''))?.[1]);
    expect(input).toBeGreaterThan(1_600);
    expect(input).toBeLessThan(60_000);
    expect(chat.model.requests).toEqual([]);
  });

  it('the photo of someone else is not found', async () => {
    const { chat, photos } = await withPhotos();
    const { events } = await chat.send({ text: 'oi', attachmentId: photos.put('photo-1', JPEG, 'marina') });
    expect(events).toMatchObject([{ type: 'message.failed', notice: { messageKey: 'assistant.photo.unreadable' } }]);
    expect(photos.stored.size).toBe(1);
  });

  it('a request refused by a limit does not leave the photo behind', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(), { availability: { read: () => Promise.resolve({ state: 'limit_reached', resetsOn: '2027-01-01' }) } });
    await chat.send({ text: 'oi', attachmentId: photos.put('photo-1') });
    expect(photos.stored.size).toBe(0);
  });

  it('[RF-IA-CONVERSA-014] C12 Foto do dependente ainda não liberada no ambiente: is offered to adults, where there is a store for it', async () => {
    const offered = async (overrides: Parameters<typeof makeChat>[1]) =>
      (await (await makeChat(new ScriptedModel(), overrides)).app.inject({ url: '/agent/v1/queries/GetAssistantStart', headers: as('guilherme') })).json().photoInput;
    const photos = new FakePhotos();
    expect(await offered({ photos })).toBe(true);
    expect(await offered({ photos, ...asDependent })).toBe(false);
    expect(await offered({})).toBe(false);
  });

  it('[RF-IA-CONVERSA-014] C12 Foto do dependente ainda não liberada no ambiente: refuses the photo, even without the button', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(), asDependent);
    expect((await chat.post('CreateAttachmentUpload', { contentType: 'image/jpeg', sizeBytes: 10 }, 'guilherme')).json()).toMatchObject({ status: 403, code: 'adults-only' });
    expect((await chat.send({ attachmentId: photos.put('photo-1') })).problem).toMatchObject({ status: 403, code: 'adults-only' });
  });

  it('[RF-IA-CONVERSA-014] C11 Dependente com conta manda uma foto', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(say('É um prato de arroz.')), { ...asDependent, dependentPhotos: true });
    expect((await chat.app.inject({ url: '/agent/v1/queries/GetAssistantStart', headers: as('guilherme') })).json().photoInput).toBe(true);
    expect((await chat.post('CreateAttachmentUpload', { contentType: 'image/jpeg', sizeBytes: 10 }, 'guilherme')).statusCode).toBe(200);
    const { events } = await chat.send({ text: 'o que é isso?', attachmentId: photos.put('photo-1') });
    expect(textOf(events)).toBe('É um prato de arroz.');
    expect(photos.stored.size).toBe(0);
    // What the photo is for does not change what they may do: only the tools of a dependent, and the button of the photo.
    const tools = chat.model.requests[0]?.tools.map(({ name }) => name) ?? [];
    expect(tools).toContain('pick_photo');
    expect(tools).not.toContain('propose_recipe');
  });
});

describe('RF-IA-RECEITA-001 Criar uma receita a partir de foto ou de texto', () => {
  it('[RF-IA-RECEITA-001] C09 Foto não é guardada', async () => {
    const { chat, photos } = await withPhotos(new ScriptedModel(fail(false)));
    const { events } = await chat.send({ text: 'cria essa receita', attachmentId: photos.put('photo-1') });
    expect(events.at(-1)).toMatchObject({ type: 'message.failed' });
    expect(photos.stored.size).toBe(0);
  });

  it('[RF-IA-RECEITA-001] C10 Arquivo não aceito', async () => {
    const { chat, photos } = await withPhotos();
    const ask = (contentType: string, sizeBytes: number) => chat.post('CreateAttachmentUpload', { contentType, sizeBytes }, 'guilherme');
    expect((await ask('image/jpeg', 10 * 1024 * 1024)).json().result).toMatchObject({ attachmentId: expect.stringMatching(/^\w{26}$/), uploadUrl: 'https://photos.example.com/signed' });
    expect((await ask('image/jpeg', 10 * 1024 * 1024 + 1)).statusCode).toBe(400);
    expect((await ask('application/pdf', 10)).statusCode).toBe(400);
    // The model does not read it: the device converts it first.
    expect((await ask('image/heic', 10)).statusCode).toBe(400);
    expect(photos.uploads).toHaveLength(1);

    // What was declared as a photo and is not one, or is too large for the model, never reaches it.
    const large = new Uint8Array(MAX_PHOTO_BYTES + 1);
    large.set(JPEG);
    for (const bytes of [PDF, large]) {
      const { events } = await chat.send({ text: 'cria essa receita', attachmentId: photos.put('photo-1', bytes) });
      expect(events).toMatchObject([{ type: 'message.failed', notice: { messageKey: 'assistant.photo.unreadable' } }]);
    }
    expect(await chat.list()).toEqual([]);
    expect(chat.model.requests).toEqual([]);
  });
});

describe('RF-IA-RECEITA-001 Escolher a foto', () => {
  const toolsOf = ({ model }: { readonly model: ScriptedModel }) => model.requests[0]?.tools.map(({ name }) => name);

  it('answers with the button that opens the camera or the gallery', async () => {
    const { chat } = await withPhotos(new ScriptedModel(call('pick_photo', {}), say('Escolha a foto da receita.')));
    const { events } = await chat.send('quero criar uma receita por foto');
    expect(events.flatMap(streamErrors)).toEqual([]);
    const button = { type: 'device_action', action: 'pick_photo', labelKey: 'assistant.card.pickPhoto', state: 'available' };
    expect(partsOf(events)).toEqual([button]);
    const read = await chat.read(conversationOf(events));
    expect(contractErrors('GetConversation', read)).toEqual([]);
    expect(read.messages[1].parts.at(-1)).toEqual(button);
    expect(chat.calls).toEqual([]);
  });

  it('is only for adults, and only where there are photos', async () => {
    const adult = await withPhotos(new ScriptedModel(say('Oi.')));
    await adult.chat.send('oi');
    expect(toolsOf(adult.chat)).toContain('pick_photo');
    const dependent = await withPhotos(new ScriptedModel(say('Oi.')), asDependent);
    await dependent.chat.send('oi');
    expect(toolsOf(dependent.chat)).not.toContain('pick_photo');
    const without = await makeChat(new ScriptedModel(say('Oi.')));
    await without.send('oi');
    expect(toolsOf(without)).not.toContain('pick_photo');
  });
});
