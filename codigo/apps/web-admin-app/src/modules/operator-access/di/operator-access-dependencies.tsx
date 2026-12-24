// Module composition: the directory (HTTP, or the local fake with `dev.fakeAdapters`) and the activity log of the browser.
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createBrowserActivityLog } from '../adapters/outbound/browser-activity-log.ts';
import { createHttpOperatorDirectory } from '../adapters/outbound/http-operator-directory.ts';
import type { ActivityLog } from '../domain/activity-log.ts';
import type { OperatorDirectory } from '../domain/operator-directory.ts';
import { useLocalDirectory } from './local-adapters.local.ts';

export interface OperatorAccessDependencies {
  readonly directory: OperatorDirectory;
  readonly activity: ActivityLog;
}

const Context = createContext<OperatorAccessDependencies | null>(null);

/** `directory` allows injecting a fake in tests. */
export function OperatorAccessProvider(props: { readonly directory?: OperatorDirectory; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const localDirectory = useLocalDirectory();
  const { directory } = props;
  const value = useMemo(
    () => ({ directory: directory ?? (localDirectory ? localDirectory() : createHttpOperatorDirectory(http)), activity: createBrowserActivityLog() }),
    [directory, localDirectory, http],
  );
  return <Context.Provider value={value}>{props.children}</Context.Provider>;
}

export function useOperatorAccessDependencies(): OperatorAccessDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('OperatorAccessProvider missing');
  return value;
}
