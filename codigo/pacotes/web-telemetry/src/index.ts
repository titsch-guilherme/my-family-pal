export { combineTelemetry, createDeferredTelemetry, noopTelemetry, type Telemetry, type TelemetryAttributes, type TelemetryValue } from './telemetry.ts';
export { describeError, sanitizeAttributes, sanitizeUrl, type ErrorDescription } from './sanitize.ts';
export {
  createConsoleTelemetry,
  createRumTelemetry,
  type ConsoleTelemetryOptions,
  type RumClientLike,
  type RumTelemetryOptions,
} from './adapters.ts';
