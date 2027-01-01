import { describe, expect, it } from 'vitest';
import { watchRequest } from '../src/application/request-watch.ts';

const watched = (...events: ('tool.blocked' | 'tool.repeated')[]) => {
  const logged: string[] = [];
  const watch = watchRequest({ record: (event) => void logged.push(event), error: () => {} });
  for (const event of events) watch.log.record(event, { tool: 'log_workout_set' });
  return { logged, signals: watch.signals() };
};

describe('What a request tells the team about a person (RF-BKO-USOIA-007)', () => {
  it('what the assistant tried to do again by itself is logged, and is not a block of the person (DIV-2815)', () => {
    expect(watched('tool.repeated', 'tool.repeated', 'tool.repeated')).toEqual({ logged: Array(3).fill('tool.repeated'), signals: undefined });
  });

  it('a block still counts', () => {
    expect(watched('tool.repeated', 'tool.blocked').signals).toEqual({ serviceRefusals: 0, executorBlocks: 1, limitedRequests: 0 });
  });
});
