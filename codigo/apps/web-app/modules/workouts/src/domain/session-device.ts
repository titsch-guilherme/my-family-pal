// Outbound port of what the guided session uses from the device (RF-SAU-EXECUCAO-004): the in-app notice when the rest
// ends with the tab open in the background (web: no background execution, ADR-0039), the countdown sound in the last
// 3 seconds (RN-SAU-EXECUCAO-013) and the reduced-motion preference. Pure (R2).

export type NoticePermission = 'default' | 'granted' | 'denied' | 'unsupported';

export interface SessionDevice {
  noticePermission(): NoticePermission;
  /** Whether the person was already asked (the sheet is shown once). */
  noticeAsked(): boolean;
  /** Asks for the notice permission (after "Continuar") or records the "Agora não". */
  answerNotice(allow: boolean): Promise<NoticePermission>;
  /** Shows the end-of-rest notice when the tab is not visible ("Descanso acabou: série 3 de Pullover com halter"). */
  notify(text: string): void;
  /** One pulse of the countdown sound, on a notice channel that does not stop the person's music. */
  pulse(): void;
  /** "Som do fim do descanso", kept on this device; on until the person turns it off (RN-SAU-EXECUCAO-013). */
  soundOn(): boolean;
  setSound(on: boolean): void;
  prefersReducedMotion(): boolean;
}
