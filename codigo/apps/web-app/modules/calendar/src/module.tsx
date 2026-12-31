// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.
// Family calendar (08-tarefas-e-calendario): the month, the week and the agenda, the details of an event, the form
// and the search. No navigation item yet: the destination comes with area 00.

import { SnackbarProvider } from '@mfp/ui';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { CalendarPage } from './adapters/inbound/ui/CalendarPage.tsx';
import { EventFormPage } from './adapters/inbound/ui/EventFormPage.tsx';
import { SearchPage } from './adapters/inbound/ui/SearchPage.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { CalendarDependenciesProvider } from './di/calendar-dependencies.tsx';

const calendarModule: FeatureModule<'calendar'> = {
  id: 'calendar',
  get title() {
    return t.calendar.title;
  },
  routes: [
    {
      path: 'calendar',
      element: (
        <SnackbarProvider>
          <CalendarDependenciesProvider>
            <Outlet />
          </CalendarDependenciesProvider>
        </SnackbarProvider>
      ),
      children: [
        { index: true, element: <CalendarPage /> },
        { path: 'search', element: <SearchPage /> },
        { path: 'new', element: <EventFormPage /> },
        { path: ':eventId/edit', element: <EventFormPage /> },
      ],
    },
  ],
  navItems: [],
};

export default calendarModule;
