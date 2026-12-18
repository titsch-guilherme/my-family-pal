/**
 * Options of `@fastify/aws-lambda` for every Lambda entry of the services (API Gateway HTTP API, payload v2).
 *
 * The adapter splits by default every query string value that has a comma after the first character into an array
 * (`parseCommaSeparatedQueryParams`). No query contract has an array parameter, so a typed comma only broke the
 * request: "arroz," became `["arroz", ""]` and the contract (`type: string`) refused it with 400 validation-failed.
 * The value reaches the routes as the person typed it, as it does in the local composition.
 */
export const LAMBDA_OPTIONS = { parseCommaSeparatedQueryParams: false } as const;
