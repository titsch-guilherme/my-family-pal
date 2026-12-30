// Which app clients of the families' pool are the ones of the apps (ADR-0093). The ids come from a parameter. The deploy that
// creates it updates the trigger first, because the parameter needs the clients, the clients the pool, and the pool the
// trigger: until it is there, Cognito says it, so nobody loses the session of an app in the middle of a deploy (DEC-2462).
import { CognitoIdentityProviderClient, DescribeUserPoolClientCommand } from '@aws-sdk/client-cognito-identity-provider';

const APP_CLIENT_NAMES: ReadonlySet<string> = new Set(['web-app', 'android', 'ios']);

/** `readIds` answers `undefined` when the parameter is not there yet, and fails for any other reason. */
export const createAppClients =
  (readIds: () => Promise<string | undefined>, cognito: Pick<CognitoIdentityProviderClient, 'send'> = new CognitoIdentityProviderClient({})) =>
  async (userPoolId: string, clientId: string): Promise<boolean> => {
    const ids = await readIds();
    if (ids !== undefined) return ids.split(',').includes(clientId);
    const { UserPoolClient } = await cognito.send(new DescribeUserPoolClientCommand({ UserPoolId: userPoolId, ClientId: clientId }));
    // Anyone may register a client with the name of an app: only the type tells them apart, and without it nobody gets in.
    if (!UserPoolClient?.ClientType) throw new Error('app client of unknown type');
    return UserPoolClient.ClientType === 'REGULAR' && APP_CLIENT_NAMES.has(UserPoolClient.ClientName ?? '');
  };
