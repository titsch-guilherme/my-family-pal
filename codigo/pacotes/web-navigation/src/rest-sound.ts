// The two rest end sounds (RN-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-014), synthesized with Web Audio as the design system
// files describe them (05-design/design-system/sons): three short warning pulses, one per second in the last 3 seconds,
// and a long "rest complete" tone when the rest ends. Web Audio mixes with the person's other audio.

import { getMemberPreferences, type RestSound } from './member-preferences.ts';

export interface RestSoundShape {
  readonly pulseHz: number;
  readonly pulseMs: number;
  readonly finalHz: number;
  readonly finalMs: number;
}

/** Classic is the default and the sound of round r01 (880 Hz); Low is the lower one (523 Hz and 659 Hz). */
export const REST_SOUNDS: Readonly<Record<RestSound, RestSoundShape>> = {
  classic: { pulseHz: 880, pulseMs: 160, finalHz: 880, finalMs: 900 },
  low: { pulseHz: 523.25, pulseMs: 150, finalHz: 659.26, finalMs: 900 },
};

/** The sound of the account: `null` (never chosen) is Classic. */
export const restSoundChoice = (): RestSound => getMemberPreferences().preferences.restSound?.value ?? 'classic';

let audio: AudioContext | null = null;
/** The tones of the preview still to end: picking the other sound stops them, so that the two are never heard together. */
let previewing: OscillatorNode[] = [];

function tone(hz: number, ms: number, at = 0): OscillatorNode {
  audio ??= new AudioContext();
  const start = audio.currentTime + at;
  const end = start + ms / 1000;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.2, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(end + 0.02);
  return osc;
}

/** Plays one part of the sound: a warning pulse, the final tone, or the whole 4 seconds (the preview in Preferências). */
export function playRestSound(sound: RestSound, part: 'pulse' | 'final' | 'preview'): void {
  const s = REST_SOUNDS[sound];
  try {
    if (part === 'pulse') tone(s.pulseHz, s.pulseMs);
    else if (part === 'final') tone(s.finalHz, s.finalMs);
    else {
      for (const osc of previewing) osc.stop();
      previewing = [...[0, 1, 2].map((at) => tone(s.pulseHz, s.pulseMs, at)), tone(s.finalHz, s.finalMs, 3)];
    }
  } catch {
    // No audio output: the visual countdown and the vibration remain.
  }
}
