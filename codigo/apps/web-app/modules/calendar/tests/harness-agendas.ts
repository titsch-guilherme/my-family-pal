import { screen, within } from '@testing-library/react';
import { createFakeAgendas, type FakeAgendasCase } from '../src/adapters/outbound/fake-agendas.ts';
import { createFakeCalendarState } from '../src/adapters/outbound/fake-calendar-gateway.ts';
import { renderCalendar, type HarnessOptions } from './harness.tsx';

/** Guilherme's calendars in one of the states of the example. */
export const renderAgendas = (which: FakeAgendasCase = 'connected', path = '/calendar/connected', options: HarnessOptions = {}) =>
  renderCalendar(path, { state: { ...createFakeCalendarState(), agendas: createFakeAgendas(which) }, ...options });
export const block = (name: string) => screen.findByRole('region', { name });
export const row = (region: HTMLElement, name: string) => within(region).getByText(name).closest('.mfp-list-item') as HTMLElement;
