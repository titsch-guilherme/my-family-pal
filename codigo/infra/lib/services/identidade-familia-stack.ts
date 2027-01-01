// `mfp-<env>-svc-identidade-familia`: functions and routes of the identity service (ADR-0033) and its event flow
// (03-cqrs-e-eventos): write table Stream -> EventBridge Pipe (outbox items only, enriched into the CloudEvent) ->
// environment bus -> rule `mfp.family.*` -> SQS (+ DLQ) -> projector -> read table.
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as s3 from 'aws-cdk-lib/aws-s3';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import type { FlagsAccess } from '../flags-stack.ts';
import { dlqAlarm, type AlarmTarget } from '../observability/alarms.ts';
import { serviceDist } from '../paths.ts';
import { accountErasure, direct, eventSource, outboxRelay, projectorQueue, pseudonymSecretAccess, serviceAlarms, serviceFunctions, serviceRoutes, subscribe, type ServiceSides } from './cqrs-service.ts';
import { signUpSigningKeySecretName } from '../identity-stack.ts';
import { memberMcpUrl } from '../member-mcp-login.ts';
import { SERVICE } from './identidade-familia-data-stack.ts';
import { grantManagement, grantTrailAbout, managementRoutes, managementVariables, type ManagementAccess } from './management-access.ts';

export interface IdentidadeFamiliaStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
  /** Timeline of the families and accounts, where the environment has a backoffice. */
  readonly timelineTable?: dynamodb.ITableV2 | undefined;
  readonly bus: events.IEventBus;
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
  readonly version: string;
  /** Alarm topic of the environment (`mfp-<env>-observability`). */
  readonly alarms: AlarmTarget;
  /** Feature flags of the environment (AWS AppConfig, ADR-0013). */
  readonly flags: FlagsAccess;
  /** User pool of the environment: where the E2E test accounts live (ADR-0066). */
  readonly userPool: cognito.IUserPool;
  /** Public app client of the web-app and managed login URL: used by the token handler (PQ-062, DEC-300). */
  readonly webAppClient: cognito.IUserPoolClient;
  readonly managedLoginDomain: string;
  /** Kind of device of each app client of the user pool, for the sessions the operators see. */
  readonly devices: Readonly<Record<'android' | 'ios' | 'web', cognito.IUserPoolClient>>;
  /** API of the operators; an environment without the backoffice has none. */
  readonly management?: (ManagementAccess & { readonly exports: s3.IBucket }) | undefined;
}

/** Secret with the key of the test account API (`x-mfp-test-key`); the E2E runner reads it by name. */
export const testAccountKeySecretName = (env: string): string => `mfp/${env}/identity/test-account-key`;

/** Route slug and event type prefix of the service (`/api/family/...`, `mfp.family.*`). */
export const SLUG = 'family';
const SOURCE = eventSource(SERVICE);
/** Services whose events the timeline shows, with the slug of their event types. */
const TIMELINE_SOURCES = { [SERVICE]: SLUG, alimentacao: 'nutrition', saude: 'health' };

/** What this service answers to the MCP server of the members, each in a function with no route (ADR-0084 §3 and §5). */
export interface MemberMcpFunctions {
  /** Whether a login of an AI client still comes in. */
  readonly gate: lambda.IFunction;
  /** Issuer of the token for the services. */
  readonly token: lambda.IFunction;
  /** Who checks that token, in front of the API that takes it. */
  readonly authorizer: lambda.IFunction;
}

export class IdentidadeFamiliaStack extends Stack {
  readonly sides: ServiceSides;
  /** Only where the MCP server of the members is published. */
  readonly memberMcp: MemberMcpFunctions | undefined;

  constructor(scope: Construct, id: string, config: EnvConfig, props: IdentidadeFamiliaStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const fn = serviceFunctions(this, prefix, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      TOKEN_CIPHER: 'kms',
      INVITE_TOKEN_KMS_KEY_ID: props.key.keyArn,
      INVITE_BASE_URL: config.domain.origin,
      NODE_OPTIONS: '--enable-source-maps',
    });

