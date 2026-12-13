// `mfp-<env>-identity`: Cognito user pool with Google federated (ADR-0015), one public app client per platform
// (Authorization Code + PKCE, no secret), and the identity service's triggers: pre sign-up (allowlist in dev, PQ-073)
// and pre token generation v2 (`mfp:*` claims, Essentials plan, PQ-061).
// While `auth.<env domain>` is not delegated yet, managed login uses the Cognito prefix domain.
import { CfnOutput, Duration, RemovalPolicy, SecretValue, Stack, type StackProps } from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { serviceDist } from './paths.ts';

export interface IdentityStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly readTable: dynamodb.ITableV2;
  readonly writeTable: dynamodb.ITableV2;
}

export type AppClientName = 'web-app' | 'android' | 'ios';

export class IdentityStack extends Stack {
  readonly userPool: cognito.UserPool;
  readonly clients: Readonly<Record<AppClientName, cognito.UserPoolClient>>;
  readonly domainUrl: string;

  constructor(scope: Construct, id: string, config: EnvConfig, props: IdentityStackProps) {
    super(scope, id, props);
    const retain = config.data.retainOnDelete;

    const triggerFunction = (name: string, handler: string) => {
      const fn = new lambda.Function(this, name, {
        functionName: `mfp-${config.name}-identidade-familia-${name.toLowerCase()}`,
        runtime: lambda.Runtime.NODEJS_26_X,
        architecture: lambda.Architecture.ARM_64,
        tracing: lambda.Tracing.ACTIVE,
        code: lambda.Code.fromAsset(serviceDist('identidade-familia', 'query-side', 'cognito-triggers')),
        handler,
        memorySize: 256,
        timeout: Duration.seconds(5),
        environment: {
          NODE_OPTIONS: '--enable-source-maps',
          SERVICE_ENV: config.name,
          STORE: 'dynamodb',
          TABLE_NAME: props.readTable.tableName,
          WRITE_TABLE_NAME: props.writeTable.tableName,
          TOKEN_CIPHER: 'kms',
          INVITE_TOKEN_KMS_KEY_ID: props.key.keyArn,
          ...(config.auth.restrictToAllowlist ? { ALLOWLIST_PARAMETER: config.auth.allowlistParameter } : {}),
        },
        logGroup: new logs.LogGroup(this, `${name}Logs`, {
          retention: config.observability.logRetentionDays,
          removalPolicy: RemovalPolicy.DESTROY,
        }),
      });
      props.readTable.grantReadData(fn);
      if (config.auth.restrictToAllowlist) {
        // The value (personal data) is set outside the code; the parameter is only referenced (PQ-073).
        ssm.StringListParameter.fromStringListParameterName(this, `${name}Allowlist`, config.auth.allowlistParameter).grantRead(fn);
      }
      return fn;
    };

    const preSignUp = triggerFunction('PreSignUp', 'index.preSignUp');
    const preToken = triggerFunction('PreToken', 'index.preTokenGeneration');

    this.userPool = new cognito.UserPool(this, 'Users', {
      userPoolName: `mfp-${config.name}-users`,
      featurePlan: cognito.FeaturePlan.ESSENTIALS,
      // Only Google (no own password, no e-mail sign-up): federated users are created at their first login.
      selfSignUpEnabled: false,
      signInAliases: { email: true },
      standardAttributes: {
        email: { required: false, mutable: true },
        fullname: { required: false, mutable: true },
        profilePicture: { required: false, mutable: true },
      },
      accountRecovery: cognito.AccountRecovery.NONE,
      deletionProtection: config.data.deletionProtection,
      removalPolicy: retain ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
      lambdaTriggers: { preSignUp },
    });
    this.userPool.addTrigger(cognito.UserPoolOperation.PRE_TOKEN_GENERATION_CONFIG, preToken, cognito.LambdaVersion.V2_0);

    const google = new cognito.UserPoolIdentityProviderGoogle(this, 'Google', {
      userPool: this.userPool,
      clientId: config.auth.googleClientId,
      clientSecretValue: SecretValue.secretsManager(config.auth.googleClientSecretName),
      scopes: ['openid', 'email', 'profile'],
      attributeMapping: {
        email: cognito.ProviderAttribute.GOOGLE_EMAIL,
        emailVerified: cognito.ProviderAttribute.GOOGLE_EMAIL_VERIFIED,
        fullname: cognito.ProviderAttribute.GOOGLE_NAME,
        profilePicture: cognito.ProviderAttribute.GOOGLE_PICTURE,
      },
    });

    const domain = this.userPool.addDomain('Domain', {
      cognitoDomain: { domainPrefix: config.domain.cognitoPrefix },
      managedLoginVersion: cognito.ManagedLoginVersion.CLASSIC_HOSTED_UI,
    });
    this.domainUrl = domain.baseUrl();

    const client = (name: AppClientName, callbackUrls: readonly string[], logoutUrls: readonly string[]) => {
      const appClient = this.userPool.addClient(name, {
        userPoolClientName: name,
        generateSecret: false,
        authFlows: {},
        oAuth: {
          flows: { authorizationCodeGrant: true },
          scopes: [cognito.OAuthScope.OPENID, cognito.OAuthScope.EMAIL, cognito.OAuthScope.PROFILE],
          callbackUrls: [...callbackUrls],
          logoutUrls: [...logoutUrls],
        },
        supportedIdentityProviders: [cognito.UserPoolClientIdentityProvider.GOOGLE],
        accessTokenValidity: Duration.hours(1),
        idTokenValidity: Duration.hours(1),
        refreshTokenValidity: Duration.days(30),
        enableTokenRevocation: true,
        preventUserExistenceErrors: true,
      });
      appClient.node.addDependency(google);
      new CfnOutput(this, `${name}ClientId`, { value: appClient.userPoolClientId });
      return appClient;
    };

    this.clients = {
      'web-app': client('web-app', config.auth.callbacks.web, config.auth.logouts.web),
      android: client('android', config.auth.callbacks.android, config.auth.logouts.android),
      ios: client('ios', config.auth.callbacks.ios, config.auth.logouts.ios),
    };

    new CfnOutput(this, 'UserPoolId', { value: this.userPool.userPoolId });
    new CfnOutput(this, 'Issuer', { value: this.userPool.userPoolProviderUrl });
    new CfnOutput(this, 'ManagedLoginDomain', { value: this.domainUrl });
  }
}
