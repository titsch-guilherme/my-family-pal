/** Igual a `containerName` de tooling/web-app.mjs (a checagem de arquitetura compara os dois). */
export const containerName = (id: string): string => `mfp_${id}`;

/** Chave do único módulo exposto por remote (`exposes: { './Module': ... }`). */
export const EXPOSED_MODULE = 'Module';
