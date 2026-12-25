// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.
// Family tasks (08-tarefas-e-calendario): the board and the search. The form of a task, the task box, the
// stars, the rewards, the history of a routine and the timer come next, and the module stays hidden until then.

import { SnackbarProvider } from '@mfp/ui';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { BoardPage } from './adapters/inbound/ui/BoardPage.tsx';
import { SearchPage } from './adapters/inbound/ui/SearchPage.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { TasksDependenciesProvider } from './di/tasks-dependencies.tsx';

const tasksModule: FeatureModule<'tasks'> = {
  id: 'tasks',
  get title() {
    return t.tasks.title;
  },
  routes: [
    {
      path: 'tasks',
      element: (
        <SnackbarProvider>
          <TasksDependenciesProvider>
            <Outlet />
          </TasksDependenciesProvider>
        </SnackbarProvider>
      ),
      children: [
        { index: true, element: <BoardPage /> },
        { path: 'search', element: <SearchPage /> },
      ],
    },
  ],
  navItems: [],
};

export default tasksModule;
