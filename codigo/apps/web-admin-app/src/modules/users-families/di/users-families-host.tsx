// What the app tells the module: a module knows neither the app nor the other modules (R1), so the app fills this in.
import { createContext, useContext, type ReactNode } from 'react';

export interface UsersFamiliesHost {
  /** The operator only reads: no action and no sensitive data (matrix in the README of the module 05). */
  readonly readOnly: boolean;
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
