// The microphone of the local build: hears what the approved prototype shows, without a microphone and without a permission.

import type { Dictation } from '../../domain/dictation.ts';

const SAID = 'quanta proteína comi hoje';

export const createFakeDictation = (state: string): Dictation => ({
  support: () => Promise.resolve(state === 'sem-ditado' ? 'none' : 'ready'),
  download: () => Promise.resolve(true),
  listen(_locale, { onText, onEnd }) {
    let open = true;
    const end = (reason: 'ended' | 'denied') => {
      if (open) onEnd(reason);
      open = false;
    };
    if (state === 'microfone-negado') queueMicrotask(() => end('denied'));
    else queueMicrotask(() => onText(SAID));
    return () => end('ended');
  },
});
