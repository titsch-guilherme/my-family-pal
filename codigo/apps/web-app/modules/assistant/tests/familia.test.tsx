// @vitest-environment jsdom
// The buttons of what depends on the device, and what the assistant changed for the rest of the app (RF-IA-CONVERSA-010).
import { configureMemberPreferences, type MemberPreferences } from '@mfp/web-navigation';
import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROTOTYPE_CONVERSATIONS } from '../src/adapters/outbound/fake-assistant-gateway.ts';
import type { Conversation, MessagePart } from '../src/domain/conversation.ts';
import { button, DONE, open, says, ScriptedGateway, send, setOnline, STARTED } from './harness.tsx';

const LINK = 'https://dev.my-family-pal.com/invite/abc';
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000 - 1_000).toISOString();
const showing = (...parts: readonly MessagePart[]): Conversation => ({ conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts }] });
const SHARE: MessagePart = { type: 'device_action', action: 'share_invite', labelKey: 'assistant.card.shareInvite', payloadRef: 'i1' };
const PREFERENCES: MessagePart = { type: 'result_card', actionId: 'act-1', domain: 'family', title: 'Preferências', link: { destination: 'family.preferences' } };
const click = (name: string) => act(async () => void fireEvent.click(button(name)));

const copying = (writeText: (text: string) => Promise<void>) => {
  const spy = vi.fn(writeText);
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: spy } });
  return spy;
};

afterEach(() => {
  vi.useRealTimers();
  configureMemberPreferences(null);
});

describe('RF-IA-CONVERSA-010 Ações que dependem do dispositivo', () => {
  it('[RF-IA-CONVERSA-010] C03 No web-app sem câmera: a resposta não oferece "Abrir leitor" e sugere buscar o alimento pelo nome', async () => {
    await open(new ScriptedGateway(), PROTOTYPE_CONVERSATIONS.leitor);
    expect(screen.getByText(/Me diga o nome do alimento/)).toBeTruthy();
    expect(screen.queryByText('Abrir leitor')).toBeNull();
  });

  it('reads the link only at the touch, and copies it for the person to send', async () => {
    const gateway = new ScriptedGateway();
    gateway.inviteAnswer = { url: LINK, name: 'Ana', type: 'join', expiresAt: inDays(5) };
    const written = copying(() => Promise.resolve());
    await open(gateway, showing(SHARE));
    expect(gateway.invitesRead).toEqual([]);
    await click('Compartilhar convite');
    expect(gateway.invitesRead).toEqual(['i1']);
    expect(screen.getByText(/envie para Ana .* Vale por 5 dias/)).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>('Link do convite').value).toBe(LINK);
    expect(written).not.toHaveBeenCalled();
    await click('Copiar link');
    expect(written).toHaveBeenCalledWith(LINK);
    expect(screen.getByText('Link copiado. Cole na conversa com Ana.')).toBeTruthy();
    await click('Fechar');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('says how to copy by hand when the browser does not copy', async () => {
    const gateway = new ScriptedGateway();
    gateway.inviteAnswer = { url: LINK, name: 'Lia', type: 'link', expiresAt: inDays(1) };
    copying(() => Promise.reject(new Error('blocked')));
    await open(gateway, showing(SHARE));
    await click('Compartilhar convite');
    expect(screen.getByRole('dialog', { name: 'Compartilhar convite de vínculo' })).toBeTruthy();
    expect(screen.queryByText(/Vale por/)).toBeNull();
    await click('Copiar link');
    expect(screen.getByText('Não foi possível copiar. Selecione o link e copie manualmente.')).toBeTruthy();
  });

  it('reads again by itself an invite that was just made, before saying that it failed', async () => {
    vi.useFakeTimers();
    const gateway = await open(new ScriptedGateway(), showing(SHARE));
    await click('Compartilhar convite');
    expect(gateway.invitesRead).toEqual(['i1']);
    expect(screen.queryByRole('dialog')).toBeNull();
    gateway.inviteAnswer = { url: LINK, name: 'Ana', type: 'join', expiresAt: inDays(5) };
    await act(() => vi.advanceTimersByTimeAsync(2_000));
    expect(gateway.invitesRead).toEqual(['i1', 'i1']);
    expect(screen.getByLabelText<HTMLInputElement>('Link do convite').value).toBe(LINK);
  });

  it('says so when the link cannot be read, and tries again at the next touch', async () => {
    vi.useFakeTimers();
    const gateway = await open(new ScriptedGateway(), showing(SHARE));
    await click('Compartilhar convite');
    await act(() => vi.advanceTimersByTimeAsync(2_000));
    expect(screen.getByText(/Não foi possível recuperar o link deste convite/)).toBeTruthy();
    await click('Fechar');
    await click('Compartilhar convite');
    await act(() => vi.advanceTimersByTimeAsync(2_000));
    expect(gateway.invitesRead).toEqual(['i1', 'i1', 'i1', 'i1']);
  });

  it('waits for the connection', async () => {
    await open(new ScriptedGateway(), showing(SHARE));
    await setOnline(false);
    expect(button('Compartilhar convite').disabled).toBe(true);
  });

  it('opens the preferences from their card', async () => {
    await open(new ScriptedGateway(), showing(PREFERENCES));
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe('/family/preferences');
  });

  it('reads the language and the units again after the assistant did something, and not before', async () => {
    const load = vi.fn((): Promise<MemberPreferences> => Promise.resolve({ dismissedNotices: [] }));
    configureMemberPreferences({ load, save: () => Promise.resolve() }, { storage: null });
    const gateway = await open();
    await send('usa libras');
    await gateway.say(STARTED, says('Pronto.'));
    expect(load).toHaveBeenCalledTimes(1);
    await gateway.say({ type: 'part.added', messageId: 'a1', partIndex: 1, part: PREFERENCES }, DONE, 'end');
    expect(load).toHaveBeenCalledTimes(2);
  });
});