    // Command side: writes the aggregate and the outbox in one transaction; seals invite tokens with KMS (ADR-0041).
    const pseudonym = pseudonymSecretAccess(this, config, props.key);
    // E2E test accounts (ADR-0066): never in prod (`validate` refuses the configuration; this is the second lock).
    const testAccounts = config.auth.testAccounts && config.name !== 'prod';
    const testAccountEnvironment: Record<string, string> = {};
    let testAccountKey: secretsmanager.Secret | undefined;
    if (testAccounts) {
      const key = (testAccountKey = new secretsmanager.Secret(this, 'TestAccountKey', {
        secretName: testAccountKeySecretName(config.name),
        description: `My Family Pal ${config.name}: key of the E2E test account API (ADR-0066)`,
        // AWS managed key of Secrets Manager, not the data key: reading this dev-only secret must not need decrypt
        // on the key that protects the family data.
        generateSecretString: { passwordLength: 48, excludePunctuation: true },
        removalPolicy: RemovalPolicy.DESTROY,
      }));
      Object.assign(testAccountEnvironment, {
        TEST_ACCOUNTS: 'enabled',
        // Only the id: the function reads the value at the cold start, so it never shows in its configuration.
        TEST_ACCOUNT_KEY_SECRET_ID: key.secretArn,
        USER_POOL_ID: props.userPool.userPoolId,
        ...props.flags.variables,
      });
    }
    const grantTestAccounts = (grantee: iam.IGrantable) => {
      props.flags.grantRead(grantee);
      grantee.grantPrincipal.addToPrincipalPolicy(
        new iam.PolicyStatement({
          actions: ['cognito-idp:AdminCreateUser', 'cognito-idp:AdminSetUserPassword', 'cognito-idp:AdminDeleteUser', 'cognito-idp:ListUsers'],
          resources: [props.userPool.userPoolArn],
        }),
      );
    };

