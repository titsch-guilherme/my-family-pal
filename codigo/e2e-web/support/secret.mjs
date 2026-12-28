/** Playwright writes what it was typing in the error of a field that takes nothing, and the error goes to the log and the JUnit. */
export const typeSecret = async (field, secret) => {
  await field.fill(secret).catch(() => {
    throw new Error('The page did not take the password.');
  });
};
