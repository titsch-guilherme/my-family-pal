// What the e-mail and password screens hand to each other. In memory only: neither the e-mail nor the password goes to
// the address, to the history or to the browser's storage (ADR-0071 §5). A page load starts over from the entry screen.
import { useOptionalSession } from '@mfp/web-auth/react';
import { useWebRuntime } from '@mfp/web-runtime/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocalPasswordGateway } from './local-password-gateway.local.ts';
import { createHttpPasswordGateway, type PasswordGateway } from './password-gateway.ts';

export interface PasswordFlow {
  readonly name: string;
  readonly email: string;
  /** Typed at sign-up or at sign-in, to enter by itself once the e-mail is confirmed. */
  readonly password: string;
  /** Accepted in "Criar conta": the terms screen is not asked again (RF-IDF-AUTH-011). */
  readonly termsAccepted: boolean;
  /** What the last code asked for is for; `null` when none was: each code screen needs its own. */
  readonly codeFor: 'sign-up' | 'reset' | null;
  /** When it was asked for (epoch ms). */
  readonly codeSentAt: number;
  /** The code on its way is not the first one ("Enviamos um novo código."). */
  readonly codeResent: boolean;
  readonly notice: 'password-created' | 'confirmed-no-match' | null;
}

const EMPTY: PasswordFlow = { name: '', email: '', password: '', termsAccepted: false, codeFor: null, codeSentAt: 0, codeResent: false, notice: null };

interface PasswordFlowState {
  readonly flow: PasswordFlow;
  readonly update: (patch: Partial<PasswordFlow>) => void;
}

const PasswordFlowContext = createContext<PasswordFlowState | null>(null);

export function PasswordFlowProvider(props: { readonly children?: ReactNode }) {
  const { status } = useOptionalSession();
  const [flow, setFlow] = useState(EMPTY);
  const update = useCallback((patch: Partial<PasswordFlow>) => setFlow((now) => ({ ...now, ...patch })), []);
  // Signed in, by any way: nothing of the screens stays in memory.
  useEffect(() => {
    if (status === 'authenticated') setFlow(EMPTY);
  }, [status]);
  const value = useMemo(() => ({ flow, update }), [flow, update]);
  return <PasswordFlowContext.Provider value={value}>{props.children}</PasswordFlowContext.Provider>;
}

export function usePasswordFlow(): PasswordFlowState {
  const state = useContext(PasswordFlowContext);
  if (!state) throw new Error('PasswordFlow missing: wrap the routes with <PasswordFlowProvider>.');
  return state;
}

export function usePasswordGateway(): PasswordGateway {
  const { http } = useWebRuntime();
  const local = useLocalPasswordGateway();
  return useMemo(() => local ?? createHttpPasswordGateway(http.api), [local, http.api]);
}
