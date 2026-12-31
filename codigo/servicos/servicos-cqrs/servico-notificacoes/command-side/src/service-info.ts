// Service identity. The scaffolding script (scripts/new-service.ts) rewrites these constants.

/** Service name (logs, event `source`, table and function names). */
export const SERVICE_NAME = 'servico-notificacoes';
/** Slug in the path `/api/<slug>/v<major>/...` (ADR-0018). */
export const SERVICE_SLUG = 'notifications';
export const API_MAJOR = 1;
