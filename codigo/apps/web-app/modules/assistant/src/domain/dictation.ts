// Dictation (RN-IA-CONVERSA-020, ADR-0064): speech becomes text on the device, and only the text goes anywhere.

/** `downloadable`: the device can, once it has the language. */
export type DictationSupport = 'ready' | 'downloadable' | 'none';
/** `interrupted`: cut by something else than the silence or the person, maybe in the middle of a sentence. */
export type DictationEnd = 'ended' | 'interrupted' | 'denied' | 'unsupported';

export interface DictationListener {
  /** All that was understood since the start, corrected as the person goes on. */
  readonly onText: (text: string) => void;
  /** Called once, also after a stop. */
  readonly onEnd: (reason: DictationEnd) => void;
}

/** Outbound port: the speech recognition of the device. */
export interface Dictation {
  support(locale: string): Promise<DictationSupport>;
  /** Brings the language to the device. Only on a touch. */
  download(locale: string): Promise<boolean>;
  /** Asks for the microphone the first time. Gives back how to stop: what was already said still comes. */
  listen(locale: string, listener: DictationListener): () => void;
}

/** What was in the field, and what is being said after it. */
export const joined = (before: string, said: string): string => (before.trim() === '' ? said : `${before.trimEnd()} ${said}`);
