/** The last day whose completion was celebrated on this device (RN-INI-PAINEL-008: once a day, kept on the device). */
export interface CelebrationStore {
  last(memberId: string): string | null;
  celebrated(memberId: string, date: string): void;
}
