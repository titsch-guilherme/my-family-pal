// @vitest-environment jsdom
// RF-IA-CONVERSA-015 on the screen, over a scripted microphone, and the speech recognition of the browser behind it.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDictation } from '../src/adapters/inbound/ui/use-dictation.tsx';
import { browserDictation } from '../src/adapters/outbound/browser-dictation.ts';
import { AssistantDependenciesProvider } from '../src/di/assistant-dependencies.tsx';
import type { Dictation, DictationEnd, DictationListener, DictationSupport } from '../src/domain/dictation.ts';
import { button, DONE, field, open, PULL, Runtime, says, ScriptedGateway, ScriptedWorkouts, send, STARTED, write } from './harness.tsx';

class ScriptedMicrophone implements Dictation {
  readonly locales: string[] = [];
  stopped = 0;
  arrived: Promise<boolean> = Promise.resolve(true);
  #listener: DictationListener | undefined;
  readonly #support: DictationSupport;
  constructor(support: DictationSupport = 'ready') {
    this.#support = support;
  }
  support = () => Promise.resolve(this.#support);
  download = () => this.arrived;
  listen = (locale: string, listener: DictationListener) => {
    this.locales.push(locale);
    this.#listener = listener;
    return () => void (this.stopped += 1);
  };
  hear = (text: string) => act(async () => this.#listener?.onText(text));
  end = (reason: DictationEnd = 'ended') => act(async () => this.#listener?.onEnd(reason));
}

const opened = async (microphone = new ScriptedMicrophone(), workouts?: ScriptedWorkouts) => {
  const gateway = await open(new ScriptedGateway(), undefined, '/assistant', workouts, undefined, undefined, undefined, microphone);
  await act(async () => {});
  return { gateway, microphone };
};
const touch = (name: string) => act(async () => void fireEvent.click(button(name)));

afterEach(() => vi.unstubAllGlobals());

describe('RF-IA-CONVERSA-015 Ditado por voz', () => {
  it('[RF-IA-CONVERSA-015] C01 Ditar', async () => {
    const { microphone } = await opened();
    await touch('Ditar');
    expect(microphone.locales).toEqual(['pt-BR']);
    expect(screen.getByText('Ouvindo…', { selector: '[role=status]' })).toBeTruthy();
    expect(button('Parar de ouvir').getAttribute('aria-pressed')).toBe('true');
    await microphone.hear('quanto de');
    expect(field().value).toBe('quanto de');
    await microphone.hear('quanto de proteína eu comi hoje');
    expect(field().value).toBe('quanto de proteína eu comi hoje');
  });

  it('[RF-IA-CONVERSA-015] C02 Revisar antes de enviar', async () => {
    const { gateway, microphone } = await opened();
    write('Oi, ');
    await touch('Ditar');
    await microphone.hear('quanta proteína');
    await microphone.end();
    expect(field().value).toBe('Oi, quanta proteína');
    expect(screen.queryByText('Ouvindo…')).toBeNull();
    expect(gateway.requests).toEqual([]);
    await send('Oi, quanta proteína eu comi?');
    expect(gateway.requests).toMatchObject([{ text: 'Oi, quanta proteína eu comi?', dictated: true }]);
  });

  it('[RF-IA-CONVERSA-015] C03 Envio ao fim da fala no modo treino', async () => {
    const { gateway, microphone } = await opened(undefined, new ScriptedWorkouts(PULL));
    await touch('Continuar com o assistente');
    await touch('Ditar');
    await microphone.hear('fiz dez com trinta');
    expect(gateway.requests).toEqual([]);
    await microphone.end();
    expect(gateway.requests).toMatchObject([{ text: 'fiz dez com trinta', dictated: true, sessionContext: expect.anything() }]);
    expect(field().value).toBe('');
  });

  it('keeps in the field, in the workout mode, what cannot go yet and what the person chose to stop', async () => {
    const { gateway, microphone } = await opened(undefined, new ScriptedWorkouts(PULL));
    await touch('Continuar com o assistente');
    await touch('Ditar');
    await microphone.hear('fiz dez');
    await touch('Como fazer');
    await microphone.end();
    expect(field().value).toBe('fiz dez');
    await gateway.say(STARTED, says('Assim.'), DONE, 'end');
    write('');
    await touch('Ditar');
    await microphone.hear('fiz oito');
    await touch('Parar de ouvir');
    await microphone.end();
    expect(field().value).toBe('fiz oito');
    expect(gateway.requests).toHaveLength(1);
  });

  it('[RF-IA-CONVERSA-015] C04 O servidor só recebe texto', async () => {
    const { gateway, microphone } = await opened();
    await touch('Ditar');
    await microphone.hear('bebi um copo de água');
    await touch('Enviar');
    expect(microphone.stopped).toBe(1);
    // What was still being heard does not write in the next message.
    await microphone.hear('bebi um copo de água gelada');
    expect(field().value).toBe('');
    expect(Object.keys(gateway.requests[0]!).sort()).toEqual(['clientMessageId', 'dictated', 'locale', 'text']);
    expect(screen.getByText('bebi um copo de água')).toBeTruthy();
    // The next one is typed.
    await gateway.say(STARTED, says('Certo.'), DONE, 'end');
    await send('obrigado');
    expect(gateway.requests[1]).not.toHaveProperty('dictated');
  });

  it('[RF-IA-CONVERSA-015] C05 Aparelho sem transcrição local', async () => {
    await opened(new ScriptedMicrophone('none'));
    expect(screen.queryByRole('button', { name: 'Ditar' })).toBeNull();
    expect(field().disabled).toBe(false);
    expect(field().placeholder).toBe('Mensagem para o assistente');
  });

  it('[RF-IA-CONVERSA-015] C06 Permissão negada', async () => {
    const { microphone } = await opened();
    await touch('Ditar');
    await microphone.end('denied');
    expect(screen.getByText('Permita o uso do microfone nas configurações para ditar.')).toBeTruthy();
    // Allowed meanwhile: the same button tries again.
    await touch('Ditar');
    expect(screen.queryByText('Permita o uso do microfone nas configurações para ditar.')).toBeNull();
    expect(microphone.locales).toHaveLength(2);
  });

  it('[RF-IA-CONVERSA-015] C07 Resposta em texto', async () => {
    const { gateway, microphone } = await opened();
    await touch('Ditar');
    await microphone.hear('oi');
    await touch('Enviar');
    await gateway.say(STARTED, says('Olá.'), DONE, 'end');
    expect(screen.getByText('Olá.')).toBeTruthy();
    expect(document.querySelector('audio')).toBeNull();
  });

  it('what is typed wins over what is still being said', async () => {
    const { microphone } = await opened();
    await touch('Ditar');
    await microphone.hear('quanta');
    write('quantas calorias');
    await microphone.hear('quanta proteína');
    expect(field().value).toBe('quantas calorias');
    expect(screen.queryByText('Ouvindo…')).toBeNull();
  });

  it('brings the language to the device on the first touch, and gives up when it does not come', async () => {
    const microphone = new ScriptedMicrophone('downloadable');
    let arrive = (_: boolean) => {};
    microphone.arrived = new Promise((resolve) => (arrive = resolve));
    await opened(microphone);
    await touch('Ditar');
    expect(field().placeholder).toBe('Carregando…');
    expect(button('Ditar').disabled).toBe(true);
    expect(microphone.locales).toEqual([]);
    await act(async () => arrive(false));
    expect(screen.queryByRole('button', { name: 'Ditar' })).toBeNull();
  });
});

describe('the end of the speech', () => {
  const heard = async () => {
    const microphone = new ScriptedMicrophone();
    const onSpoken = vi.fn();
    const Field = () => {
      const [text, setText] = useState('');
      return useDictation({ text, onText: setText, onSpoken, disabled: false }).button;
    };
    render(
      <Runtime>
        <AssistantDependenciesProvider gateway={new ScriptedGateway()} dictation={microphone}>
          <Field />
        </AssistantDependenciesProvider>
      </Runtime>,
    );
    await act(async () => {});
    await touch('Ditar');
    return { microphone, onSpoken };
  };

  it('is told once, with what was said, when the person goes quiet', async () => {
    const { microphone, onSpoken } = await heard();
    await microphone.hear('fiz dez');
    await microphone.hear('fiz dez com trinta');
    expect(onSpoken).not.toHaveBeenCalled();
    await microphone.end();
    expect(onSpoken).toHaveBeenCalledExactlyOnceWith('fiz dez com trinta');
  });

  it('is not told when nothing was said, when the microphone was refused or cut, or when the person touches to stop', async () => {
    const { microphone, onSpoken } = await heard();
    await microphone.end();
    await touch('Ditar');
    await microphone.hear('fiz');
    await microphone.end('denied');
    await touch('Ditar');
    await microphone.hear('fiz dez');
    await microphone.end('interrupted');
    await touch('Ditar');
    await microphone.hear('fiz dez');
    await touch('Parar de ouvir');
    await microphone.end();
    expect(onSpoken).not.toHaveBeenCalled();
  });
});

describe('the speech recognition of the browser', () => {
  const made: Local[] = [];
  let state = 'available';
  class Local extends EventTarget {
    static available = vi.fn((_: unknown) => Promise.resolve(state));
    static install = vi.fn((_: unknown) => Promise.resolve(true));
    lang = '';
    interimResults = false;
    start = vi.fn();
    stop = vi.fn();
    #local = false;
    get processLocally() {
      return this.#local;
    }
    set processLocally(value: boolean) {
      this.#local = value;
    }
    constructor() {
      super();
      made.push(this);
    }
  }
  const OPTIONS = { langs: ['pt-BR'], processLocally: true, quality: 'dictation' };

  it('is used only when it works on the device', async () => {
    expect(await browserDictation.support('pt-BR')).toBe('none');
    // Of a browser that would send the audio away.
    vi.stubGlobal('webkitSpeechRecognition', class {});
    vi.stubGlobal('SpeechRecognition', class {});
    expect(await browserDictation.support('pt-BR')).toBe('none');
    const onEnd = vi.fn();
    browserDictation.listen('pt-BR', { onText: vi.fn(), onEnd });
    expect(onEnd).toHaveBeenCalledWith('unsupported');

    vi.stubGlobal('SpeechRecognition', Local);
    const found = [];
    for (state of ['available', 'downloadable', 'downloading', 'unavailable']) found.push(await browserDictation.support('pt-BR'));
    expect(found).toEqual(['ready', 'downloadable', 'downloadable', 'none']);
    expect(Local.available).toHaveBeenCalledWith(OPTIONS);
    expect(await browserDictation.download('pt-BR')).toBe(true);
    expect(Local.install).toHaveBeenCalledWith(OPTIONS);
    Local.install.mockRejectedValueOnce(new Error('NotAllowedError'));
    expect(await browserDictation.download('pt-BR')).toBe(false);
  });

  it('gives the text as it comes, and says why it ended', () => {
    vi.stubGlobal('SpeechRecognition', Local);
    const onText = vi.fn();
    const onEnd = vi.fn();
    const stop = browserDictation.listen('pt-BR', { onText, onEnd });
    const recognition = made.at(-1)!;
    expect(recognition).toMatchObject({ lang: 'pt-BR', interimResults: true, processLocally: true });
    recognition.dispatchEvent(Object.assign(new Event('result'), { results: [[{ transcript: 'quanta proteína' }], [{ transcript: ' eu comi ' }]] }));
    expect(onText).toHaveBeenCalledWith('quanta proteína eu comi');
    stop();
    expect(recognition.stop).toHaveBeenCalled();
    recognition.dispatchEvent(Object.assign(new Event('error'), { error: 'not-allowed' }));
    recognition.dispatchEvent(new Event('end'));
    expect(onEnd).toHaveBeenCalledExactlyOnceWith('denied');
  });

  it('tells the silence from what cut the speech', () => {
    vi.stubGlobal('SpeechRecognition', Local);
    const endAfter = (error?: string) => {
      const onEnd = vi.fn();
      browserDictation.listen('pt-BR', { onText: vi.fn(), onEnd });
      const recognition = made.at(-1)!;
      if (error) recognition.dispatchEvent(Object.assign(new Event('error'), { error }));
      recognition.dispatchEvent(new Event('end'));
      return onEnd.mock.calls;
    };
    expect(endAfter()).toEqual([['ended']]);
    expect(endAfter('no-speech')).toEqual([['ended']]);
    expect(endAfter('aborted')).toEqual([['interrupted']]);
    expect(endAfter('network')).toEqual([['interrupted']]);
  });
});
