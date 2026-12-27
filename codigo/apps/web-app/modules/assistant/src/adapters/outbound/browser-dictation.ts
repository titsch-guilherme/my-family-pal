// Web Speech API, only where the browser recognizes speech on the device itself: in the others the audio would go to the
// maker of the browser (ADR-0064). `webkitSpeechRecognition` is never used: it has no way to ask for that.
// https://developer.mozilla.org/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API#on-device_speech_recognition

import type { Dictation, DictationEnd } from '../../domain/dictation.ts';

interface Recognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  processLocally: boolean;
  start(): void;
  stop(): void;
}
interface Options {
  readonly langs: readonly string[];
  readonly processLocally: true;
  readonly quality: 'dictation';
}
interface RecognitionClass {
  new (): Recognition;
  readonly prototype: Recognition;
  available(options: Options): Promise<'available' | 'downloading' | 'downloadable' | 'unavailable'>;
  install(options: Options): Promise<boolean>;
}
type ResultEvent = Event & { readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }>> };

const ENDS: Readonly<Record<string, DictationEnd>> = {
  // Silence from the start.
  'no-speech': 'ended',
  'not-allowed': 'denied',
  'audio-capture': 'denied',
  'service-not-allowed': 'unsupported',
  'language-not-supported': 'unsupported',
};

/** A browser that does not know `processLocally` would take it and send the audio away all the same. */
function local(): RecognitionClass | undefined {
  const found = (globalThis as { readonly SpeechRecognition?: RecognitionClass }).SpeechRecognition;
  return found && 'processLocally' in found.prototype && typeof found.available === 'function' ? found : undefined;
}
const optionsFor = (locale: string): Options => ({ langs: [locale], processLocally: true, quality: 'dictation' });

export const browserDictation: Dictation = {
  async support(locale) {
    const state = await local()
      ?.available(optionsFor(locale))
      .catch(() => undefined);
    if (state === 'available') return 'ready';
    return state === 'downloadable' || state === 'downloading' ? 'downloadable' : 'none';
  },

  async download(locale) {
    return (await local()?.install(optionsFor(locale)).catch(() => false)) ?? false;
  },

  listen(locale, { onText, onEnd }) {
    const Local = local();
    if (!Local) {
      onEnd('unsupported');
      return () => undefined;
    }
    const recognition = new Local();
    recognition.lang = locale;
    recognition.interimResults = true;
    recognition.processLocally = true;
    let reason: DictationEnd = 'ended';
    recognition.addEventListener('result', (event) => {
      onText(
        Array.from((event as ResultEvent).results, (result) => result[0]?.transcript ?? '')
          .join('')
          .trim(),
      );
    });
    recognition.addEventListener('error', (event) => {
      reason = ENDS[(event as Event & { readonly error: string }).error] ?? 'interrupted';
    });
    // Always comes after an error, too.
    recognition.addEventListener('end', () => onEnd(reason), { once: true });
    recognition.start();
    return () => recognition.stop();
  },
};
