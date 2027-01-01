// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.
// Family calendar (08-tarefas-e-calendario): the month, the week and the agenda, the details of an event, the form,
// the search, the connected calendars and the reminders. No navigation item yet: the destination comes with area 00.

import { SnackbarProvider } from '@mfp/ui';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AgendaPage, AgendaLinkPage } from './adapters/inbound/ui/AgendaFormPages.tsx';
import { AgendasPage } from './adapters/inbound/ui/AgendasPage.tsx';
import { CalendarPage } from './adapters/inbound/ui/CalendarPage.tsx';
import { EventFormPage } from './adapters/inbound/ui/EventFormPage.tsx';
import { ChooseAgendasPage, GoogleCallbackPage, GooglePage } from './adapters/inbound/ui/GooglePages.tsx';
import { RemindersPage } from './adapters/inbound/ui/RemindersPage.tsx';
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
        { path: 'reminders', element: <RemindersPage /> },
        { path: 'connected', element: <AgendasPage /> },
        { path: 'connected/google', element: <GooglePage /> },
        { path: 'connected/link', element: <AgendaLinkPage /> },
        { path: 'connected/accounts/:connectionId', element: <ChooseAgendasPage /> },
        { path: 'connected/:calendarId', element: <AgendaPage /> },
        // Where Google sends the person back: the service and the OAuth client have this address (ADR-0088).
        { path: 'callback', element: <GoogleCallbackPage /> },
      ],
    },
  ],
  navItems: [],
};

export default calendarModule;
