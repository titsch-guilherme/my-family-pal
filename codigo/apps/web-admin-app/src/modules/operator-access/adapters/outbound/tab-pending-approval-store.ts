import type { PendingApprovalStore } from '../../domain/action-request.ts';

const KEY = 'mfp.admin.pending-approval';

export function createTabPendingApprovalStore(storage: () => Storage = () => globalThis.sessionStorage): PendingApprovalStore {
  return {
    save: (id) => storage().setItem(KEY, id),
    take() {
      const id = storage().getItem(KEY);
      storage().removeItem(KEY);
      return id;
    },
  };
}
