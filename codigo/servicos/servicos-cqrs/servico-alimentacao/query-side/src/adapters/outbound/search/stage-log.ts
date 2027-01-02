// How long each stage of the first food search of a Lambda instance takes (DIV-2935): the traces show only the function and
// its init. One line for each stage and instance, with durations and sizes only: never what was searched, nor by whom.

export interface Stage {
  readonly stage: 'base index' | 'branded index' | 'first search';
  readonly [field: string]: string | number;
}

export const logStage = (stage: Stage): void => console.info(JSON.stringify({ level: 'info', msg: 'catalog search stage', ...stage }));

/** Whole milliseconds since `start`, an instant of `performance.now()`. */
export const msSince = (start: number): number => Math.round(performance.now() - start);
