import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createConfirmWaitlistEmail, createJoinWaitlist, createLeaveWaitlist } from '../application/use-cases.ts';
import type { WaitlistGateway } from '../domain/waitlist.ts';

export interface WaitlistUseCases {
  readonly join: ReturnType<typeof createJoinWaitlist>;
  readonly confirm: ReturnType<typeof createConfirmWaitlistEmail>;
  readonly leave: ReturnType<typeof createLeaveWaitlist>;
}

const WaitlistContext = createContext<WaitlistUseCases | null>(null);

export function WaitlistProvider({ gateway, children }: { readonly gateway: WaitlistGateway; readonly children: ReactNode }) {
  const value = useMemo(
    () => ({ join: createJoinWaitlist(gateway), confirm: createConfirmWaitlistEmail(gateway), leave: createLeaveWaitlist(gateway) }),
    [gateway],
  );
  return <WaitlistContext.Provider value={value}>{children}</WaitlistContext.Provider>;
}

export function useWaitlist(): WaitlistUseCases {
  const value = useContext(WaitlistContext);
  if (!value) throw new Error('WaitlistProvider missing');
  return value;
}
