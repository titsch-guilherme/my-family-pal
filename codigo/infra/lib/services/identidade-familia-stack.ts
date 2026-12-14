// `mfp-<env>-svc-identidade-familia`: functions and routes of the identity service (ADR-0033) and its event flow
// (03-cqrs-e-eventos): write table Stream -> EventBridge Pipe (outbox items only, enriched into the CloudEvent) ->
// environment bus -> rule `mfp.family.*` -> SQS (+ DLQ) -> projector -> read table.
import { Duration, RemovalPolicy, SecretValue, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { pseudonymSecretName } from '../data-stack.ts';
import type { FlagsAccess } from '../flags-stack.ts';
import { alarm, dlqAlarm, lambdaAlarms, queueAgeAlarm, ruleAlarm, type AlarmTarget } from '../observability/alarms.ts';
import { serviceDist } from '../paths.ts';
import { eventSource, outboxRelay, projectorQueue, serviceAlarms, serviceFunctions, serviceRoutes, subscribe } from './cqrs-service.ts';
import { signUpSigningKeySecretName } from '../identity-stack.ts';
import { SERVICE } from './identidade-familia-data-stack.ts';

export interface IdentidadeFamiliaStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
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
}

/** Secret with the key of the test account API (`x-mfp-test-key`); the E2E runner reads it by name. */
export const testAccountKeySecretName = (env: string): string => `mfp/${env}/identity/test-account-key`;

/** Route slug and event type prefix of the service (`/api/family/...`, `mfp.family.*`). */
export const SLUG = 'family';
const SOURCE = eventSource(SERVICE);

export class IdentidadeFamiliaStack extends Stack {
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
    // HMAC key of actor_hash/family_hash (secret created by `mfp-<env>-data`, resolved by CloudFormation at deploy): the
    // HTTP apps refuse to start in prod without it, and outside prod they would fall back to the development key that
    // is published in the repository.
    const pseudonym = { PSEUDONYM_SECRET: SecretValue.secretsManager(pseudonymSecretName(config.name)).unsafeUnwrap() };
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
      ...pseudonym,
      ...passwordEnvironment,
      ...testAccountEnvironment,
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
    // Decrypt too: a replayed invite command rebuilds its link from the sealed token (cr01 IDF-005).
    props.key.grantEncryptDecrypt(command);

    // Query side: reads its projections; opens invite tokens for "share again" (ADR-0041).
    const query = fn('Query', serviceDist(SERVICE, 'query-side', 'query-api'), 'index.handler', {
      TABLE_NAME: props.readTable.tableName,
      WRITE_TABLE_NAME: props.writeTable.tableName,
      ...pseudonym,
      ...props.flags.variables,
    });
    // QRY-GetFeatureFlags evaluates the client flags of the catalog on the server (ADR-0013).
    props.flags.grantRead(query);
    props.readTable.grantReadData(query);
    props.key.grantDecrypt(query);

    // Projector: SQS -> read table (reads the state the thin events point to from the write table).
    const projector = fn(
      'Projector',
      serviceDist(SERVICE, 'query-side', 'projector'),
      'index.handler',
      // The projector logs `family_hash` too, so it needs the same HMAC key (refuses to start in prod without it).
      { TABLE_NAME: props.readTable.tableName, WRITE_TABLE_NAME: props.writeTable.tableName, ...pseudonym },
      30,
    );
    props.readTable.grantReadWriteData(projector);
    props.writeTable.grantReadData(projector);

    const { queue, dlq } = projectorQueue(this, prefix, projector);
    const projectorRule = subscribe(this, 'FamilyEvents', { ruleName: `${prefix}-projector`, bus: props.bus, source: SOURCE, slug: SLUG, queue });

