import { ulid } from '@mfp/service-kit';
import { createAvailabilityReader } from '../application/availability.ts';
import { createConversationHandlers } from '../application/conversations.ts';
import { createAttachmentUploadHandler } from '../application/create-attachment-upload.ts';
import { getAssistantStartHandler } from '../application/get-assistant-start.ts';
import type { Handlers } from '../application/handlers.ts';
import { listMyActionsHandler, type ListMyActions } from '../application/list-my-actions.ts';
import { rateMessageHandler } from '../application/rate-message.ts';
import { resolvePendingActionHandler } from '../application/resolve-pending-action.ts';
import { sendMessageHandler, type Assistant } from '../application/send-message.ts';
import { undoActionHandler } from '../application/undo-action.ts';
import { turnLimitsOf } from '../domain/limits.ts';
import { createCommandSender, createToolCatalog } from '../adapters/outbound/tools/contract-tools.ts';
import { HttpMemberContextReader } from '../adapters/outbound/tools/http-member-context-reader.ts';
import { ServiceClient } from '../adapters/outbound/tools/service-client.ts';
import type { ActionLog } from '../ports/action-log.ts';
import type { Authenticator } from '../ports/authenticator.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { LanguageModel } from '../ports/language-model.ts';
import type { DependentsReader, MemberContextReader } from '../ports/member-context.ts';
import type { PhotoStore } from '../ports/photo-store.ts';
import type { UsageRepository } from '../ports/usage-repository.ts';
import type { TeamControlsReader } from '../ports/team-controls.ts';
import type { UsageSettingsReader } from '../ports/usage-settings.ts';
import type { Config, ModelConfig } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly authenticator: Authenticator;
  readonly handlers: Handlers;
}

export interface Stores {
  readonly conversations: ConversationRepository;
  readonly usage: UsageRepository;
  readonly actions: ActionLog;
  readonly settings: UsageSettingsReader;
  readonly controls: TeamControlsReader;
}

export interface Overrides extends Partial<Stores> {
  readonly authenticator?: Authenticator;
  readonly members?: MemberContextReader;
  readonly dependents?: DependentsReader;
  readonly availability?: AvailabilityReader;
  readonly assistant?: Assistant;
  readonly services?: ServiceClient;
  readonly photos?: PhotoStore;
  readonly dependentPhotos?: boolean;
  readonly clock?: Clock;
  readonly stopPollMs?: number;
}

const STOP_POLL_MS = 500;

const systemClock: Clock = { now: () => new Date() };

const cognitoAuthenticator = async (config: Config): Promise<Authenticator> => {
  if (!config.cognito) throw new Error('Cognito is not configured (the local identity lives in main/local.ts, ADR-0067).');
  const { CognitoAuthenticator, createCognitoVerifier } = await import('../adapters/outbound/auth/cognito-authenticator.ts');
  return new CognitoAuthenticator(createCognitoVerifier(config.cognito));
};

const dynamoStores = async (config: Config): Promise<Stores> => {
  if (config.store !== 'dynamodb' || !config.tableName || !config.sharedTableName) {
    throw new Error(`STORE=${config.store}: the in-memory adapters live in main/local.ts (ADR-0067).`);
  }
  const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
  const { DynamoActionLog } = await import('../adapters/outbound/dynamodb/dynamo-action-log.ts');
  const { DynamoConversationRepository } = await import('../adapters/outbound/dynamodb/dynamo-conversation-repository.ts');
  const { DynamoUsageRepository } = await import('../adapters/outbound/dynamodb/dynamo-usage-repository.ts');
  const { DynamoControlsStore } = await import('../adapters/outbound/dynamodb/admin/dynamo-controls-store.ts');
  const { DynamoUsageSettingsReader } = await import('../adapters/outbound/dynamodb/admin/dynamo-settings-store.ts');
  const client = createDocumentClient();
  return { conversations: new DynamoConversationRepository(client, config.tableName, config.sharedTableName), usage: new DynamoUsageRepository(client, config.tableName), actions: new DynamoActionLog(client, config.tableName), settings: new DynamoUsageSettingsReader(client, config.tableName), controls: new DynamoControlsStore(client, config.tableName) };
};

