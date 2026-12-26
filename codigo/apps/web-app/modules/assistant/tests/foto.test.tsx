// @vitest-environment jsdom
// RF-IA-CONVERSA-014 and the photo of RF-IA-RECEITA-001 on the screen, over a scripted gateway.
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reducePhoto } from '../src/adapters/outbound/canvas-photo-reducer.ts';
import { cutId, readAgain, type Conversation, type Message } from '../src/domain/conversation.ts';
import { fitted, isAcceptedPhoto, type ReducePhoto } from '../src/domain/photo.ts';
import { button, DONE, field, open, says, ScriptedGateway, send, setOnline, START, STARTED, write } from './harness.tsx';

const REDUCED = new Blob(['reduced'], { type: 'image/jpeg' });
const file = (type = 'image/jpeg', size = 5) => {
  const photo = new File(['photo'], 'almoco', { type });
  Object.defineProperty(photo, 'size', { value: size });
  return photo;
};
const inputs = () => [...document.querySelectorAll<HTMLInputElement>('input[type=file]')];
const gallery = () => inputs().find((input) => !input.hasAttribute('capture'))!;
const camera = () => inputs().find((input) => input.hasAttribute('capture'))!;
const choose = (photo = file(), input = gallery()) =>
  act(async () => {
    Object.defineProperty(input, 'files', { configurable: true, value: [photo] });
    fireEvent.change(input);
  });
const opened = async (conversation?: Conversation, reduce: ReducePhoto = () => Promise.resolve(REDUCED)) => {
  const gateway = await open(new ScriptedGateway({ ...START, photoInput: true }), conversation, '/assistant', undefined, undefined, reduce);
  await screen.findByRole('button', { name: 'Anexar foto' });
  return gateway;
};
const thumbs = () => document.querySelectorAll('.ast-thumb img');
const onTouch = (matches: boolean) => vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }));

