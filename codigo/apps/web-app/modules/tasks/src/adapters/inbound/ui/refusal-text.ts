import type { TaskRefusal } from '../../../domain/tasks-gateway.ts';
import { t } from './texts.ts';

/** What to say of a change the service refused, for the reasons that read the same wherever the task is changed. */
export const refusalText = (reason: TaskRefusal | null): string | undefined => {
  switch (reason) {
    case 'dateOutsideCycle':
      return t.taskForm.dateOutsideCycle;
    case 'marked':
      return t.taskForm.alreadyMarked;
    case 'tooManyChanges':
      return t.taskForm.tooManyChanges;
    default:
      return undefined;
  }
};
