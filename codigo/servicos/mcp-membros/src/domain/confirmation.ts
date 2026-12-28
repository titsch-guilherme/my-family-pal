/** `none`: made at once. `simple`: a preview first. `reinforced`: only in the app (RN-IA-MCP-007). */
export type Level = 'none' | 'simple' | 'reinforced';

const ORDER: readonly Level[] = ['none', 'simple', 'reinforced'];

/** The team only raises a level (RN-BKO-USOIA-010): the highest one is worth. */
export const highest = (...levels: ReadonlyArray<Level | undefined>): Level => ORDER[Math.max(...levels.map((level) => ORDER.indexOf(level ?? 'none')))] as Level;

/** How long a preview waits (RN-IA-MCP-006). */
export const CONFIRMATION_MS = 5 * 60_000;

/** Changes in `BURST_MS` that go out without a preview; from the next one on, every change has one (RN-IA-MCP-006). */
export const FREE_CHANGES = 5;
export const BURST_MS = 5 * 60_000;

/** The changes that still count, of the times of the last ones. */
export const recentChanges = (times: readonly number[], now: Date): number[] => times.filter((time) => time > now.getTime() - BURST_MS);
