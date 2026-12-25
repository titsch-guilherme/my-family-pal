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

interface DictationOptions {
  readonly text: string;
  readonly onText: (text: string) => void;
  /** The person went quiet with this in the field. Not called when they touch the button to stop: then they want to review it. */
  readonly onSpoken?: ((text: string) => void) | undefined;
  readonly disabled: boolean;
  /** The microphone is the main way to answer here. */
  readonly prominent?: boolean;
}

/** What the touch that started it knows of its own dictation. */
interface Turn {
  stop?: () => void;
  said?: string | undefined;
  touched?: true;
}

export function useDictation({ text, onText, onSpoken, disabled, prominent = false }: DictationOptions): DictationOfTheMessage {
  const { dictation } = useAssistantDependencies();
  const locale = document.documentElement.lang === 'pt-BR' ? 'pt-BR' : 'en-US';
  const [support, setSupport] = useState<DictationSupport>('none');
  const [state, setState] = useState<'idle' | 'downloading' | 'listening' | 'denied'>('idle');
  /** The touch that is being answered. Whatever comes from an older one is ignored. */
  const turn = useRef<Turn | undefined>(undefined);
  /** The screen may have changed since the touch. */
  const spoken = useRef(onSpoken);
  useEffect(() => {
    spoken.current = onSpoken;
  });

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
    const mine: Turn = {};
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
        if (turn.current !== mine) return;
        mine.said = said === '' ? undefined : joined(text, said);
        onText(joined(text, said));
      },
      onEnd: (reason) => {
        if (turn.current !== mine) return;
        turn.current = undefined;
        if (reason === 'unsupported') setSupport('none');
        setState(reason === 'denied' ? 'denied' : 'idle');
        if (reason === 'ended' && mine.said && !mine.touched) spoken.current?.(mine.said);
      },
    });
  };

  /** What was already said still comes: the end is told by the device. */
  const stopHearing = () => {
    if (!turn.current) return;
    turn.current.touched = true;
    turn.current.stop?.();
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
        <IconButton variant="filled" className="ast-listening" label={t.assistant.voice.stop} aria-pressed onClick={stopHearing}>
          <Glyph d={MICROPHONE} />
        </IconButton>
      ) : (
        <IconButton variant={prominent ? 'tonal' : 'standard'} label={t.assistant.voice.start} disabled={disabled || state === 'downloading'} onClick={() => void start()}>
          <Glyph d={MICROPHONE} />
        </IconButton>
      ),
  };
}
