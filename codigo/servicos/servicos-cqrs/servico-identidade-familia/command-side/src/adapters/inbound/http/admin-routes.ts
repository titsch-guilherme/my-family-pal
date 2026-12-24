import AdminRevealSensitiveData from '@mfp/contracts/family/admin/commands/AdminRevealSensitiveData.v1.json' with { type: 'json' };
import type { AdminApi } from '@mfp/admin-kit';
import type { createRevealSensitiveData } from '../../../application/reveal-sensitive-data.ts';

export interface AdminCommandHandlers {
  readonly revealSensitiveData: ReturnType<typeof createRevealSensitiveData>;
}

/** The management commands of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminCommands = (admin: AdminApi, { revealSensitiveData }: AdminCommandHandlers): void => {
  admin.command(AdminRevealSensitiveData, revealSensitiveData, ({ familyId, memberId }) => ({ target: { type: 'member', id: memberId }, familyId }));
};
