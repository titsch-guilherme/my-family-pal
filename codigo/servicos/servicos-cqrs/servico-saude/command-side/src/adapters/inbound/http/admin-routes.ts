import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import AdminCreateGoal from '@mfp/contracts/health/admin/commands/AdminCreateGoal.v1.json' with { type: 'json' };
import AdminCreateWorkout from '@mfp/contracts/health/admin/commands/AdminCreateWorkout.v1.json' with { type: 'json' };
import AdminDeleteGoal from '@mfp/contracts/health/admin/commands/AdminDeleteGoal.v1.json' with { type: 'json' };
import AdminDeleteWorkout from '@mfp/contracts/health/admin/commands/AdminDeleteWorkout.v1.json' with { type: 'json' };
import AdminSetWorkoutPlan from '@mfp/contracts/health/admin/commands/AdminSetWorkoutPlan.v1.json' with { type: 'json' };
import AdminUpdateGoal from '@mfp/contracts/health/admin/commands/AdminUpdateGoal.v1.json' with { type: 'json' };
import AdminUpdateWorkout from '@mfp/contracts/health/admin/commands/AdminUpdateWorkout.v1.json' with { type: 'json' };
import type { AdminCommands } from '../../../application/admin-commands.ts';

const ofMember = ({ familyId, memberId }: { readonly familyId: string; readonly memberId: string }): AuditSubject => ({ target: { type: 'member', id: memberId }, familyId });

/** The body only names the workout or the goal: what the trail keeps of the change says whose it is. */
const ofFamily = ({ familyId }: { readonly familyId: string }): AuditSubject => ({ target: { type: 'family', id: familyId }, familyId });

/** The management commands of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminCommands = (admin: AdminApi, handlers: AdminCommands): void => {
  admin.command(AdminCreateWorkout, handlers.createWorkout, ofMember);
  admin.command(AdminUpdateWorkout, handlers.updateWorkout, ofFamily);
  admin.command(AdminDeleteWorkout, handlers.deleteWorkout, ofFamily);
  admin.command(AdminSetWorkoutPlan, handlers.setWorkoutPlan, ofMember);
  admin.command(AdminCreateGoal, handlers.createGoal, ofMember);
  admin.command(AdminUpdateGoal, handlers.updateGoal, ofFamily);
  admin.command(AdminDeleteGoal, handlers.deleteGoal, ofFamily);
};
