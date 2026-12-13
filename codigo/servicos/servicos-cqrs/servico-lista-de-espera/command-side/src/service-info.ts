// Service identity. The scaffolding script (scripts/new-service.ts) rewrites these constants.

/** Service name (logs, event `source`, table and function names). */
export const SERVICE_NAME = 'servico-lista-de-espera';
/** Slug in the path `/api/<slug>/v<major>/...` (ADR-0018). */
export const SERVICE_SLUG = 'waitlist';
export const API_MAJOR = 1;
