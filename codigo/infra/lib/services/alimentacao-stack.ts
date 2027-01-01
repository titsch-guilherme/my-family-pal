// `mfp-<env>-svc-alimentacao`: functions and routes of the nutrition service (ADR-0033, module 02) and its event flow
// (03-cqrs-e-eventos), the same shape as the identity service: write table Stream -> EventBridge Pipe (outbox items
// only, enriched into the CloudEvent) -> environment bus -> rule `mfp.nutrition.*` -> SQS (+ DLQ) -> projector -> read table.
// Built with the helpers of cqrs-service.ts under the construct ids it always had, so no logical id changes (cr01 TRV-004).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Duration, Stack, Validations, type StackProps } from 'aws-cdk-lib';
import * as triggers from 'aws-cdk-lib/triggers';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { catalogFilesParameter } from '../backoffice-web-stack.ts';
import { serviceDist } from '../paths.ts';
import { SERVICE } from './alimentacao-data-stack.ts';
import { BATCH_WORKER_TIMEOUT, catalogBatches } from './catalog-batches.ts';
import { DIRECT_FAMILY_EVENTS, dataErasure, dataExport, direct, eventSource, outboxRelay, projectorQueue, pseudonymSecretAccess, serviceAlarms, serviceFunctions, serviceRoutes, type ServiceFunctionFactory, type ServiceSides } from './cqrs-service.ts';
import { grantManagement, managementFunctions, managementRoutes, managementVariables, type ManagementAccess, type ManagementFunctions } from './management-access.ts';
import { dlqAlarm, type AlarmTarget } from '../observability/alarms.ts';

export interface AlimentacaoStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
  /** Branded products and the bucket they are loaded from; both or none (`brandedFoods` of the environment). */
  readonly brandedTable?: dynamodb.ITableV2 | undefined;
  readonly bus: events.IEventBus;
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
  readonly version: string;
  /** Alarm topic of the environment (`mfp-<env>-observability`). */
  readonly alarms: AlarmTarget;
  /** Management API of the operators; an environment without the backoffice has none. */
  readonly management?: ManagementAccess | undefined;
  /** Where the copies of the data of a person go; an environment without the backoffice makes none. */
  readonly exports?: s3.IBucket | undefined;
}

const SLUG = 'nutrition';
/** Served by the operators' functions of the base catalog; the families' functions keep the rest of the slug. */
const BASE_CATALOG_OPERATIONS: NonNullable<ManagementFunctions['operations']> = {
  commands: ['AdminApplyCatalogBatch', 'AdminCreateCatalogBatchUpload', 'AdminExportBaseFoods', 'AdminReviewFoodSuggestions', 'AdminSubmitCatalogBatch', 'AdminUndoCatalogBatch', 'AdminUpdateBaseFood'],
  queries: ['AdminGetBaseFood', 'AdminGetCatalogBatch', 'AdminListCatalogBatches', 'AdminListFoodSuggestions', 'AdminSearchBaseFoods'],
};
const SOURCE = eventSource(SERVICE);
/** Identity events: the projector keeps the family directory the service authorizes on (DEC-070 item 5). */
const IDENTITY_SOURCE = eventSource('identidade-familia');
/** Health events carry what the suggested target uses (DEC-744): the projector keeps a minimal copy per member. */
const HEALTH_SOURCE = eventSource('saude');

