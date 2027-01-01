// Outbound port of what the guided session uses from the device (RF-SAU-EXECUCAO-004): the in-app notice when the rest
// ends with the tab open in the background (web: no background execution, ADR-0039), the countdown sound in the last
// 3 seconds (RN-SAU-EXECUCAO-013) and the reduced-motion preference. Pure (R2).

/** The account's rest end sound (RF-SAU-EXECUCAO-014): Classic by default, or Low. */
export type RestSoundKind = 'classic' | 'low';

export type NoticePermission = 'default' | 'granted' | 'denied' | 'unsupported';

export interface SessionDevice {
  noticePermission(): NoticePermission;
  /** Whether the person was already asked (the sheet is shown once). */
  noticeAsked(): boolean;
  /** Asks for the notice permission (after "Continuar") or records the "Agora não". */
  answerNotice(allow: boolean): Promise<NoticePermission>;
  /** Shows the end-of-rest notice when the tab is not visible ("Descanso acabou: série 3 de Pullover com halter"). */
  notify(text: string): void;
  /** One warning pulse of the rest end sound (3, 2 and 1 s left), on a channel that does not stop the person's music. */
  pulse(sound: RestSoundKind): void;
  /**
   * The end of the rest: the long "rest complete" tone (RN-SAU-EXECUCAO-013, 4 s in all with the pulses) and a
   * vibration, which happens with the sound off too.
   */
  restComplete(sound: RestSoundKind): void;
  /** "Som do fim do descanso", kept on this device; on until the person turns it off (RN-SAU-EXECUCAO-013). */
  soundOn(): boolean;
  setSound(on: boolean): void;
  prefersReducedMotion(): boolean;
  /**
   * When to send again what found no connection: as soon as the device says it is back and, as a device may have a network
   * that reaches nothing and never say so, after a while, longer at each `attempt` (from 0).
   */
  connectionReturns(attempt: number): Promise<void>;
}
