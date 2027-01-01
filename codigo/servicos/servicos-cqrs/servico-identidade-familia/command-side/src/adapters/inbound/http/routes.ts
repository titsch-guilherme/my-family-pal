import AcceptInvite from '@mfp/contracts/family/commands/AcceptInvite.v1.json' with { type: 'json' };
import AddDependent from '@mfp/contracts/family/commands/AddDependent.v1.json' with { type: 'json' };
import ChangeMemberRole from '@mfp/contracts/family/commands/ChangeMemberRole.v1.json' with { type: 'json' };
import ConvertDependentToAdult from '@mfp/contracts/family/commands/ConvertDependentToAdult.v1.json' with { type: 'json' };
import CreateAccountLinkInvite from '@mfp/contracts/family/commands/CreateAccountLinkInvite.v1.json' with { type: 'json' };
import CreateFamily from '@mfp/contracts/family/commands/CreateFamily.v1.json' with { type: 'json' };
import CreateInvite from '@mfp/contracts/family/commands/CreateInvite.v1.json' with { type: 'json' };
import DeleteUserAccount from '@mfp/contracts/family/commands/DeleteUserAccount.v1.json' with { type: 'json' };
import ExpireInvite from '@mfp/contracts/family/commands/ExpireInvite.v1.json' with { type: 'json' };
import LeaveFamily from '@mfp/contracts/family/commands/LeaveFamily.v1.json' with { type: 'json' };
import RegisterUserAccount from '@mfp/contracts/family/commands/RegisterUserAccount.v1.json' with { type: 'json' };
import RemoveMember from '@mfp/contracts/family/commands/RemoveMember.v1.json' with { type: 'json' };
import RenameFamily from '@mfp/contracts/family/commands/RenameFamily.v1.json' with { type: 'json' };
import RenewInvite from '@mfp/contracts/family/commands/RenewInvite.v1.json' with { type: 'json' };
import RevokeInvite from '@mfp/contracts/family/commands/RevokeInvite.v1.json' with { type: 'json' };
import UnlinkAccountFromMember from '@mfp/contracts/family/commands/UnlinkAccountFromMember.v1.json' with { type: 'json' };
import UpdateMemberProfile from '@mfp/contracts/family/commands/UpdateMemberProfile.v1.json' with { type: 'json' };
import AcceptMcpNotice from '@mfp/contracts/family/commands/AcceptMcpNotice.v1.json' with { type: 'json' };
import AllowMcpClient from '@mfp/contracts/family/commands/AllowMcpClient.v1.json' with { type: 'json' };
import RefuseMcpClient from '@mfp/contracts/family/commands/RefuseMcpClient.v1.json' with { type: 'json' };
import DisconnectMcpClient from '@mfp/contracts/family/commands/DisconnectMcpClient.v1.json' with { type: 'json' };
import WithdrawMcpNotice from '@mfp/contracts/family/commands/WithdrawMcpNotice.v1.json' with { type: 'json' };
import UpdateMyPreferences from '@mfp/contracts/family/commands/UpdateMyPreferences.v1.json' with { type: 'json' };
import { registerCommand, type CommandContext, type CommandOutput, type ServiceApp } from '@mfp/service-kit';
import type { CommandEnvelope, CommandHandlers } from '../../../application/commands.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import type { PreferencesUpdate } from '../../../domain/preferences.ts';
import { routeSchema } from './contract-schema.ts';
import { missingIn, profileFrom, type MissingDestinations } from './profile.ts';

const envelope = ({ actor, ctx, idempotency }: CommandContext<unknown>): CommandEnvelope => ({
  actor,
  correlationId: ctx.correlationId,
  traceparent: ctx.traceparent,
  idempotency,
});

/** HTTP input adapter: one route per contract in `codigo/contratos/family/commands`. No business rule here. */
export const registerCommandRoutes = (app: ServiceApp, handlers: CommandHandlers, missingDestinations: MissingDestinations = {}): void => {
  const { localIdentity } = app.mfp;
  const command = <B>(
    name: string,
    contract: Readonly<Record<string, unknown>>,
    handle: (envelope: CommandEnvelope, body: B, context: CommandContext<B>) => Promise<CommandOutput>,
  ) =>
    registerCommand<B, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      bodySchema: routeSchema(contract),
      handler: (context) => handle(envelope(context as CommandContext<unknown>), context.body, context),
    });

  command<{ termsVersion: string }>('RegisterUserAccount', RegisterUserAccount, (env, body, { request }) =>
    handlers.registerUserAccount(env, body, profileFrom(request, localIdentity)),
  );
  command<Record<string, never>>('DeleteUserAccount', DeleteUserAccount, (env, _body, { request }) =>
    handlers.deleteUserAccount(env, profileFrom(request, localIdentity)),
  );
  command<PreferencesUpdate>('UpdateMyPreferences', UpdateMyPreferences, (env, body, { request }) =>
    handlers.updateMyPreferences(env, body, missingIn(request, missingDestinations, localIdentity)),
  );
  command<{ noticeVersion: number; timeZone?: string }>('AcceptMcpNotice', AcceptMcpNotice, handlers.acceptMcpNotice);
  command<Record<string, never>>('WithdrawMcpNotice', WithdrawMcpNotice, handlers.withdrawMcpNotice);
  command<{ connectionId: string }>('DisconnectMcpClient', DisconnectMcpClient, handlers.disconnectMcpClient);
  command<{ connectionId: string }>('AllowMcpClient', AllowMcpClient, handlers.allowMcpClient);
  command<{ connectionId: string }>('RefuseMcpClient', RefuseMcpClient, handlers.refuseMcpClient);
  command<{ name: string }>('CreateFamily', CreateFamily, handlers.createFamily);
  command<{ familyId: string; name: string }>('RenameFamily', RenameFamily, handlers.renameFamily);
  command<{ familyId: string; memberId: string; role: 'admin' | 'member' }>(
    'ChangeMemberRole',
    ChangeMemberRole,
    handlers.changeMemberRole,
  );
  command<{ familyId: string; memberId: string }>('RemoveMember', RemoveMember, handlers.removeMember);
  command<{ familyId: string }>('LeaveFamily', LeaveFamily, handlers.leaveFamily);
  command<{ familyId: string; displayName: string }>('AddDependent', AddDependent, handlers.addDependent);
  command<{ familyId: string; memberId: string; displayName: string }>(
    'UpdateMemberProfile',
    UpdateMemberProfile,
    handlers.updateMemberProfile,
  );
  command<{ familyId: string; memberId: string }>(
    'UnlinkAccountFromMember',
    UnlinkAccountFromMember,
    handlers.unlinkAccountFromMember,
  );
  command<{ familyId: string; memberId: string }>(
    'ConvertDependentToAdult',
    ConvertDependentToAdult,
    handlers.convertDependentToAdult,
  );
  command<{ familyId: string; invitedName: string }>('CreateInvite', CreateInvite, handlers.createInvite);
  command<{ familyId: string; memberId: string }>('RenewInvite', RenewInvite, handlers.renewInvite);
  command<{ familyId: string; memberId: string }>(
    'CreateAccountLinkInvite',
    CreateAccountLinkInvite,
    handlers.createAccountLinkInvite,
  );
  command<{ familyId: string; inviteId: string }>('RevokeInvite', RevokeInvite, handlers.revokeInvite);
  command<{ inviteToken: string; leaveCurrentFamily?: boolean }>('AcceptInvite', AcceptInvite, handlers.acceptInvite);
  command<{ inviteId: string }>('ExpireInvite', ExpireInvite, handlers.expireInvite);
};