/** Reads the files of the branded load and nothing else of the bucket. */
const readLoadFiles = (fn: lambda.Function, bucket: s3.IBucket): void => {
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:GetObject'], resources: [bucket.arnForObjects('alimentos-de-marca/*')] }));
  Validations.of(fn).acknowledge({
    id: 'AwsSolutions-IAM5',
    reason: 'Each version of the load has its own key under `alimentos-de-marca/`; the statement is asserted in test/environment-stacks.test.ts.',
  });
};

const BRANDED_MANIFEST = fileURLToPath(new URL('../../../ferramentas-de-carga/alimentos-de-marca/artefato/manifesto.json', import.meta.url));

/** Prod only gets a load whose file is offered to anyone, with its license inside (RN-IDF-SOBRE-009 d, ALI-P-55). */
export const assertOpenCopy = (manifest = BRANDED_MANIFEST): void => {
  const { versao, arquivos, copiaAberta } = JSON.parse(readFileSync(manifest, 'utf8')) as { versao: string; arquivos: { chave: string }[]; copiaAberta?: { chave: string } };
  if (!arquivos.some((a) => a.chave === copiaAberta?.chave)) throw new Error(`prod: the load ${versao} of branded products has no open copy (RN-IDF-SOBRE-009).`);
};

export class AlimentacaoStack extends Stack {
  readonly sides: ServiceSides;

  constructor(scope: Construct, id: string, config: EnvConfig, props: AlimentacaoStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const common = {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      NODE_OPTIONS: '--enable-source-maps',
    };

    const fn = serviceFunctions(this, prefix, config, common);

    const branded = config.brandedFoods && props.brandedTable ? { table: props.brandedTable, bucket: s3.Bucket.fromBucketName(this, 'LoadBucket', config.brandedFoods.bucket) } : undefined;
    if (branded && config.name === 'prod') assertOpenCopy();
    const searchMemory = branded ? 1024 : undefined;
    /** Who searches also keeps the name index of the products in memory, read from the load bucket. */
    const readBranded = (handler: lambda.Function, { searches }: { readonly searches: boolean }) => {
      if (!branded) return;
      handler.addEnvironment('BRANDED_TABLE_NAME', branded.table.tableName);
      branded.table.grantReadData(handler);
      if (!searches) return;
      handler.addEnvironment('LOAD_BUCKET', branded.bucket.bucketName);
      readLoadFiles(handler, branded.bucket);
    };

    // Command side: writes the records and the outbox in one transaction; reads the base catalog partition.
    const pseudonym = pseudonymSecretAccess(this, config, props.key);
    const command = fn('Command', serviceDist(SERVICE, 'command-side'), 'index.handler', {
      TABLE_NAME: props.writeTable.tableName,
      // The family directory (`FAMILY#<id>`/`DIRECTORY`) the projector keeps in the read table, read with ConsistentRead.
      READ_TABLE_NAME: props.readTable.tableName,
      // What a person did goes to the bus at once, and again through the Pipe (ADR-0094).
      EVENT_BUS_NAME: props.bus.eventBusName,
      ...pseudonym.variables,
    });
    props.writeTable.grantReadWriteData(command);
    props.bus.grantPutEventsTo(command);
    pseudonym.grantRead(command);
    props.readTable.grantReadData(command);
    readBranded(command, { searches: false });

    // Query side: reads its projections and the base catalog, which lives in the write table (`CATALOG#base`).
    const query = fn('Query', serviceDist(SERVICE, 'query-side', 'query-api'), 'index.handler', {
      TABLE_NAME: props.readTable.tableName,
      WRITE_TABLE_NAME: props.writeTable.tableName,
      ...pseudonym.variables,
    }, undefined, searchMemory);
    props.readTable.grantReadData(query);
    pseudonym.grantRead(query);
    props.writeTable.grantReadData(query);
    readBranded(query, { searches: true });

    // Base food catalog load (RF-ALI-ALIMENTO-017, ADR-0074 item 3): applied at deploy, after the functions are up,
    // whenever the artifact packaged with it changes; the same artifact in dev and prod. It writes only `CATALOG#base`
    // and `CATALOG#recipes-base` items (ADR-0074 item 8), which the outbox Pipe does not forward (only `entity = Event`).
    const baseLoad = fn('BaseCatalogLoad', serviceDist(SERVICE, 'command-side', 'base-catalog-load'), 'index.handler', { TABLE_NAME: props.writeTable.tableName }, 900);
    props.writeTable.grantReadWriteData(baseLoad);
    new triggers.Trigger(this, 'BaseCatalogLoadTrigger', { handler: baseLoad, executeAfter: [command, query], timeout: Duration.minutes(15) });

    // Branded products (RF-ALI-ALIMENTO-020): the same, called without waiting, because hundreds of thousands of items may
    // take longer than one run. A run that ends without finishing fails, and Lambda calls it again to go on.
    if (branded) {
      const brandedLoad = fn('BrandedCatalogLoad', serviceDist(SERVICE, 'command-side', 'branded-catalog-load'), 'index.handler', { BRANDED_TABLE_NAME: branded.table.tableName, LOAD_BUCKET: branded.bucket.bucketName }, 900, 1769);
      branded.table.grantReadWriteData(brandedLoad);
      readLoadFiles(brandedLoad, branded.bucket);
      new triggers.Trigger(this, 'BrandedCatalogLoadTrigger', { handler: brandedLoad, executeAfter: [command, query], invocationType: triggers.InvocationType.EVENT });
    }

    // Projector: SQS -> read table (reads the state the thin events point to from the write table).
    const projector = fn(
      'Projector',
      serviceDist(SERVICE, 'query-side', 'projector'),
      'index.handler',
      // The projector logs `family_hash` too, so it needs the same HMAC key (refuses to start in prod without it).
      { TABLE_NAME: props.readTable.tableName, WRITE_TABLE_NAME: props.writeTable.tableName, ...pseudonym.variables },
      30,
    );
    props.readTable.grantReadWriteData(projector);
    pseudonym.grantRead(projector);
    props.writeTable.grantReadData(projector);

    const { queue, dlq } = projectorQueue(this, prefix, projector);
    // One rule for the three sources (its own events, the identity events and the health events, DEC-744), so `subscribe` (one source) does not fit.
    const projectorRule = new events.Rule(this, 'NutritionEvents', {
      ruleName: `${prefix}-projector`,
      eventBus: props.bus,
      eventPattern: { source: [SOURCE, IDENTITY_SOURCE, HEALTH_SOURCE], detailType: [{ prefix: `mfp.${SLUG}.` }, { prefix: 'mfp.family.' }, { prefix: 'mfp.health.' }, { prefix: direct(`mfp.${SLUG}.`) }, ...DIRECT_FAMILY_EVENTS.map((prefix) => ({ prefix }))] as unknown as string[] },
      targets: [new targets.SqsQueue(queue)],
    });

    const { enricher, outboxDlq } = outboxRelay(this, prefix, config, { writeTable: props.writeTable, key: props.key, bus: props.bus, source: SOURCE });

    // Minimum alarms of the service (ADR-0011; alertas-e-slos §2).
    serviceAlarms(this, props.alarms, SERVICE, { dlq, outboxDlq });

    dataErasure(this, prefix, fn, { bus: props.bus, alarms: props.alarms, service: SERVICE, key: props.key, variables: { TABLE_NAME: props.writeTable.tableName, READ_TABLE_NAME: props.readTable.tableName }, tables: [props.writeTable.tableArn, props.readTable.tableArn], ofMembers: true, pseudonym });
    if (props.exports) {
      const personalData = fn('DataExport', serviceDist(SERVICE, 'command-side', 'data-export'), 'index.handler', {
        TABLE_NAME: props.writeTable.tableName,
        READ_TABLE_NAME: props.readTable.tableName,
        ...pseudonym.variables,
      }, 60);
      dataExport(this, prefix, personalData, { bus: props.bus, alarms: props.alarms, service: SERVICE, exports: props.exports, key: props.key, tables: [props.writeTable.tableArn, props.readTable.tableArn], pseudonym });
    }

    // Routes (ADR-0018 paths), behind the JWT authorizer.
    this.sides = { slug: SLUG, command, query };
    const { commands, queries } = serviceRoutes({ api: props.api, authorizer: props.authorizer, slug: SLUG, command, query });
    // The preview of a day of the menu is a query by POST, answered by the side that generates the menu (ADR-0092).
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/PreviewMenuDay`, methods: [apigw.HttpMethod.POST], integration: commands, authorizer: props.authorizer });
    if (branded) this.openCopyRoute(props.api, queries);
    // The data of a family, for the operators (RF-BKO-API-004, ADR-0061).
    // The same queries answer what a member has in this module (RF-BKO-VISAO-004).
    if (props.management) {
      const admin = managementFunctions(this, fn, props.management, { service: SERVICE, slug: SLUG, writeTable: props.writeTable, readTable: props.readTable, pseudonym, catalog: true, queryMemorySize: searchMemory });
      readBranded(admin.command, { searches: false });
      readBranded(admin.query, { searches: true });
      // A recipe with a corrected item may have a branded product too, and all its ingredients are read again; a code of a
      // branded product is no suggestion, and the operators' queue points to the product.
      for (const reader of this.baseCatalogManagement(config, props.management, props, fn, pseudonym)) readBranded(reader, { searches: false });
    }
  }

  /**
   * The open copy of the branded products (RN-IDF-SOBRE-009): public, because the ODbL gives it to anyone. The query
   * function redirects to a file of ~46 MB, so the route has a low limit of its own. It limits the signed addresses, not
   * the bytes: each address can be downloaded any number of times in its 60 seconds.
   */
  private openCopyRoute(api: apigw.HttpApi, integration: HttpLambdaIntegration): void {
    const path = `/api/${SLUG}/v1/open-data/open-food-facts`;
    const routes = api.addRoutes({ path, methods: [apigw.HttpMethod.GET], integration });
    const stage = api.defaultStage?.node.defaultChild as apigw.CfnStage | undefined;
    if (!stage) return;
    // `RouteSettings` is a free-form map in the L1: CloudFormation's own (PascalCase) keys.
    stage.routeSettings = { ...((stage.routeSettings as Record<string, unknown> | undefined) ?? {}), [`GET ${path}`]: { ThrottlingBurstLimit: 5, ThrottlingRateLimit: 0.1 } };
    for (const route of routes) stage.node.addDependency(route);
  }

  /**
   * The operators' functions (RF-BKO-CATBASE-*, ADR-0061): apart from the families' ones, with only the base catalog in reach.
   * Answers the ones that read the branded products too: the commands, the queries, and the two that follow the bus.
   */
  private baseCatalogManagement(
    config: EnvConfig,
    management: ManagementAccess,
    { writeTable, key, bus, alarms }: AlimentacaoStackProps,
    fn: ServiceFunctionFactory,
    pseudonym: ReturnType<typeof pseudonymSecretAccess>,
  ): lambda.Function[] {
    const batches = catalogBatches(this, {
      prefix: `mfp-${config.name}-${SERVICE}`,
      origins: (config.backoffice?.logouts ?? []).map((url) => new URL(url).origin),
      alarms,
      service: SERVICE,
    });
    // The dashboard lets its page reach this bucket.
    new ssm.StringParameter(this, 'CatalogFilesParameter', { parameterName: catalogFilesParameter(config.name), stringValue: batches.variables.BATCH_BUCKET });
    const variables = { ...managementVariables(this, management), ...batches.variables, ...pseudonym.variables };
    const command = fn('ManagementCommand', serviceDist(SERVICE, 'command-side', 'management'), 'index.handler', { TABLE_NAME: writeTable.tableName, ...variables });
    const query = fn('ManagementQuery', serviceDist(SERVICE, 'query-side', 'management'), 'index.handler', { TABLE_NAME: writeTable.tableName, WRITE_TABLE_NAME: writeTable.tableName, ...variables }, 20);
    for (const [side, handler] of [['command', command], ['query', query]] as const) {
      grantManagement(handler, side, management);
      pseudonym.grantRead(handler);
    }
    batches.grantStart(command);
    batches.grantReports(query);
    const worker = fn('CatalogBatch', serviceDist(SERVICE, 'command-side', 'catalog-batch'), 'index.handler', { TABLE_NAME: writeTable.tableName, ...batches.variables, ...pseudonym.variables }, BATCH_WORKER_TIMEOUT);
    batches.runWith(worker, key);
    pseudonym.grantRead(worker);
    // Operators sign in to another pool: whatever goes wrong here, no family's partition is in reach.
    const allow = (handler: lambda.Function, actions: string[], partitions: string[]) =>
      handler.addToRolePolicy(
        new iam.PolicyStatement({
          actions: actions.map((action) => `dynamodb:${action}`),
          resources: [writeTable.tableArn],
          conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': partitions } },
        }),
      );
    allow(command, ['GetItem', 'BatchGetItem', 'Query', 'PutItem', 'BatchWriteItem', 'DeleteItem', 'UpdateItem'], ['CATALOG#*', 'IDEMP#*']);
    allow(worker, ['GetItem', 'BatchGetItem', 'Query', 'PutItem', 'BatchWriteItem', 'DeleteItem'], ['CATALOG#*']);
    allow(query, ['GetItem', 'BatchGetItem', 'Query'], ['CATALOG#*']);
    managementRoutes(management, SLUG, { command, query, operations: BASE_CATALOG_OPERATIONS });
    return [command, query, this.baseFoodRecipes(config, { writeTable, bus, alarms }, fn, pseudonym), this.foodSuggestions(config, { writeTable, bus, alarms }, fn, pseudonym)];
  }

  /**
   * RN-BKO-CATBASE-004: after a correction, the composite foods and recipes that use the item. It waits a minute for more of
   * them, because finding who uses them costs the same for one item or for a batch.
   */
  private baseFoodRecipes(
    config: EnvConfig,
    { writeTable, bus, alarms }: Pick<AlimentacaoStackProps, 'writeTable' | 'bus' | 'alarms'>,
    fn: ServiceFunctionFactory,
    pseudonym: ReturnType<typeof pseudonymSecretAccess>,
  ): lambda.Function {
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const recipes = fn('BaseFoodRecipes', serviceDist(SERVICE, 'command-side', 'base-food-recipes'), 'index.handler', { TABLE_NAME: writeTable.tableName, ...pseudonym.variables }, 300);
    writeTable.grantReadWriteData(recipes);
    pseudonym.grantRead(recipes);
    const secure = { encryption: sqs.QueueEncryption.SQS_MANAGED, enforceSSL: true };
    const dlq = new sqs.Queue(this, 'BaseFoodRecipesDlq', { queueName: `${prefix}-base-food-recipes-dlq`, retentionPeriod: Duration.days(14), ...secure });
    const queue = new sqs.Queue(this, 'BaseFoodRecipesQueue', { queueName: `${prefix}-base-food-recipes`, visibilityTimeout: Duration.minutes(31), ...secure, deadLetterQueue: { queue: dlq, maxReceiveCount: 5 } });
    recipes.addEventSource(new SqsEventSource(queue, { batchSize: 1000, maxBatchingWindow: Duration.minutes(1), maxConcurrency: 2 }));
    new events.Rule(this, 'BaseFoodCorrected', {
      ruleName: `${prefix}-base-food-recipes`,
      eventBus: bus,
      // The seal and the state of an item change no recipe (RN-BKO-CATBASE-005).
      eventPattern: { source: [SOURCE], detailType: ['mfp.nutrition.BaseFoodChanged.v1'], detail: { data: { change: ['updated'] } } },
      targets: [new targets.SqsQueue(queue)],
    });
    dlqAlarm(this, alarms, 'BaseFoodRecipesDlqAlarm', dlq, `${SERVICE}-base-food-recipes`);
    return recipes;
  }

  /** RF-BKO-CATBASE-006: the products the families register go to the operators' queue when the base catalog has no such code. */
  private foodSuggestions(
    config: EnvConfig,
    { writeTable, bus, alarms }: Pick<AlimentacaoStackProps, 'writeTable' | 'bus' | 'alarms'>,
    fn: ServiceFunctionFactory,
    pseudonym: ReturnType<typeof pseudonymSecretAccess>,
  ): lambda.Function {
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const collector = fn('FoodSuggestions', serviceDist(SERVICE, 'command-side', 'food-suggestions'), 'index.handler', { TABLE_NAME: writeTable.tableName, ...pseudonym.variables }, 30);
    writeTable.grantReadWriteData(collector);
    pseudonym.grantRead(collector);
    const secure = { encryption: sqs.QueueEncryption.SQS_MANAGED, enforceSSL: true };
    const dlq = new sqs.Queue(this, 'FoodSuggestionsDlq', { queueName: `${prefix}-food-suggestions-dlq`, retentionPeriod: Duration.days(14), ...secure });
    const queue = new sqs.Queue(this, 'FoodSuggestionsQueue', { queueName: `${prefix}-food-suggestions`, visibilityTimeout: Duration.minutes(3), ...secure, deadLetterQueue: { queue: dlq, maxReceiveCount: 5 } });
    collector.addEventSource(new SqsEventSource(queue, { batchSize: 10, maxConcurrency: 2, reportBatchItemFailures: true }));
    new events.Rule(this, 'FamilyFoodCreated', {
      ruleName: `${prefix}-food-suggestions`,
      eventBus: bus,
      // Also the copies of a base item, which the function skips: CloudFormation takes no `null` to filter them here.
      eventPattern: { source: [SOURCE], detailType: ['mfp.nutrition.FoodCreated.v1'] },
      targets: [new targets.SqsQueue(queue)],
    });
    dlqAlarm(this, alarms, 'FoodSuggestionsDlqAlarm', dlq, `${SERVICE}-food-suggestions`);
    return collector;
  }
}
