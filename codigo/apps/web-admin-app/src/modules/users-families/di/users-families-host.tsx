// What the app tells the module: a module knows neither the app nor the other modules (R1), so the app fills this in.
import { createContext, useContext, useState, type ReactNode } from 'react';
import { createTabKeptReasonStore } from '../adapters/outbound/tab-kept-reason-store.ts';
import { createReasonBook, type Reason, type ReasonBook } from '../domain/reason.ts';
import { createRevealBook, type RevealBook } from '../domain/reveal.ts';

/** The family whose record is open, for a card another module puts there. */
export interface OpenFamily {
  readonly familyId: string;
  readonly name: string;
  /** Why the record was opened. */
  readonly reason: Reason;
  /** Call it before leaving for a sign-in: on the way back the record opens with the same reason (RN-BKO-VISAO-002). */
  readonly keepReason: () => void;
  readonly members: readonly { readonly memberId: string; readonly name: string; readonly userId: string | null; readonly dependent: boolean }[];
}

/** The person whose record is open, for a card another module puts there. */
export interface OpenUser {
  readonly userId: string;
  readonly name: string;
  readonly dependent: boolean;
  readonly blocked: boolean;
  /** Why the record was opened. */
  readonly reason: Reason;
  /** Call it before leaving for a sign-in: on the way back the record opens with the same reason (RN-BKO-VISAO-002). */
  readonly keepReason: () => void;
}

export interface UsersFamiliesHost {
  /** Who is signed in. */
  readonly operatorId: string;
  /** The operator only reads: no action and no sensitive data (matrix in the README of the module 05). */
  readonly readOnly: boolean;
  /** The assistant card of the family record, from the module of the assistant usage; nothing is drawn without it. */
  readonly assistantCard?: ((family: OpenFamily) => ReactNode) | undefined;
  /** The access to the MCP, in the record of a person in a family, from the same module. */
  readonly mcpAccessCard?: ((user: OpenUser) => ReactNode) | undefined;
}

interface HostContext extends UsersFamiliesHost {
  /** Here, above every area: a reason lasts 30 minutes also when the operator visits another one (RN-BKO-VISAO-002). */
  readonly reasons: ReasonBook;
  /** Keeps the reason of this record for the way back from a sign-in. */
  readonly keepReason: (recordId: string) => void;
  /** The same for what was revealed (RN-BKO-VISAO-005). */
  readonly reveals: RevealBook;
}

const Context = createContext<HostContext | null>(null);

export function UsersFamiliesHostProvider(props: UsersFamiliesHost & { readonly children?: ReactNode }) {
  const { children, ...host } = props;
  const { operatorId } = host;
  const [store] = useState(() => createTabKeptReasonStore());
  const [reasons] = useState(() => {
    const kept = store.take();
    // Another operator may have signed in: the reason belongs to who gave it.
    return createReasonBook(() => Date.now(), kept?.operatorId === operatorId ? kept : null);
  });
  const keepReason = (recordId: string) => {
    const kept = reasons.kept(recordId);
    if (kept) store.save({ ...kept, operatorId });
  };
  const [reveals] = useState(() => createRevealBook(() => Date.now()));
  return <Context.Provider value={{ ...host, reasons, keepReason, reveals }}>{children}</Context.Provider>;
}

export function useUsersFamiliesHost(): HostContext {
  const value = useContext(Context);
  if (!value) throw new Error('UsersFamiliesHostProvider missing');
  return value;
}