beforeEach(() => {
  let next = 0;
  URL.createObjectURL = vi.fn(() => `blob:photo-${(next += 1)}`);
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => vi.unstubAllGlobals());

describe('RF-IA-CONVERSA-014 Foto na conversa', () => {
  it('[RF-IA-CONVERSA-014] C01 Anexar uma foto', async () => {
    onTouch(true);
    await opened();
    const clicked: string[] = [];
    camera().click = () => clicked.push('camera');
    gallery().click = () => clicked.push('gallery');
    fireEvent.click(button('Anexar foto'));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Anexar foto' })).getByRole('button', { name: 'Escolher da galeria' }));
    fireEvent.click(button('Anexar foto'));
    fireEvent.click(button('Tirar foto'));
    expect(clicked).toEqual(['gallery', 'camera']);
    expect(screen.queryByRole('dialog')).toBeNull();

    await choose(file(), camera());
    expect(thumbs()).toHaveLength(1);
    expect(screen.getByText('A foto não fica guardada.')).toBeTruthy();
    expect(document.activeElement).toBe(field());
    fireEvent.click(button('Remover foto'));
    expect(thumbs()).toHaveLength(0);
    expect(button('Enviar').disabled).toBe(true);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:photo-1');
  });

  it('a computer goes straight to its files', async () => {
    onTouch(false);
    await opened();
    const click = vi.fn();
    gallery().click = click;
    fireEvent.click(button('Anexar foto'));
    expect(click).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('[RF-IA-CONVERSA-014] C11 Dependente com conta manda uma foto', async () => {
    const lia = { ...START, actingAs: { memberId: 'lia', displayName: 'Lia' }, photoInput: true };
    const gateway = await open(new ScriptedGateway(lia), undefined, '/assistant', undefined, undefined, () => Promise.resolve(REDUCED));
    await choose();
    await send('o que é isto?');
    expect(gateway.requests).toMatchObject([{ text: 'o que é isto?', photo: REDUCED }]);
  });

  it('[RF-IA-CONVERSA-014] C12 Foto do dependente ainda não liberada no ambiente', async () => {
    await open(new ScriptedGateway({ ...START, actingAs: { memberId: 'lia', displayName: 'Lia' }, photoInput: false }));
    expect(field()).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Anexar foto' })).toBeNull();
  });

  it('[RF-IA-CONVERSA-014] C02 Foto enviada', async () => {
    const gateway = await opened();
    await choose();
    await send('registra meu almoço');
    expect(gateway.requests).toMatchObject([{ text: 'registra meu almoço', photo: REDUCED }]);
    expect(thumbs()).toHaveLength(1);
    expect(screen.getByText('Foto enviada')).toBeTruthy();
    expect(screen.queryByText('A foto não fica guardada.')).toBeNull();
    await gateway.say(STARTED, says('Certo.'), DONE, 'end');
    // The next one goes without it.
    await send('e a sobremesa?');
    expect(gateway.requests[1]).not.toHaveProperty('photo');
  });

  it('a photo goes alone, and again when it did not arrive', async () => {
    const gateway = await opened();
    await choose();
    await act(async () => void fireEvent.click(button('Enviar')));
    await gateway.say(new Error('offline'));
    expect(screen.getByText('Não enviada')).toBeTruthy();
    await act(async () => void fireEvent.click(button('Tentar de novo')));
    const [first, second] = gateway.requests;
    expect(second).toMatchObject({ text: '', photo: REDUCED, clientMessageId: first!.clientMessageId });
  });

  it('the photo stays on the screen when the conversation is read again', async () => {
    const gateway = await opened();
    await choose();
    await send('registra meu almoço');
    gateway.stored = {
      conversationId: 'c1',
      messages: [
        { messageId: 'stored-1', role: 'user', state: 'complete', parts: [{ type: 'attachment', kind: 'image', state: 'discarded' }, { type: 'text', text: 'registra meu almoço' }] },
        { messageId: 'a1', role: 'assistant', state: 'complete', parts: [{ type: 'text', text: 'Pronto.' }] },
      ],
    };
    await gateway.say(STARTED, says('Pro'), 'end');
    await screen.findByText('Pronto.');
    expect(thumbs()).toHaveLength(1);
  });

  it('"Parar" while the photo goes up sends nothing, and the message stays to be sent again', async () => {
    const gateway = await opened();
    await choose();
    await send('registra meu almoço');
    await gateway.say(STARTED, says('Pronto.'), DONE, 'end');
    let goUp = () => {};
    gateway.uploads = new Promise((resolve) => (goUp = resolve));
    await choose();
    await send('e o jantar');
    fireEvent.click(button('Parar'));
    await act(async () => goUp());
    expect(gateway.requests).toHaveLength(1);
    expect(gateway.reads).toBe(0);
    expect(screen.getByText('Não enviada')).toBeTruthy();
    expect(thumbs()).toHaveLength(2);
    await act(async () => void fireEvent.click(button('Tentar de novo')));
    expect(gateway.requests[1]).toMatchObject({ text: 'e o jantar', photo: REDUCED });
  });

  it('each photo goes back to its own request', () => {
    const [first, second] = [new Blob(['1']), new Blob(['2'])];
    const asks = (messageId: string, photo?: Blob): Message => ({ messageId, role: 'user', state: 'complete', parts: [{ type: 'attachment', kind: 'image', state: 'discarded' }], ...(photo ? { photo } : {}) });
    const answers = (messageId: string): Message => ({ messageId, role: 'assistant', state: 'complete', parts: [] });
    const photosOf = (shown: readonly Message[], stored: readonly Message[]) => readAgain({ messages: shown }, { messages: stored }).messages.map(({ photo }) => photo);
    // The second one was stopped before the service said which answer it was.
    const shown = [asks('q1', first), answers('a1'), asks('q2', second), answers(cutId('q2'))];
    expect(photosOf(shown, [asks('s1'), answers('a1'), asks('s2'), answers('a2')])).toEqual([first, undefined, second, undefined]);
    // It never got there.
    expect(photosOf(shown, [asks('s1'), answers('a1')])).toEqual([first, undefined]);
    expect(photosOf([answers('a0'), ...shown.slice(2)], [asks('s0'), answers('a0')])).toEqual([undefined, undefined]);
  });

  it('there is nothing to try again when the photo was sent from another device, alone', async () => {
    const failed: Message = { messageId: 'a1', role: 'assistant', state: 'failed', parts: [{ type: 'notice', kind: 'error', messageKey: 'assistant.error.failed', retry: true }] };
    const alone: Message = { messageId: 'q', role: 'user', state: 'complete', parts: [{ type: 'attachment', kind: 'image', state: 'discarded' }] };
    await opened({ conversationId: 'c1', messages: [alone, failed] });
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
    cleanup();
    await opened({ conversationId: 'c1', messages: [{ ...alone, parts: [...alone.parts, { type: 'text', text: 'registra' }] }, failed] });
    expect(button('Tentar de novo')).toBeTruthy();
  });

  it('[RF-IA-CONVERSA-014] C10 Histórico', async () => {
    await opened({ conversationId: 'c1', messages: [{ messageId: 'q', role: 'user', state: 'complete', parts: [{ type: 'attachment', kind: 'image', state: 'discarded' }, { type: 'text', text: 'registra meu almoço' }] }] });
    expect(screen.getByText('Foto enviada')).toBeTruthy();
    expect(thumbs()).toHaveLength(0);
  });

  it('the message waits while the photo is being reduced, and the last one chosen counts', async () => {
    const waiting: ((photo: Blob) => void)[] = [];
    const gateway = await opened(undefined, () => new Promise((resolve) => waiting.push(resolve)));
    write('registra meu almoço');
    await choose();
    expect(button('Enviar').disabled).toBe(true);
    await choose();
    const second = new Blob(['second'], { type: 'image/jpeg' });
    await act(async () => {
      waiting[1]!(second);
      waiting[0]!(REDUCED);
    });
    await act(async () => void fireEvent.click(button('Enviar')));
    expect(gateway.requests).toMatchObject([{ photo: second }]);
  });

  it('there is no button where photos cannot be sent', async () => {
    await open(undefined, { conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts: [{ type: 'device_action', action: 'pick_photo' }] }] });
    await screen.findByText('Em nome de Guilherme');
    expect(screen.queryByRole('button', { name: 'Anexar foto' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Escolher foto' })).toBeNull();
  });

  it('without a connection the photo waits with the text', async () => {
    await opened();
    await choose();
    await setOnline(false);
    expect(thumbs()).toHaveLength(1);
    expect(field().disabled).toBe(false);
  });
});

describe('RF-IA-RECEITA-001 Criar uma receita a partir de foto ou de texto', () => {
  it('[RF-IA-RECEITA-001] C02 Escolher a foto', async () => {
    onTouch(true);
    await opened({ conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts: [{ type: 'text', text: 'Tire uma foto da receita.' }, { type: 'device_action', action: 'pick_photo' }] }] });
    fireEvent.click(button('Escolher foto'));
    expect(button('Tirar foto')).toBeTruthy();
    expect(button('Escolher da galeria')).toBeTruthy();
  });

  it('[RF-IA-RECEITA-001] C09 Foto não é guardada', async () => {
    await opened();
    await choose();
    expect(screen.getByText('A foto não fica guardada.')).toBeTruthy();
  });

  it('[RF-IA-RECEITA-001] C10 Arquivo não aceito', async () => {
    const reduce = vi.fn<ReducePhoto>(() => Promise.reject(new Error('not a picture')));
    await opened(undefined, reduce);
    await choose(file('application/pdf'));
    expect(screen.getByRole('alert').textContent).toBe('Envie uma foto de até 10 MB.');
    await choose(file('image/jpeg', 10 * 1024 * 1024 + 1));
    expect(screen.getByRole('alert').textContent).toBe('Envie uma foto de até 10 MB.');
    expect(reduce).not.toHaveBeenCalled();
    // Another request leaves the refusal behind.
    await act(async () => void fireEvent.click(button('Montar o cardápio da semana')));
    expect(screen.queryByRole('alert')).toBeNull();
    // The right type, but it does not open.
    await choose();
    expect(screen.getByRole('alert').textContent).toBe('Não consegui ler a foto. Tente outra, com mais luz.');
    expect(thumbs()).toHaveLength(0);
  });
});

describe('the photo that leaves the device', () => {
  it('fits in 2,048 pixels and never grows', () => {
    expect(fitted(4032, 3024)).toEqual({ width: 2048, height: 1536 });
    expect(fitted(3000, 6000)).toEqual({ width: 1024, height: 2048 });
    expect(fitted(800, 600)).toEqual({ width: 800, height: 600 });
  });

  it('may come without a type, never empty', () => {
    expect(isAcceptedPhoto({ size: 5, type: '' })).toBe(true);
    expect(isAcceptedPhoto({ size: 0, type: 'image/png' })).toBe(false);
  });

  it('is drawn again as a JPEG, with less quality until it fits', async () => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', () => Promise.resolve({ width: 4032, height: 3024, close }));
    const drawn = { fillRect: vi.fn(), drawImage: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(drawn as unknown as RenderingContext);
    const sizes = [5_000_000, 3_000_000];
    const qualities: unknown[] = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, type, quality) => {
      qualities.push(quality);
      done(file(type, sizes[qualities.length - 1]));
    });
    expect((await reducePhoto(file())).size).toBe(3_000_000);
    expect(drawn.drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 2048, 1536);
    expect(qualities).toEqual([0.85, 0.7]);
    expect(close).toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
