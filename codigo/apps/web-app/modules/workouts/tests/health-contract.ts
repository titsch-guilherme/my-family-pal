// Contract test of the HTTP adapters (code review of PR 68, strategy 1): a fake HttpClient that records every request
// and checks each command body sent to the health service against its JSON Schema in codigo/contratos/health/commands
// (Ajv 2020, as @mfp/service-kit), so a body the service would refuse with 400 fails here (B5, B10).
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { expect } from 'vitest';
import CopyWorkout from '@mfp/contracts/health/commands/CopyWorkout.v1.json' with { type: 'json' };
import CreateCustomExercise from '@mfp/contracts/health/commands/CreateCustomExercise.v1.json' with { type: 'json' };
import CreateGoal from '@mfp/contracts/health/commands/CreateGoal.v1.json' with { type: 'json' };
import CreateWorkout from '@mfp/contracts/health/commands/CreateWorkout.v1.json' with { type: 'json' };
import DeleteBodyAssessment from '@mfp/contracts/health/commands/DeleteBodyAssessment.v1.json' with { type: 'json' };
import DeleteCustomExercise from '@mfp/contracts/health/commands/DeleteCustomExercise.v1.json' with { type: 'json' };
import DeleteGoal from '@mfp/contracts/health/commands/DeleteGoal.v1.json' with { type: 'json' };
import DeleteProgressEntry from '@mfp/contracts/health/commands/DeleteProgressEntry.v1.json' with { type: 'json' };
import DeleteWorkout from '@mfp/contracts/health/commands/DeleteWorkout.v1.json' with { type: 'json' };
import DeleteWorkoutSession from '@mfp/contracts/health/commands/DeleteWorkoutSession.v1.json' with { type: 'json' };
import DiscardWorkoutSession from '@mfp/contracts/health/commands/DiscardWorkoutSession.v1.json' with { type: 'json' };
import FinishWorkoutSession from '@mfp/contracts/health/commands/FinishWorkoutSession.v1.json' with { type: 'json' };
import LogWorkoutSession from '@mfp/contracts/health/commands/LogWorkoutSession.v1.json' with { type: 'json' };
import LogWorkoutSet from '@mfp/contracts/health/commands/LogWorkoutSet.v1.json' with { type: 'json' };
import RecordBodyAssessment from '@mfp/contracts/health/commands/RecordBodyAssessment.v1.json' with { type: 'json' };
import RecordProgress from '@mfp/contracts/health/commands/RecordProgress.v1.json' with { type: 'json' };
import SetExerciseVideo from '@mfp/contracts/health/commands/SetExerciseVideo.v1.json' with { type: 'json' };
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

const CONTRACTS: Readonly<Record<string, object>> = { CopyWorkout, CreateCustomExercise, CreateGoal, CreateWorkout, DeleteBodyAssessment, DeleteCustomExercise, DeleteGoal, DeleteProgressEntry, DeleteWorkout, DeleteWorkoutSession, DiscardWorkoutSession, FinishWorkoutSession, LogWorkoutSession, LogWorkoutSet, RecordBodyAssessment, RecordProgress, SetExerciseVideo, SetWorkoutPlan, StartWorkoutSession, UpdateCustomExercise, UpdateGoal, UpdateHealthProfile, UpdateProgressEntry, UpdateWorkout, UpdateWorkoutFromSession, UpdateWorkoutSession, UpdateWorkoutSessionDraft };

// `multipleOfPrecision`: 22.5 is a multiple of 0.01 even though 22.5 / 0.01 is not exact in floating point.
const ajv = new Ajv2020({ strict: false, allErrors: true, multipleOfPrecision: 6 });
(addFormats as unknown as (a: Ajv2020) => void)(ajv);
const validators = new Map(Object.entries(CONTRACTS).map(([name, schema]) => [name, ajv.compile(schema)] as const));

const COMMANDS = '/api/health/v1/commands/';

/** Why `body` breaks the contract of the command `name`, or null when it follows it. */
export function contractErrors(name: string, body: unknown): string | null {
  const validate = validators.get(name);
  if (!validate) return `${name}: no contract in codigo/contratos/health/commands`;
  return validate(body) ? null : `${name}: ${JSON.stringify(validate.errors)} in ${JSON.stringify(body)}`;
}

/** Answers each request by the last path segment (query or command name) and records it; a function runs, so it can throw. */
export function recordingHttp(answers: Record<string, unknown>) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if (!(name in answers)) throw new Error(`unexpected ${request.path}`);
      const answer = answers[name];
      return { status: 200, headers: new Headers(), data: (typeof answer === 'function' ? answer() : answer) as T, correlationId: 'c' };
    },
  };
  return { http, calls };
}

/** Every command body sent to the health service follows its contract. Returns the names of the commands checked. */
export function expectCommandsFollowContract(calls: ReadonlyArray<HttpRequest>): string[] {
  const sent = calls.filter((c) => c.method === 'POST' && c.path.startsWith(COMMANDS));
  for (const call of sent) {
    const name = call.path.slice(COMMANDS.length);
    expect(contractErrors(name, call.body)).toBeNull();
  }
  return sent.map((c) => c.path.slice(COMMANDS.length));
}

/** Every call to the health service carries `X-Time-Zone` (DEC-120); calls to other services do not. */
export function expectTimeZoneOnHealthCalls(calls: ReadonlyArray<HttpRequest>, timeZone: string): void {
  const health = calls.filter((c) => c.path.startsWith('/api/health/'));
  expect(health.length).toBeGreaterThan(0);
  for (const call of health) expect(call.headers?.['X-Time-Zone'], call.path).toBe(timeZone);
  for (const call of calls.filter((c) => !c.path.startsWith('/api/health/'))) expect(call.headers?.['X-Time-Zone'], call.path).toBeUndefined();
}