    // Account erasure: EVT-UserAccountDeleted -> SQS (+ DLQ) -> deletes the sign-in from the user pool, so an erased
    // account keeps no e-mail, name or photo there and its Google account or password no longer gets in
    // (RN-IDF-AUTH-010, RN-IDF-SENHA-010; cr01 IDF-001). Its role touches no table.
    const erasure = fn('AccountErasure', serviceDist(SERVICE, 'command-side', 'account-erasure'), 'index.handler', {
      USER_POOL_ID: props.userPool.userPoolId,
      ...pseudonym,
    }, 30);
    erasure.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['cognito-idp:ListUsers', 'cognito-idp:AdminDeleteUser'], resources: [props.userPool.userPoolArn] }),
    );
    const erasureDlq = new sqs.Queue(this, 'AccountErasureDlq', {
      queueName: `${prefix}-account-erasure-dlq`,
      retentionPeriod: Duration.days(14),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      enforceSSL: true,
    });
    const erasureQueue = new sqs.Queue(this, 'AccountErasureQueue', {
      queueName: `${prefix}-account-erasure`,
      visibilityTimeout: Duration.seconds(180),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      enforceSSL: true,
      deadLetterQueue: { queue: erasureDlq, maxReceiveCount: 5 },
    });
    erasure.addEventSource(new SqsEventSource(erasureQueue, { batchSize: 10, reportBatchItemFailures: true }));
    const erasureRule = new events.Rule(this, 'AccountDeleted', {
      ruleName: `${prefix}-account-erasure`,
      eventBus: props.bus,
      eventPattern: { source: [SOURCE], detailType: [{ prefix: `mfp.${SLUG}.UserAccountDeleted.` }] as unknown as string[] },
      targets: [new targets.SqsQueue(erasureQueue)],
    });
    lambdaAlarms(this, props.alarms, 'AccountErasureAlarms', erasure, `${SERVICE}-account-erasure`);
    dlqAlarm(this, props.alarms, 'AccountErasureDlqAlarm', erasureDlq, `${SERVICE}-account-erasure`);
    queueAgeAlarm(this, props.alarms, 'AccountErasureQueueAge', erasureQueue, `${SERVICE}-account-erasure`);
    ruleAlarm(this, props.alarms, 'AccountErasureRuleAlarm', erasureRule.ruleName, props.bus.eventBusName);

    // Invite expiry sweep (CMD-ExpireInvite, RF-IDF-CONVITE-005): every 6 hours, expires the open invites past their
    // validity, so EVT-InviteExpired goes out and a dependent's pending link goes back to none (cr01 IDF-007).
    const inviteExpiry = fn(
      'InviteExpiry',
      serviceDist(SERVICE, 'command-side', 'invite-expiry'),
      'index.handler',
      // Same configuration as the command function: the sweep runs the command through the same container.
      { TABLE_NAME: props.writeTable.tableName, ...pseudonym, ...passwordEnvironment },
      300,
    );
    props.writeTable.grantReadWriteData(inviteExpiry);
    props.flags.grantRead(inviteExpiry);
    new events.Rule(this, 'InviteExpirySchedule', {
      ruleName: `${prefix}-invite-expiry`,
      schedule: events.Schedule.rate(Duration.hours(6)),
      targets: [new targets.LambdaFunction(inviteExpiry, { retryAttempts: 2 })],
    });
    lambdaAlarms(this, props.alarms, 'InviteExpiryAlarms', inviteExpiry, `${SERVICE}-invite-expiry`);

    const { enricher, outboxDlq } = outboxRelay(this, prefix, config, { writeTable: props.writeTable, key: props.key, bus: props.bus, source: SOURCE });

    // Minimum alarms of the service (ADR-0011; alertas-e-slos §2).
    serviceAlarms(this, props.alarms, SERVICE, {
      command,
      query,
      projector,
      enricher,
      queue,
      dlq,
      outboxDlq,
      rules: { ProjectorRuleAlarm: projectorRule },
      bus: props.bus,
      writeTable: props.writeTable,
      readTable: props.readTable,
    });

    // Routes (ADR-0018 paths). GetInvitePreview is the only query without login (RN-IDF-CONVITE-015).
    const { commands, queries } = serviceRoutes({ api: props.api, authorizer: props.authorizer, slug: SLUG, command, query });
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/GetInvitePreview`, methods: [apigw.HttpMethod.GET], integration: queries });
    // Public as well: the flags marked for clients carry no personal data (ADR-0013, ADR-0066).
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/GetFeatureFlags`, methods: [apigw.HttpMethod.GET], integration: queries });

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
    lambdaAlarms(this, props.alarms, 'TokenHandlerAlarms', tokenHandler, `${SERVICE}-tokenhandler`);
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
      { TABLE_NAME: props.writeTable.tableName, ...pseudonym, ...passwordEnvironment },
      300,
    );
    props.flags.grantRead(unconfirmedPurge);
    unconfirmedPurge.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['cognito-idp:ListUsers', 'cognito-idp:AdminDeleteUser'], resources: [props.userPool.userPoolArn] }),
    );
    new events.Rule(this, 'UnconfirmedPurgeSchedule', {
      ruleName: `${prefix}-unconfirmed-purge`,
      schedule: events.Schedule.rate(Duration.days(1)),
      targets: [new targets.LambdaFunction(unconfirmedPurge, { retryAttempts: 2 })],
    });
    lambdaAlarms(this, props.alarms, 'UnconfirmedPurgeAlarms', unconfirmedPurge, `${SERVICE}-unconfirmed-purge`);

    if (testAccounts) {
      // No JWT: the service checks the test key itself (RN-IDF-TESTE-003). These routes do not exist in prod.
      for (const name of ['CreateTestAccount', 'DeleteTestAccount']) {
        props.api.addRoutes({ path: `/api/${SLUG}/v1/commands/${name}`, methods: [apigw.HttpMethod.POST], integration: commands });
      }
      // Daily purge of test accounts older than 24 h (RN-IDF-TESTE-011).
      const purge = fn(
        'TestAccountPurge',
        serviceDist(SERVICE, 'command-side', 'test-account-purge'),
        'index.handler',
        // Same configuration as the command function; the purge never signs, so it does not read the signing key.
        { TABLE_NAME: props.writeTable.tableName, ...pseudonym, ...passwordEnvironment, ...testAccountEnvironment },
        300,
      );
      props.writeTable.grantReadWriteData(purge);
      // Once a day, so the error rate of lambdaAlarms (5 invocations at least) never applies: any failed run alarms.
      alarm(this, props.alarms, 'TestAccountPurgeErrors', 'medium', 'Lambda test account purge: a daily run failed.', {
        alarmName: `lambda-${SERVICE}-testaccountpurge-errors`,
        metric: purge.metricErrors({ period: Duration.days(1), statistic: 'Sum' }),
        threshold: 0,
        evaluationPeriods: 1,
        comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      });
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