    // E-mail and password sign-in (ADR-0071), every environment: the service calls the public Cognito API with the
    // web-app client, signs self sign-ups with the key it reads at the cold start (only its name is a variable) and
    // signs every session out after a password reset or change. The AppConfig flag decides whether it works.
    const passwordEnvironment = {
      USER_POOL_ID: props.userPool.userPoolId,
      PASSWORD_APP_CLIENT_ID: props.webAppClient.userPoolClientId,
      SIGN_UP_KEY_SECRET_ID: signUpSigningKeySecretName(config.name),
      // Sender of the "you already have an account" e-mail (RN-IDF-SENHA-003): the SES domain of the environment.
      MAIL_FROM: config.mail.from,
      ...props.flags.variables,
    };
    const command = fn('Command', serviceDist(SERVICE, 'command-side'), 'index.handler', {
      TABLE_NAME: props.writeTable.tableName,
      // What a person did goes to the bus at once, and again through the Pipe (ADR-0094).
      EVENT_BUS_NAME: props.bus.eventBusName,
      ...pseudonym.variables,
      ...passwordEnvironment,
      ...testAccountEnvironment,
      // By app client: saving the shortcuts there never removes the destinations that app does not show (DEC-1268).
      MISSING_DESTINATIONS: this.toJsonString(
        Object.fromEntries((['android', 'ios'] as const).map((name) => [props.devices[name].userPoolClientId, config.nativeApps[name].missingDestinations])),
      ),
    });
    props.flags.grantRead(command);
    secretsmanager.Secret.fromSecretNameV2(this, 'SignUpKey', signUpSigningKeySecretName(config.name)).grantRead(command);
    // ListUsers finds the password user of an e-mail, so a Google user of the same e-mail is never signed out.
    // AdminDeleteUser replaces an unconfirmed password user when the owner of the e-mail signs up (pre-account takeover).
    command.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['cognito-idp:ListUsers', 'cognito-idp:AdminUserGlobalSignOut', 'cognito-idp:AdminDeleteUser'], resources: [props.userPool.userPoolArn] }),
    );
    // Only the environment's verified domain, the same one the code e-mails go out from.
    command.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['ses:SendEmail'], resources: [`arn:aws:ses:${this.region}:${this.account}:identity/${config.mail.domain}`] }),
    );
    if (testAccounts) grantTestAccounts(command);
    if (testAccountKey) {
      command.addToRolePolicy(new iam.PolicyStatement({ actions: ['secretsmanager:GetSecretValue'], resources: [testAccountKey.secretArn] }));
    }
    props.writeTable.grantReadWriteData(command);
    props.bus.grantPutEventsTo(command);
    pseudonym.grantRead(command);
    // Decrypt too: a replayed invite command rebuilds its link from the sealed token (cr01 IDF-005).
    props.key.grantEncryptDecrypt(command);

    // Query side: reads its projections; opens invite tokens for "share again" (ADR-0041).
    const query = fn('Query', serviceDist(SERVICE, 'query-side', 'query-api'), 'index.handler', {
      TABLE_NAME: props.readTable.tableName,
      WRITE_TABLE_NAME: props.writeTable.tableName,
      ...pseudonym.variables,
      ...props.flags.variables,
      ...(config.auth.memberMcp ? { MCP_SERVER_URL: memberMcpUrl(config) } : {}),
    });
    // QRY-GetFeatureFlags evaluates the client flags of the catalog on the server (ADR-0013).
    props.flags.grantRead(query);
    props.readTable.grantReadData(query);
    pseudonym.grantRead(query);
    props.key.grantDecrypt(query);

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
    const projectorRule = subscribe(this, 'FamilyEvents', { ruleName: `${prefix}-projector`, bus: props.bus, source: SOURCE, slug: SLUG, queue, early: [direct(`mfp.${SLUG}.`)] });

    // Account erasure: EVT-UserAccountDeleted -> SQS (+ DLQ) -> deletes the sign-in from the user pool, so an erased
    // account keeps no e-mail, name or photo there and its Google account or password no longer gets in
    // (RN-IDF-AUTH-010, RN-IDF-SENHA-010; cr01 IDF-001). Its role touches no table.
    const erasure = fn('AccountErasure', serviceDist(SERVICE, 'command-side', 'account-erasure'), 'index.handler', {
      USER_POOL_ID: props.userPool.userPoolId,
      ...pseudonym.variables,
    }, 30);
    pseudonym.grantRead(erasure);
    erasure.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['cognito-idp:ListUsers', 'cognito-idp:AdminDeleteUser'], resources: [props.userPool.userPoolArn] }),
    );
    accountErasure(this, prefix, erasure, { bus: props.bus, alarms: props.alarms, service: SERVICE });

    // Invite expiry sweep (CMD-ExpireInvite, RF-IDF-CONVITE-005): every 6 hours, expires the open invites past their
    // validity, so EVT-InviteExpired goes out and a dependent's pending link goes back to none (cr01 IDF-007).
    const inviteExpiry = fn(
      'InviteExpiry',
      serviceDist(SERVICE, 'command-side', 'invite-expiry'),
      'index.handler',
      // Same configuration as the command function: the sweep runs the command through the same container.
      { TABLE_NAME: props.writeTable.tableName, ...pseudonym.variables, ...passwordEnvironment },
      300,
    );
    props.writeTable.grantReadWriteData(inviteExpiry);
    pseudonym.grantRead(inviteExpiry);
    props.flags.grantRead(inviteExpiry);
    new events.Rule(this, 'InviteExpirySchedule', {
      ruleName: `${prefix}-invite-expiry`,
      schedule: events.Schedule.rate(Duration.hours(6)),
      targets: [new targets.LambdaFunction(inviteExpiry, { retryAttempts: 2 })],
    });

    const { enricher, outboxDlq } = outboxRelay(this, prefix, config, { writeTable: props.writeTable, key: props.key, bus: props.bus, source: SOURCE });

    // DLQ alarms of the service, in prod (ADR-0011, ADR-0073).
    serviceAlarms(this, props.alarms, SERVICE, { dlq, outboxDlq });

    // Routes (ADR-0018 paths). GetInvitePreview is the only query without login (RN-IDF-CONVITE-015).
    this.sides = { slug: SLUG, command, query };
    const { commands, queries } = serviceRoutes({ api: props.api, authorizer: props.authorizer, slug: SLUG, command, query });
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/GetInvitePreview`, methods: [apigw.HttpMethod.GET], integration: queries });
    // Public as well: the flags marked for clients carry no personal data (ADR-0013, ADR-0066).
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/GetFeatureFlags`, methods: [apigw.HttpMethod.GET], integration: queries });

    if (config.auth.memberMcp) {
      const gate = fn('McpGate', serviceDist(SERVICE, 'command-side', 'mcp-gate'), 'index.handler', { TABLE_NAME: props.writeTable.tableName, READ_TABLE_NAME: props.readTable.tableName });
      // Puts the client in the list of the person, with its event in the same transaction, and removes nothing.
      props.writeTable.grant(gate, 'dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem');
      props.key.grantEncryptDecrypt(gate);
      gate.addToRolePolicy(
        new iam.PolicyStatement({ actions: ['dynamodb:PutItem'], resources: [props.readTable.tableArn], conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['USER#*'] } } }),
      );
      // Private key that never leaves KMS. Its tokens last two minutes, so losing it costs nothing.
      const tokenKey = new kms.Key(this, 'McpTokenKey', {
        description: `My Family Pal ${config.name}: signs the tokens of the MCP server of the members for the services`,
        keySpec: kms.KeySpec.RSA_2048,
        keyUsage: kms.KeyUsage.SIGN_VERIFY,
        removalPolicy: RemovalPolicy.DESTROY,
      });
      const token = fn('McpToken', serviceDist(SERVICE, 'command-side', 'mcp-token'), 'index.handler', { TABLE_NAME: props.writeTable.tableName, MCP_TOKEN_KEY_ID: tokenKey.keyArn });
      // The person and the family by their keys, and no scan nor stream of the table.
      props.writeTable.grant(token, 'dynamodb:GetItem', 'dynamodb:Query');
      props.key.grantDecrypt(token);
      token.addToRolePolicy(new iam.PolicyStatement({ actions: ['kms:Sign'], resources: [tokenKey.keyArn] }));
      const authorizer = fn('McpAuthorizer', serviceDist(SERVICE, 'command-side', 'mcp-authorizer'), 'index.handler', { MCP_TOKEN_KEY_ID: tokenKey.keyArn });
      authorizer.addToRolePolicy(new iam.PolicyStatement({ actions: ['kms:GetPublicKey'], resources: [tokenKey.keyArn] }));
      this.memberMcp = { gate, token, authorizer };
    }

    if (props.management && props.timelineTable) {
      const { exports } = props.management;
      // Timeline (RF-BKO-VISAO-006): the events of the three services -> SQS (+ DLQ) -> a table of its own, that only
      // this function and the sign-in trigger write.
      const timeline = fn('Timeline', serviceDist(SERVICE, 'query-side', 'timeline'), 'index.handler', {
        TIMELINE_TABLE: props.timelineTable.tableName,
        BACKOFFICE_AUDIT_TABLE: props.management.auditTable.tableName,
        ...pseudonym.variables,
      }, 30);
      // What the system did to an access goes to the trail of the operators (RN-BKO-MCPMEM-005), which is append-only.
      timeline.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:PutItem'], resources: [props.management.auditTable.tableArn] }));
      props.timelineTable.grant(timeline, 'dynamodb:PutItem', 'dynamodb:ConditionCheckItem', 'dynamodb:Query', 'dynamodb:BatchWriteItem');
      props.key.grantEncryptDecrypt(timeline);
      pseudonym.grantRead(timeline);
      const { queue: timelineQueue, dlq: timelineDlq } = projectorQueue(this, prefix, timeline, 'Timeline');
      for (const [service, slug] of Object.entries(TIMELINE_SOURCES)) {
        subscribe(this, `Timeline-${slug}`, { ruleName: `${prefix}-timeline-${slug}`, bus: props.bus, source: eventSource(service), slug, queue: timelineQueue });
      }
      dlqAlarm(this, props.alarms, 'TimelineDlqAlarm', timelineDlq, `${SERVICE}-timeline`);

      // Search and records of the backoffice (RF-BKO-VISAO, ADR-0061): only reads the projections, the
      // timeline and what the trail says about one family or account, and writes the trail.
      const appClients = this.toJsonString(Object.fromEntries(Object.entries(props.devices).map(([device, client]) => [client.userPoolClientId, device])));
      const adminQuery = fn('AdminQuery', serviceDist(SERVICE, 'query-side', 'admin-query'), 'index.handler', {
        TABLE_NAME: props.readTable.tableName,
        TIMELINE_TABLE: props.timelineTable.tableName,
        APP_CLIENTS: appClients,
        EXPORT_BUCKET: exports.bucketName,
        ...pseudonym.variables,
        ...managementVariables(this, props.management),
      });
      props.readTable.grantReadData(adminQuery);
      props.timelineTable.grant(adminQuery, 'dynamodb:Query');
      grantTrailAbout(adminQuery, props.management);
      pseudonym.grantRead(adminQuery);
      grantManagement(adminQuery, 'query', props.management);
      // Puts the parts of an export together, and signs the link to it.
      adminQuery.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:GetObject'], resources: [exports.arnForObjects('*')] }));
      adminQuery.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:PutObject'], resources: [exports.arnForObjects('*/file.json')] }));
      adminQuery.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:ListBucket'], resources: [exports.bucketArn] }));

      // Commands of the operators: the reveal of sensitive data (RF-BKO-VISAO-005) and the actions (RF-BKO-ACAO). The state goes with its event in one transaction, and blocking or ending the
      // sessions signs the account out of the user pool of the families.
      const adminCommand = fn('AdminCommand', serviceDist(SERVICE, 'command-side', 'admin-command'), 'index.handler', {
        TABLE_NAME: props.writeTable.tableName,
        READ_TABLE_NAME: props.readTable.tableName,
        USER_POOL_ID: props.userPool.userPoolId,
        APP_CLIENTS: appClients,
        EXPORT_BUCKET: exports.bucketName,
        ...pseudonym.variables,
        ...managementVariables(this, props.management),
      });
      props.writeTable.grant(adminCommand, 'dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:DeleteItem', 'dynamodb:BatchWriteItem');
      // Only counts the sessions it ends.
      props.readTable.grant(adminCommand, 'dynamodb:Query');
      adminCommand.addToRolePolicy(
        new iam.PolicyStatement({ actions: ['cognito-idp:ListUsers', 'cognito-idp:AdminUserGlobalSignOut'], resources: [props.userPool.userPoolArn] }),
      );
      adminCommand.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:PutObject'], resources: [exports.arnForObjects('*/parts/family.json')] }));
      pseudonym.grantRead(adminCommand);
      grantManagement(adminCommand, 'command', props.management);
      managementRoutes(props.management, SLUG, { command: adminCommand, query: adminQuery });
    }

    // Token handler of the web-app (PQ-062, DEC-300): refresh token in an HttpOnly cookie under `/api/auth`, so a
    // full page load keeps the session (RF-IDF-AUTH-006). No JWT authorizer: these routes authenticate by the cookie.
    // No AWS permission: it only calls the public Cognito endpoints of a client without secret.
    const tokenHandler = fn('TokenHandler', serviceDist(SERVICE, 'query-side', 'token-handler'), 'index.handler', {
      COGNITO_DOMAIN: props.managedLoginDomain,
      COGNITO_CLIENT_ID: props.webAppClient.userPoolClientId,
      REDIRECT_URIS: config.auth.callbacks.web.join(','),
      ...(testAccounts ? { TEST_ACCOUNTS: 'enabled' } : {}),
    });
    // A failing token handler signs every web-app user out on a full page load (TRV-017).
    const tokenRoutes = new HttpLambdaIntegration('TokenHandler', tokenHandler);
    // `password`: the web-app's password sign-in (ADR-0071), every environment; the flag decides in the pool's
    // pre authentication trigger. `session` (importing a refresh token) stays only where test accounts exist.
    for (const action of ['token', 'refresh', 'logout', 'password', ...(testAccounts ? ['session'] : [])]) {
      props.api.addRoutes({ path: `/api/auth/v1/${action}`, methods: [apigw.HttpMethod.POST], integration: tokenRoutes });
    }

    // No JWT: creating an account, asking for a code and the new password with it happen before any session (ADR-0071).
    // The stage throttling caps them; the service limits codes per e-mail (RN-IDF-SENHA-008). ChangePassword stays on
    // the `{name}` route behind the JWT authorizer.
    for (const name of ['SignUpWithPassword', 'ConfirmPasswordReset', 'ResendSignUpCode', 'RequestPasswordCode']) {
      props.api.addRoutes({ path: `/api/${SLUG}/v1/commands/${name}`, methods: [apigw.HttpMethod.POST], integration: commands });
    }

    // Daily purge of password accounts that never confirmed their e-mail within 7 days (RN-IDF-SENHA-005), every
    // environment and whatever the flag says. It lists only UNCONFIRMED users and never signs.
    const unconfirmedPurge = fn(
      'UnconfirmedPurge',
      serviceDist(SERVICE, 'command-side', 'unconfirmed-purge'),
      'index.handler',
      { TABLE_NAME: props.writeTable.tableName, ...pseudonym.variables, ...passwordEnvironment },
      300,
    );
    props.flags.grantRead(unconfirmedPurge);
    pseudonym.grantRead(unconfirmedPurge);
    unconfirmedPurge.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['cognito-idp:ListUsers', 'cognito-idp:AdminDeleteUser'], resources: [props.userPool.userPoolArn] }),
    );
    new events.Rule(this, 'UnconfirmedPurgeSchedule', {
      ruleName: `${prefix}-unconfirmed-purge`,
      schedule: events.Schedule.rate(Duration.days(1)),
      targets: [new targets.LambdaFunction(unconfirmedPurge, { retryAttempts: 2 })],
    });

    if (testAccounts) {
      // No JWT: the service checks the test key itself (RN-IDF-TESTE-003). These routes do not exist in prod.
      for (const name of ['CreateTestAccount', 'DeleteTestAccount', ...(config.auth.memberMcp ? ['SetTestAccountMcpAccess'] : [])]) {
        props.api.addRoutes({ path: `/api/${SLUG}/v1/commands/${name}`, methods: [apigw.HttpMethod.POST], integration: commands });
      }
      // Daily purge of test accounts older than 24 h (RN-IDF-TESTE-011).
      const purge = fn(
        'TestAccountPurge',
        serviceDist(SERVICE, 'command-side', 'test-account-purge'),
        'index.handler',
        // Same configuration as the command function; the purge never signs, so it does not read the signing key.
        { TABLE_NAME: props.writeTable.tableName, ...pseudonym.variables, ...passwordEnvironment, ...testAccountEnvironment },
        300,
      );
      props.writeTable.grantReadWriteData(purge);
      pseudonym.grantRead(purge);
      props.key.grantEncrypt(purge);
      grantTestAccounts(purge);
      new events.Rule(this, 'TestAccountPurgeSchedule', {
        ruleName: `${prefix}-test-account-purge`,
        schedule: events.Schedule.rate(Duration.days(1)),
        targets: [new targets.LambdaFunction(purge, { retryAttempts: 2 })],
      });
    }
  }
}
