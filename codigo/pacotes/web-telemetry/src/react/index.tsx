import { createContext, useContext, type ReactNode } from 'react';
import { noopTelemetry, type Telemetry } from '../telemetry.ts';

const TelemetryContext = createContext<Telemetry>(noopTelemetry);

export function TelemetryProvider(props: { readonly telemetry: Telemetry; readonly children?: ReactNode }) {
  return <TelemetryContext.Provider value={props.telemetry}>{props.children}</TelemetryContext.Provider>;
}

/** Without a provider, returns the no-op (telemetry is optional; it never breaks the screen). */
export function useTelemetry(): Telemetry {
  return useContext(TelemetryContext);
}
