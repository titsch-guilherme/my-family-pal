import { createContext, useContext, type ReactNode } from 'react';
import { noopTelemetry, type Telemetry } from '../telemetry.ts';

const TelemetryContext = createContext<Telemetry>(noopTelemetry);

export function TelemetryProvider(props: { readonly telemetry: Telemetry; readonly children?: ReactNode }) {
  return <TelemetryContext.Provider value={props.telemetry}>{props.children}</TelemetryContext.Provider>;
}

/** Sem provider, devolve o no-op (telemetria é opcional; nunca quebra a tela). */
export function useTelemetry(): Telemetry {
  return useContext(TelemetryContext);
}
