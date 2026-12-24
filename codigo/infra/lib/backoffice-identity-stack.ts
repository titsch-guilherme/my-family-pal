// `mfp-<env>-backoffice-identity`: Cognito user pool of the backoffice operators (ADR-0060), apart from the families' pool
// (ADR-0015). No self sign-up: the first platform administrator comes from here, the others by invitation. MFA is
// required and satisfied by a passkey with user verification, or by the password plus an authenticator code (TOTP),
// which every operator registers as the backup. No SMS and no code by e-mail.
// The managed login is the only sign-in page and uses the Cognito prefix domain while CloudFront, which a custom
// domain needs, is blocked. Passkeys are bound to the domain: moving to `auth.admin.<env domain>` asks every operator to
// register theirs again (DEC-1012).
import { CfnOutput, Duration, RemovalPolicy, Stack, Tags, type StackProps } from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { USER_POOL_TAG } from './identity-stack.ts';

export const OPERATOR_POOL_TAG_VALUE = 'operators';

/** Roles of an operator, carried in `cognito:groups` (ADR-0060 §5, RN-BKO-ACESSO-007). */
export const OPERATOR_ROLES = {
  'platform-admin': 'Runs the platform: operators, limits and irreversible actions',
  support: 'Helps families: records, blocks and corrections with a reason',
  'catalog-curator': 'Looks after the base catalog',
  viewer: 'Reads, without changing or revealing data',
} as const;

export class BackofficeIdentityStack extends Stack {
  readonly userPool: cognito.UserPool;
  readonly webClient: cognito.UserPoolClient;
  readonly domainUrl: string;

  constructor(scope: Construct, id: string, config: EnvConfig, backoffice: NonNullable<EnvConfig['backoffice']>, props: StackProps) {
    super(scope, id, props);

    this.userPool = new cognito.UserPool(this, 'Operators', {
      userPoolName: `mfp-${config.name}-backoffice`,
      featurePlan: cognito.FeaturePlan.ESSENTIALS,
      selfSignUpEnabled: false,
      signInAliases: { email: true },
      autoVerify: { email: true },
      // The schema of a pool cannot change after it is created. Every app client may write a required attribute, so the
      // e-mail is immutable: an operator cannot leave the team's domain, and another e-mail is another invitation.
      standardAttributes: { email: { required: true, mutable: false }, fullname: { required: false, mutable: true } },
      // Identifier kept when a reset of the factors creates the account again with another `sub` (RN-BKO-ACESSO-008).
      customAttributes: { operator_id: new cognito.StringAttribute({ maxLen: 64, mutable: false }) },
      // Cognito demands the password factor; managed login only takes it together with the authenticator code.
      signInPolicy: { allowedFirstAuthFactors: { password: true, passkey: true } },
      mfa: cognito.Mfa.REQUIRED,
      mfaSecondFactor: { otp: true, sms: false, email: false },
      passkeyUserVerification: cognito.PasskeyUserVerification.REQUIRED,
      // No relying party id: Cognito refuses the prefix domain here, because the pool exists before its domain does.
      // Unset, it defaults to the prefix domain of the pool (DEC-1012).
      passwordPolicy: {
        minLength: 16,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
        // An invitation is good for 72 hours (RN-BKO-ACESSO-006).
        tempPasswordValidity: Duration.days(3),
      },
      // Recovery is the other factor or a platform administrator, never an e-mail (RN-BKO-ACESSO-008).
      accountRecovery: cognito.AccountRecovery.NONE,
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    });
    // Not a property of the L2 construct yet: the passkey with user verification counts as MFA.
    (this.userPool.node.defaultChild as cognito.CfnUserPool).webAuthnFactorConfiguration = 'MULTI_FACTOR_WITH_USER_VERIFICATION';
    // The families' triggers only manage the pool tagged `users`, never this one (BKO-003).
    Tags.of(this.userPool).add(USER_POOL_TAG, OPERATOR_POOL_TAG_VALUE);

    const groups = Object.entries(OPERATOR_ROLES).map(
      ([groupName, description]) => new cognito.CfnUserPoolGroup(this, `Role-${groupName}`, { userPoolId: this.userPool.userPoolId, groupName, description }),
    );

    const domain = this.userPool.addDomain('Domain', {
      cognitoDomain: { domainPrefix: backoffice.cognitoPrefix },
      managedLoginVersion: cognito.ManagedLoginVersion.NEWER_MANAGED_LOGIN,
    });
    this.domainUrl = domain.baseUrl();

    this.webClient = this.userPool.addClient('web-admin-app', {
      userPoolClientName: 'web-admin-app',
      generateSecret: false,
      // Choice of the first factor (passkey, or password and code).
      authFlows: { user: true },
      oAuth: {
        flows: { authorizationCodeGrant: true },
        // COGNITO_ADMIN: only with it does an operator's own token list the passkeys (ListWebAuthnCredentials).
        scopes: [cognito.OAuthScope.OPENID, cognito.OAuthScope.EMAIL, cognito.OAuthScope.PROFILE, cognito.OAuthScope.COGNITO_ADMIN],
        callbackUrls: [...backoffice.callbacks],
        logoutUrls: [...backoffice.logouts],
      },
      supportedIdentityProviders: [cognito.UserPoolClientIdentityProvider.COGNITO],
      // With that scope the operator may write these attributes, and only the name can change.
      writeAttributes: new cognito.ClientAttributes().withStandardAttributes({ email: true, fullname: true }),
      // RN-BKO-ACESSO-004: 15 minutes in the web, sessions of up to 8 hours.
      accessTokenValidity: Duration.minutes(15),
      idTokenValidity: Duration.minutes(15),
      refreshTokenValidity: Duration.hours(8),
      enableTokenRevocation: true,
      preventUserExistenceErrors: true,
    });
    // Managed login answers with an error page for an app client that has no style.
    new cognito.CfnManagedLoginBranding(this, 'WebLoginStyle', {
      userPoolId: this.userPool.userPoolId,
      clientId: this.webClient.userPoolClientId,
      useCognitoProvidedValues: true,
    });

    // Cognito e-mails the temporary password; the e-mail is personal data and comes from the environment.
    if (backoffice.firstAdminEmail) {
      const admin = new cognito.CfnUserPoolUser(this, 'FirstAdmin', {
        userPoolId: this.userPool.userPoolId,
        username: backoffice.firstAdminEmail,
        desiredDeliveryMediums: ['EMAIL'],
        userAttributes: [
          { name: 'email', value: backoffice.firstAdminEmail },
          { name: 'email_verified', value: 'true' },
        ],
      });
      const membership = new cognito.CfnUserPoolUserToGroupAttachment(this, 'FirstAdminRole', {
        userPoolId: this.userPool.userPoolId,
        groupName: 'platform-admin',
        username: admin.ref,
      });
      groups.forEach((group) => membership.addDependency(group));
    }

    new CfnOutput(this, 'UserPoolId', { value: this.userPool.userPoolId });
    new CfnOutput(this, 'Issuer', { value: this.userPool.userPoolProviderUrl });
    new CfnOutput(this, 'ManagedLoginDomain', { value: this.domainUrl });
    new CfnOutput(this, 'WebAdminAppClientId', { value: this.webClient.userPoolClientId });
  }
}
