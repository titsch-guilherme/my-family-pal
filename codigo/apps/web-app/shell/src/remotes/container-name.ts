/** Same as `containerName` in tooling/web-app.mjs (the architecture check compares both). */
export const containerName = (id: string): string => `mfp_${id}`;

/** Key of the single module exposed per remote (`exposes: { './Module': ... }`). */
export const EXPOSED_MODULE = 'Module';
