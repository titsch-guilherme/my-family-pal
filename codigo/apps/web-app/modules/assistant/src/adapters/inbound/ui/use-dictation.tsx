// The microphone of the field (RF-IA-CONVERSA-015): the text appears while the person speaks, and stays there to be reviewed.

import { IconButton } from '@mfp/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import { joined, type DictationSupport } from '../../../domain/dictation.ts';
import { Glyph, MICROPHONE } from './Glyph.tsx';
import { t } from './texts.ts';

export interface DictationOfTheMessage {
  readonly listening: boolean;
  /** The language is on its way to the device. */
  readonly downloading: boolean;
  /** The person did not allow the microphone. */
  readonly denied: boolean;
  readonly available: boolean;
  /** Stops hearing, and nothing said from here on reaches the field. */
  readonly end: () => void;
  readonly button: ReactNode;
}

export function useDictation({ text, onText, disabled }: { readonly text: string; readonly onText: (text: string) => void; readonly disabled: boolean }): DictationOfTheMessage {
  const { dictation } = useAssistantDependencies();
  const locale = document.documentElement.lang === 'pt-BR' ? 'pt-BR' : 'en-US';
  const [support, setSupport] = useState<DictationSupport>('none');
  const [state, setState] = useState<'idle' | 'downloading' | 'listening' | 'denied'>('idle');
  /** The touch that is being answered. Whatever comes from an older one is ignored. */
  const turn = useRef<{ stop?: () => void } | undefined>(undefined);

  useEffect(() => {
    let left = false;
    void dictation.support(locale).then((found) => {
      if (!left) setSupport(found);
    });
    return () => {
      left = true;
      const mine = turn.current;
      turn.current = undefined;
      mine?.stop?.();
    };
  }, [dictation, locale]);

  const end = () => {
    const mine = turn.current;
    turn.current = undefined;
    mine?.stop?.();
    setState((before) => (before === 'denied' ? before : 'idle'));
  };
  const start = async () => {
    const mine: { stop?: () => void } = {};
    turn.current = mine;
    if (support === 'downloadable') {
      setState('downloading');
      const arrived = await dictation.download(locale);
      if (turn.current !== mine) return;
      setSupport(arrived ? 'ready' : 'none');
      if (!arrived) {
        setState('idle');
        return;
      }
    }
    setState('listening');
    mine.stop = dictation.listen(locale, {
      onText: (said) => {
        if (turn.current === mine) onText(joined(text, said));
      },
      onEnd: (reason) => {
        if (turn.current !== mine) return;
        turn.current = undefined;
        if (reason === 'unsupported') setSupport('none');
        setState(reason === 'denied' ? 'denied' : 'idle');
      },
    });
  };

  const listening = state === 'listening';
  return {
    listening,
    downloading: state === 'downloading',
    denied: state === 'denied',
    available: support !== 'none',
    end,
    button:
      support === 'none' ? undefined : listening ? (
        // What was already said still comes: the end is told by the device.
        <IconButton variant="filled" className="ast-listening" label={t.assistant.voice.stop} aria-pressed onClick={() => turn.current?.stop?.()}>
          <Glyph d={MICROPHONE} />
        </IconButton>
      ) : (
        <IconButton label={t.assistant.voice.start} disabled={disabled || state === 'downloading'} onClick={() => void start()}>
          <Glyph d={MICROPHONE} />
        </IconButton>
      ),
  };
}
