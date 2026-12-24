// Whether the person has a workout in progress, as the Home reads it: the module tour waits for an opening without one
// (RN-ONB-MODULOS-002). `null` while no Home is open, while it does not know yet and
// while the person has no family. Lives here, like the destination badges, because a remote publishes
// and the shell reads.

let inProgress: boolean | null = null;
const listeners = new Set<() => void>();

export function publishWorkoutInProgress(value: boolean | null): void {
  if (value === inProgress) return;
  inProgress = value;
  for (const listener of listeners) listener();
}

export const getWorkoutInProgress = (): boolean | null => inProgress;

export function subscribeWorkoutInProgress(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
