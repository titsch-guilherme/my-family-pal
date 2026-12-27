// Pre-flight and cleanup of a journey of the backoffice (RF-BKO-ACESSO-009, DEC-1205): operators that exist only in dev,
// created as invited people. The address of the e-mail is chosen by the server and nothing is ever sent to it.
import { randomPassword, TEST_KEY_HEADER } from './test-accounts.mjs';

const post = async (env, name, body, fetchImpl) => {
  const response = await fetchImpl(`${env.adminUrl}/api/backoffice/v1/commands/${name}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', [TEST_KEY_HEADER]: env.testKey },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${name} answered ${response.status}. 401: test key; 404: environment without test operators; 429: cap of live test operators.`);
  }
  return (await response.json()).result;
};

/** Creates a test operator that has not signed in yet: `password` is provisional and is changed at the first access. */
export const createTestOperator = async (env, name, roles, fetchImpl = fetch) => {
  const password = randomPassword();
  const { email, operatorId } = await post(env, 'CreateTestOperator', { password, name, roles }, fetchImpl);
  return { email, password, operatorId, name, roles };
};

/** Deletes a test operator and ends its sessions. Idempotent; a failure here never hides the failure of the journey. */
export const deleteTestOperator = async (env, email, fetchImpl = fetch) => {
  try {
    await post(env, 'DeleteTestOperator', { email }, fetchImpl);
    return true;
  } catch (error) {
    console.warn(`cleanup: ${error.message} The next creation removes what is left after 24 h.`);
    return false;
  }
};
