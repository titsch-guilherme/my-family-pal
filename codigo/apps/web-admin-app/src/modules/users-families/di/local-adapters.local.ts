// Local-only adapters of the users-families module (ADR-0067): the Vite dev server (pnpm local:up) and the tests load this
// file; `vite build` resolves it to `local-adapters.release.ts`, so the fake never reaches a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeAccountDirectory } from '../adapters/outbound/fake-account-directory.ts';
import { createFakeRecordDirectory } from '../adapters/outbound/fake-record-directory.ts';
import { createFakeSensitiveData } from '../adapters/outbound/fake-sensitive-data.ts';
import { createFakeTimeline } from '../adapters/outbound/fake-timeline.ts';
import type { AccountDirectory } from '../domain/account-search.ts';
import type { RecordDirectory } from '../domain/records.ts';
import type { SensitiveData } from '../domain/reveal.ts';
import type { Timeline } from '../domain/timeline.ts';

export interface LocalAdapters {
  accounts(): AccountDirectory;
  records(): RecordDirectory;
  sensitiveData(): SensitiveData;
  timeline(): Timeline;
}
const ADAPTERS: LocalAdapters = { accounts: createFakeAccountDirectory, records: createFakeRecordDirectory, sensitiveData: createFakeSensitiveData, timeline: createFakeTimeline };

export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? ADAPTERS : undefined);
