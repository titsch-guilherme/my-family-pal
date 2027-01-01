// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.
// Family tasks (08-tarefas-e-calendario): the board, the search, the form of a task, the task box, the stars, the
// rewards, the history of a routine and the timer. No navigation item yet: the destination comes with area 00.

import { SnackbarProvider } from '@mfp/ui';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { BoardPage } from './adapters/inbound/ui/BoardPage.tsx';
import { HabitPage } from './adapters/inbound/ui/HabitPage.tsx';
import { RewardPage } from './adapters/inbound/ui/RewardPage.tsx';
import { RewardsPage } from './adapters/inbound/ui/RewardsPage.tsx';
import { SearchPage } from './adapters/inbound/ui/SearchPage.tsx';
import { StarsPage } from './adapters/inbound/ui/StarsPage.tsx';
import { TaskBoxPage } from './adapters/inbound/ui/TaskBoxPage.tsx';
import { TaskFormPage } from './adapters/inbound/ui/TaskFormPage.tsx';
import { TemplatePage } from './adapters/inbound/ui/TemplatePage.tsx';
import { TimerNotice } from './adapters/inbound/ui/TimerNotice.tsx';
import { TimerPage } from './adapters/inbound/ui/TimerPage.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { TimerProvider } from './adapters/inbound/ui/use-timer.tsx';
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
            <TimerProvider>
              <Outlet />
              <TimerNotice />
            </TimerProvider>
          </TasksDependenciesProvider>
        </SnackbarProvider>
      ),
      children: [
        { index: true, element: <BoardPage /> },
        { path: 'search', element: <SearchPage /> },
        { path: 'box', element: <TaskBoxPage /> },
        { path: 'box/:templateId/edit', element: <TemplatePage /> },
        { path: 'stars', element: <StarsPage /> },
        { path: 'rewards', element: <RewardsPage /> },
        { path: 'rewards/new', element: <RewardPage /> },
        { path: 'rewards/:rewardId/edit', element: <RewardPage /> },
        { path: 'new', element: <TaskFormPage /> },
        { path: ':seriesId/edit', element: <TaskFormPage /> },
        { path: ':seriesId/history', element: <HabitPage /> },
        { path: ':seriesId/timer', element: <TimerPage /> },
      ],
    },
  ],
  // The end of the timer is told over any screen of the app (RN-TAR-HABITO-009; TAR-P-34).
  sessionEffects: (
    <TasksDependenciesProvider>
      <TimerProvider>
        <TimerNotice outside />
      </TimerProvider>
    </TasksDependenciesProvider>
  ),
  navItems: [],
};

export default tasksModule;
