// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.
// Family tasks (08-tarefas-e-calendario): the board, the search, the form of a task, and the task box. The
// stars, the rewards, the history of a routine and the timer come next, and the module stays hidden until then.

import { SnackbarProvider } from '@mfp/ui';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { BoardPage } from './adapters/inbound/ui/BoardPage.tsx';
import { SearchPage } from './adapters/inbound/ui/SearchPage.tsx';
import { TaskBoxPage } from './adapters/inbound/ui/TaskBoxPage.tsx';
import { TaskFormPage } from './adapters/inbound/ui/TaskFormPage.tsx';
import { TemplatePage } from './adapters/inbound/ui/TemplatePage.tsx';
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
        { path: 'box', element: <TaskBoxPage /> },
        { path: 'box/:templateId/edit', element: <TemplatePage /> },
        { path: 'new', element: <TaskFormPage /> },
        { path: ':seriesId/edit', element: <TaskFormPage /> },
      ],
    },
  ],
  navItems: [],
};

export default tasksModule;
