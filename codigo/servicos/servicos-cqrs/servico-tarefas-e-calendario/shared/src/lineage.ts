import type { TaskSeries } from './model.ts';

/** A task across its edits: "this and the next ones" cuts a series and starts another one that follows it. */
export const lineageOf = (target: TaskSeries, all: ReadonlyArray<TaskSeries>): TaskSeries[] => {
  const byId = new Map([target, ...all].map((series) => [series.id, series]));
  const rootOf = (series: TaskSeries): string => {
    const before = series.follows === null ? undefined : byId.get(series.follows);
    return before ? rootOf(before) : series.id;
  };
  const root = rootOf(target);
  return [...byId.values()].filter((series) => rootOf(series) === root);
};
