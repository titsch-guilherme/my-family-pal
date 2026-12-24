// Module composition: the management API, or the local fake with `dev.fakeAdapters` (ADR-0067).
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpAccountDirectory } from '../adapters/outbound/http-account-directory.ts';
import { createHttpMemberData } from '../adapters/outbound/http-member-data.ts';
import { createHttpRecordDirectory } from '../adapters/outbound/http-record-directory.ts';
import { createHttpSensitiveData } from '../adapters/outbound/http-sensitive-data.ts';
import { createHttpTimeline } from '../adapters/outbound/http-timeline.ts';
import type { AccountDirectory } from '../domain/account-search.ts';
import type { MemberData } from '../domain/member-data.ts';
import type { RecordDirectory } from '../domain/records.ts';
import type { SensitiveData } from '../domain/reveal.ts';
import type { Timeline } from '../domain/timeline.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

export interface UsersFamiliesDependencies {
  readonly accounts: AccountDirectory;
  readonly records: RecordDirectory;
  readonly sensitiveData: SensitiveData;
  readonly timeline: Timeline;
  readonly memberData: MemberData;
}

const Context = createContext<UsersFamiliesDependencies | null>(null);

export function UsersFamiliesDependenciesProvider(props: { readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const local = useLocalAdapters();
  const value = useMemo(
    () => ({
      accounts: local ? local.accounts() : createHttpAccountDirectory(http),
      records: local ? local.records() : createHttpRecordDirectory(http),
      sensitiveData: local ? local.sensitiveData() : createHttpSensitiveData(http),
      timeline: local ? local.timeline() : createHttpTimeline(http),
      memberData: local ? local.memberData() : createHttpMemberData(http),
    }),
    [local, http],
  );
  return <Context.Provider value={value}>{props.children}</Context.Provider>;
}

export function useUsersFamiliesDependencies(): UsersFamiliesDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('UsersFamiliesDependenciesProvider missing');
  return value;
}