const languageModelOf = async (model: ModelConfig): Promise<LanguageModel> => {
  if (model.provider === 'bedrock') {
    const { BedrockLanguageModel, createBedrockClient } = await import('../adapters/outbound/llm/bedrock-language-model.ts');
    return new BedrockLanguageModel(createBedrockClient(), model);
  }
  const { ClaudeLanguageModel, createClaudeClient } = await import('../adapters/outbound/llm/claude-language-model.ts');
  const claude = new ClaudeLanguageModel(createClaudeClient(model.workspaceId), model);
  if (!model.guardrail) return claude;
  const { FilteredLanguageModel, createGuardrailClient } = await import('../adapters/outbound/llm/content-filter.ts');
  return new FilteredLanguageModel(claude, createGuardrailClient(), model.guardrail);
};

const assistantOf = async ({ model }: Config, services: ServiceClient, listMyActions: ListMyActions): Promise<Assistant | undefined> =>
  model && { model: await languageModelOf(model), prices: model.prices, tools: createToolCatalog(services, listMyActions) };

const s3Photos = async ({ photoBucket }: Config): Promise<PhotoStore | undefined> => {
  if (!photoBucket) return undefined;
  const { S3PhotoStore, createS3Client } = await import('../adapters/outbound/s3/s3-photo-store.ts');
  return new S3PhotoStore(createS3Client(), photoBucket);
};

/** Composition root of the AWS artifact. `overrides` is for the tests and the local composition (`local.ts`). */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  const authenticator = overrides.authenticator ?? (await cognitoAuthenticator(config));
  const { conversations, usage, actions, settings, controls }: Stores =
    overrides.conversations && overrides.usage && overrides.actions && overrides.settings && overrides.controls
      ? { conversations: overrides.conversations, usage: overrides.usage, actions: overrides.actions, settings: overrides.settings, controls: overrides.controls }
      : { ...(await dynamoStores(config)), ...overrides };
  const services = overrides.services ?? new ServiceClient(config.apiBaseUrl, fetch, async () => (await settings.read()).requestLimits.transientRetries);
  const photos = overrides.photos ?? (await s3Photos(config));
  const dependentPhotos = overrides.dependentPhotos ?? config.dependentPhotos;
  const clock = overrides.clock ?? systemClock;
  const commands = createCommandSender(services, clock);
  const family = new HttpMemberContextReader(services);
  const members = overrides.members ?? family;
  const listMyActions = listMyActionsHandler({ members, dependents: overrides.dependents ?? family, actions, clock });
  const assistant = overrides.assistant ?? (await assistantOf(config, services, listMyActions));
  const availability =
    overrides.availability ?? createAvailabilityReader({ usage, clock, settings, controls, hasModel: assistant !== undefined });
  return {
    config,
    authenticator,
    handlers: {
      getAssistantStart: getAssistantStartHandler({ members, availability, hasPhotos: photos !== undefined, dependentPhotos }),
      createAttachmentUpload: createAttachmentUploadHandler({ members, clock, newId: ulid, photos, dependentPhotos }),
      conversations: createConversationHandlers({ members, conversations, clock }),
      listMyActions,
      rateMessage: rateMessageHandler({ members, conversations, clock }),
      resolvePendingAction: resolvePendingActionHandler({ members, conversations, clock, actions, commands, controls }),
      undoAction: undoActionHandler({ members, conversations, clock, actions, commands }),
      sendMessage: sendMessageHandler({
        members,
        availability,
        conversations,
        usage,
        actions,
        clock,
        newId: ulid,
        limits: async () => turnLimitsOf(await settings.read(), config.outputTokensPerCall),
        quota: config.quota,
        stopPollMs: overrides.stopPollMs ?? STOP_POLL_MS,
        assistant,
        photos,
        dependentPhotos,
      }),
    },
  };
};
