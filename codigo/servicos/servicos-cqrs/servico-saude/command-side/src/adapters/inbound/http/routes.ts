// HTTP input adapter: one route per contract in `codigo/contratos/health/commands`. No business rule here.
import ArchiveWorkoutPlan from '@mfp/contracts/health/commands/ArchiveWorkoutPlan.v1.json' with { type: 'json' };
import ChooseWorkoutPlan from '@mfp/contracts/health/commands/ChooseWorkoutPlan.v1.json' with { type: 'json' };
import CopyWorkout from '@mfp/contracts/health/commands/CopyWorkout.v1.json' with { type: 'json' };
import CreateCustomExercise from '@mfp/contracts/health/commands/CreateCustomExercise.v1.json' with { type: 'json' };
import CreateGoal from '@mfp/contracts/health/commands/CreateGoal.v1.json' with { type: 'json' };
import CreateWorkout from '@mfp/contracts/health/commands/CreateWorkout.v1.json' with { type: 'json' };
import DeleteBodyAssessment from '@mfp/contracts/health/commands/DeleteBodyAssessment.v1.json' with { type: 'json' };
import DeleteCustomExercise from '@mfp/contracts/health/commands/DeleteCustomExercise.v1.json' with { type: 'json' };
import DeleteGoal from '@mfp/contracts/health/commands/DeleteGoal.v1.json' with { type: 'json' };
import DeleteProgressEntry from '@mfp/contracts/health/commands/DeleteProgressEntry.v1.json' with { type: 'json' };
import DeleteWorkout from '@mfp/contracts/health/commands/DeleteWorkout.v1.json' with { type: 'json' };
import DeleteWorkoutPlan from '@mfp/contracts/health/commands/DeleteWorkoutPlan.v1.json' with { type: 'json' };
import DeleteWorkoutSession from '@mfp/contracts/health/commands/DeleteWorkoutSession.v1.json' with { type: 'json' };
import DiscardWorkoutSession from '@mfp/contracts/health/commands/DiscardWorkoutSession.v1.json' with { type: 'json' };
import FinishWorkoutSession from '@mfp/contracts/health/commands/FinishWorkoutSession.v1.json' with { type: 'json' };
import LogWorkoutSession from '@mfp/contracts/health/commands/LogWorkoutSession.v1.json' with { type: 'json' };
import LogWorkoutSet from '@mfp/contracts/health/commands/LogWorkoutSet.v1.json' with { type: 'json' };
import RecordBodyAssessment from '@mfp/contracts/health/commands/RecordBodyAssessment.v1.json' with { type: 'json' };
import RecordProgress from '@mfp/contracts/health/commands/RecordProgress.v1.json' with { type: 'json' };
import RemoveWorkoutFromPlan from '@mfp/contracts/health/commands/RemoveWorkoutFromPlan.v1.json' with { type: 'json' };
import SetExerciseVideo from '@mfp/contracts/health/commands/SetExerciseVideo.v1.json' with { type: 'json' };
import SetTrainingDefaults from '@mfp/contracts/health/commands/SetTrainingDefaults.v1.json' with { type: 'json' };
import SetWorkoutPlan from '@mfp/contracts/health/commands/SetWorkoutPlan.v1.json' with { type: 'json' };
import StartWorkoutSession from '@mfp/contracts/health/commands/StartWorkoutSession.v1.json' with { type: 'json' };
import UpdateCustomExercise from '@mfp/contracts/health/commands/UpdateCustomExercise.v1.json' with { type: 'json' };
import UpdateGoal from '@mfp/contracts/health/commands/UpdateGoal.v1.json' with { type: 'json' };
import UpdateHealthProfile from '@mfp/contracts/health/commands/UpdateHealthProfile.v1.json' with { type: 'json' };
import UpdateProgressEntry from '@mfp/contracts/health/commands/UpdateProgressEntry.v1.json' with { type: 'json' };
import UpdateWorkout from '@mfp/contracts/health/commands/UpdateWorkout.v1.json' with { type: 'json' };
import UpdateWorkoutFromSession from '@mfp/contracts/health/commands/UpdateWorkoutFromSession.v1.json' with { type: 'json' };
import UpdateWorkoutSession from '@mfp/contracts/health/commands/UpdateWorkoutSession.v1.json' with { type: 'json' };
import UpdateWorkoutSessionDraft from '@mfp/contracts/health/commands/UpdateWorkoutSessionDraft.v1.json' with { type: 'json' };
import { registerCommand, type CommandContext, type CommandOutput, type ServiceApp } from '@mfp/service-kit';
import type { CommandEnvelope, CommandHandlers } from '../../../application/commands.ts';
import type { Locale } from '../../../domain/catalogs.ts';
import { timeZoneOf } from '../../../domain/local-date.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import { checkMultipleOf, routeSchema } from './contract-schema.ts';

