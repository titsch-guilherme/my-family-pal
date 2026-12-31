// Composition of the calendar module: picks the gateway (HTTP, or the fake of the local build with the
// `dev.fakeAdapters` flag, ADR-0067), the clock and what is kept on the device. Only this layer knows adapters and the
// domain together.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { browserDeviceStore } from '../adapters/outbound/browser-device-store.ts';
import { createHttpCalendarGateway } from '../adapters/outbound/http-calendar-gateway.ts';
import type { CalendarGateway } from '../domain/calendar-gateway.ts';
import type { DeviceStore } from '../domain/device-store.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

interface Dependencies {
  readonly gateway: CalendarGateway;
  /** Clock of the screens: the real one, or the example data's with the fake of the local build. */
  readonly now: () => Date;
  readonly device: DeviceStore;
}

const DependenciesContext = createContext<Dependencies | null>(null);
const systemNow = () => new Date();

export function CalendarDependenciesProvider(props: Partial<Dependencies> & { readonly children?: ReactNode }) {
  const outer = useContext(DependenciesContext);
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway, now, device } = props;
  const value = useMemo((): Dependencies => {
    // The tests wrap the module with their own dependencies.
    if (!gateway && outer) return outer;
    return {
      gateway: gateway ?? (fakes ? fakes.gateway() : createHttpCalendarGateway(http)),
      now: now ?? fakes?.now ?? systemNow,
      device: device ?? browserDeviceStore,
    };
  }, [gateway, now, device, outer, fakes, http]);
  return <DependenciesContext.Provider value={value}>{props.children}</DependenciesContext.Provider>;
}

export function useCalendarDependencies(): Dependencies {
  const value = useContext(DependenciesContext);
  if (!value) throw new Error('CalendarDependenciesProvider is missing');
  return value;
}
