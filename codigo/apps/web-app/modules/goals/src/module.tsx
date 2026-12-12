// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.
// Saúde › Objetivos (/goals) e Saúde › Medidas (/measurements), telas Objetivos, Progresso e AvaliacaoCorporal
// do módulo 03 (capacidades objetivos e progresso).

import { SnackbarProvider } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AssessmentPage, AssessmentResultPage } from './adapters/inbound/ui/AssessmentPages.tsx';
import { GoalCreatePage, GoalEditPage } from './adapters/inbound/ui/GoalFormPages.tsx';
import { GoalsPage } from './adapters/inbound/ui/GoalsPage.tsx';
import { GoalProgressPage, MeasurePage, MeasurementsPage } from './adapters/inbound/ui/ProgressPages.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { GoalsDependenciesProvider } from './di/goals-dependencies.tsx';
import './adapters/inbound/ui/goals.css';

const root = (
  <GoalsDependenciesProvider>
    <SnackbarProvider>
      <Outlet />
    </SnackbarProvider>
  </GoalsDependenciesProvider>
);

const goalsModule: FeatureModule<'goals'> = {
  id: 'goals',
  get title() {
    return t.nav.goals;
  },
  routes: [
    {
      path: 'goals',
      element: root,
      children: [
        { index: true, element: <GoalsPage /> },
        { path: 'new', element: <GoalCreatePage /> },
        { path: ':goalId', element: <GoalProgressPage /> },
        { path: ':goalId/edit', element: <GoalEditPage /> },
      ],
    },
    {
      // Medidas, seção de Saúde (RN-APP-NAV-008): Treinos · Objetivos · Medidas.
      path: 'measurements',
      element: root,
      children: [
        { index: true, element: <MeasurementsPage /> },
        { path: 'assessment', element: <AssessmentPage /> },
        { path: 'assessment/:assessmentId', element: <AssessmentResultPage /> },
        { path: ':measureId', element: <MeasurePage /> },
      ],
    },
  ],
  navItems: [{ id: 'goals', moduleId: 'goals', get label() { return t.nav.goals; }, to: routes.goals.root(), icon: 'goal', order: 80, placement: 'secondary', accent: 'saude' }],
};

export default goalsModule;