/** Language of the names in an answer: `Accept-Language` (en → en-US, otherwise pt-BR), as in the query side. */
export const localeOf = (header: string | string[] | undefined): Locale => {
  const value = (Array.isArray(header) ? header[0] : header) ?? '';
  return value.trim().toLowerCase().startsWith('en') ? 'en-US' : 'pt-BR';
};

const envelope = ({ actor, ctx, idempotency, request }: CommandContext<unknown>): CommandEnvelope => ({
  actor,
  correlationId: ctx.correlationId,
  traceparent: ctx.traceparent,
  idempotency,
  locale: localeOf(request.headers['accept-language']),
  // Client's IANA time zone (DEC-120): default America/Sao_Paulo, 400 `invalid-time-zone` when unknown.
  timeZone: timeZoneOf(request.headers['x-time-zone']),
});

type Handler = (envelope: CommandEnvelope, body: never) => Promise<CommandOutput>;

export const registerCommandRoutes = (app: ServiceApp, handlers: CommandHandlers): void => {
  const routes: ReadonlyArray<readonly [string, Readonly<Record<string, unknown>>, Handler]> = [
    ['CreateCustomExercise', CreateCustomExercise, handlers.createCustomExercise],
    ['UpdateCustomExercise', UpdateCustomExercise, handlers.updateCustomExercise],
    ['DeleteCustomExercise', DeleteCustomExercise, handlers.deleteCustomExercise],
    ['SetExerciseVideo', SetExerciseVideo, handlers.setExerciseVideo],
    ['CreateWorkout', CreateWorkout, handlers.createWorkout],
    ['UpdateWorkout', UpdateWorkout, handlers.updateWorkout],
    ['DeleteWorkout', DeleteWorkout, handlers.deleteWorkout],
    ['SetWorkoutPlan', SetWorkoutPlan, handlers.setWorkoutPlan],
    ['CopyWorkout', CopyWorkout, handlers.copyWorkout],
    ['RemoveWorkoutFromPlan', RemoveWorkoutFromPlan, handlers.removeWorkoutFromPlan],
    ['ArchiveWorkoutPlan', ArchiveWorkoutPlan, handlers.archiveWorkoutPlan],
    ['ChooseWorkoutPlan', ChooseWorkoutPlan, handlers.chooseWorkoutPlan],
    ['DeleteWorkoutPlan', DeleteWorkoutPlan, handlers.deleteWorkoutPlan],
    ['LogWorkoutSession', LogWorkoutSession, handlers.logWorkoutSession],
    ['UpdateWorkoutSession', UpdateWorkoutSession, handlers.updateWorkoutSession],
    ['DeleteWorkoutSession', DeleteWorkoutSession, handlers.deleteWorkoutSession],
    ['StartWorkoutSession', StartWorkoutSession, handlers.startWorkoutSession],
    ['LogWorkoutSet', LogWorkoutSet, handlers.logWorkoutSet],
    ['UpdateWorkoutSessionDraft', UpdateWorkoutSessionDraft, handlers.updateWorkoutSessionDraft],
    ['FinishWorkoutSession', FinishWorkoutSession, handlers.finishWorkoutSession],
    ['DiscardWorkoutSession', DiscardWorkoutSession, handlers.discardWorkoutSession],
    ['UpdateWorkoutFromSession', UpdateWorkoutFromSession, handlers.updateWorkoutFromSession],
    ['CreateGoal', CreateGoal, handlers.createGoal],
    ['UpdateGoal', UpdateGoal, handlers.updateGoal],
    ['DeleteGoal', DeleteGoal, handlers.deleteGoal],
    ['RecordProgress', RecordProgress, handlers.recordProgress],
    ['UpdateProgressEntry', UpdateProgressEntry, handlers.updateProgressEntry],
    ['DeleteProgressEntry', DeleteProgressEntry, handlers.deleteProgressEntry],
    ['RecordBodyAssessment', RecordBodyAssessment, handlers.recordBodyAssessment],
    ['DeleteBodyAssessment', DeleteBodyAssessment, handlers.deleteBodyAssessment],
    ['UpdateHealthProfile', UpdateHealthProfile, handlers.updateHealthProfile],
    ['SetTrainingDefaults', SetTrainingDefaults, handlers.setTrainingDefaults],
  ];
  for (const [name, contract, handle] of routes) {
    registerCommand<never, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      bodySchema: routeSchema(contract),
      handler: (context) => {
        checkMultipleOf(contract, context.body);
        return handle(envelope(context as CommandContext<unknown>), context.body);
      },
    });
  }
};
