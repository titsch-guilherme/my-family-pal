import { ExternalAccountClient } from 'google-auth-library';

/**
 * Access to FCM with the role of the function itself: Google trusts the AWS account (workload identity federation), so
 * there is no key of a service account to keep. `credentials` is the configuration file of the federation, with no secret.
 */
export const googleAccess = (credentials: string): (() => Promise<string>) => {
  const client = ExternalAccountClient.fromJSON(JSON.parse(credentials));
  if (!client) throw new Error('FCM_CREDENTIALS is not an external account configuration.');
  client.scopes = ['https://www.googleapis.com/auth/firebase.messaging'];
  return async () => {
    const { token } = await client.getAccessToken();
    if (!token) throw new Error('Google did not give an access token.');
    return token;
  };
};
