// What the app tells the module: a module knows neither the app nor the other modules (R1), so the app fills this in.
import { createContext, useContext, type ReactNode } from 'react';
import type { ReasonKind } from '../domain/reason.ts';

/** The family whose record is open, for a card another module puts there. */
export interface OpenFamily {
  readonly familyId: string;
  readonly familyName: string;
  /** Why the record was opened, as the management API takes it. */
  readonly reason: { readonly category: ReasonKind; readonly text: string };
  readonly members: readonly { readonly memberId: string; readonly displayName: string; readonly userId: string | null; readonly kind: 'adult' | 'dependent' }[];
}

export interface UsersFamiliesHost {
  /** The operator only reads: no action and no sensitive data (matrix in the README of the module 05). */
  readonly readOnly: boolean;
  /** The assistant card of the family record, from the module of the assistant usage; nothing is drawn without it. */
  readonly assistantCard?: ((family: OpenFamily) => ReactNode) | undefined;
}

const Context = createContext<UsersFamiliesHost | null>(null);

export function UsersFamiliesHostProvider(props: UsersFamiliesHost & { readonly children?: ReactNode }) {
  const { children, ...host } = props;
  return <Context.Provider value={host}>{children}</Context.Provider>;
}

export function useUsersFamiliesHost(): UsersFamiliesHost {
  const value = useContext(Context);
  if (!value) throw new Error('UsersFamiliesHostProvider missing');
  return value;
}
