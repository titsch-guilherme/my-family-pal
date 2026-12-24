// Guide per module of a new family (RF-INI-PASSOS-004): the design system's SetupGuide, one tab per module with steps to do.
import { Button, SegmentedControl, SetupGuide, widgetRowClass } from '@mfp/ui';
import { routes, updateMemberPreferences } from '@mfp/web-navigation';
import { useState } from 'react';
import { Link } from 'react-router';
import type { GuideStep, GuideStepId, GuideTab, GuideTabId } from '../../../domain/setup-guide.ts';
import { whole } from './format.ts';
import { t } from './texts.ts';

const TAB: Record<GuideTabId, { readonly label: () => string; readonly title: () => string }> = {
  family: { label: () => t.home.guideTabFamily, title: () => t.home.guideTitleFamily },
  nutrition: { label: () => t.home.guideTabNutrition, title: () => t.home.guideTitleNutrition },
  health: { label: () => t.home.guideTabHealth, title: () => t.home.guideTitleHealth },
};

interface StepView {
  readonly title: () => string;
  readonly meta: (s: GuideStep) => string;
  readonly action: () => string;
  readonly to: () => string;
}
const either = (todo: () => string, done: () => string) => (s: GuideStep) => (s.done ? done() : todo());
const STEP: Record<GuideStepId, StepView> = {
  'add-members': { title: () => t.home.stepAddMembers, meta: (s) => t.home.guideMembers(whole(s.count)), action: () => t.home.guideActionAdd, to: () => routes.family.root() },
  'talk-to-assistant': { title: () => t.home.stepTalkToAssistant, meta: (s) => (s.done ? '' : t.home.guideNoConversation), action: () => t.home.guideActionTalk, to: () => routes.assistant.root() },
  'adult-targets': { title: () => t.home.guideStepTargets, meta: (s) => t.home.guideAdults(whole(s.count), whole(s.total)), action: () => t.home.guideActionCalculate, to: () => routes.diary.targets() },
  'recipes-per-meal': { title: () => t.home.guideStepRecipes, meta: (s) => t.home.guideRecipes(whole(s.count), whole(s.total)), action: () => t.home.guideActionAdd, to: () => routes.recipes.root() },
  'first-menu': { title: () => t.home.guideStepFirstMenu, meta: either(() => t.home.guideNoMenu, () => t.home.guideMenuReady), action: () => t.home.guideActionGenerate, to: () => routes.menu.root() },
  'first-meal': { title: () => t.home.guideStepFirstMeal, meta: either(() => t.home.guideNoMeal, () => t.home.guideMealLogged), action: () => t.home.guideActionLog, to: () => routes.diary.root() },
  'first-workout': { title: () => t.home.stepFirstWorkout, meta: either(() => t.home.guideNoWorkout, () => t.home.guideWorkoutReady), action: () => t.home.guideActionCreate, to: () => routes.workouts.create() },
  'workout-plan': { title: () => t.home.guideStepPlan, meta: either(() => t.home.guideNoPlan, () => t.home.guidePlanReady), action: () => t.home.guideActionBuild, to: () => routes.workouts.root() },
  'first-goal': { title: () => t.home.guideStepGoal, meta: either(() => t.home.guideNoGoal, () => t.home.guideGoalReady), action: () => t.home.guideActionCreate, to: () => routes.goals.create() },
  'first-progress': { title: () => t.home.guideStepProgress, meta: either(() => t.home.guideNoProgress, () => t.home.guideProgressReady), action: () => t.home.guideActionLog, to: () => routes.measurements.root() },
};

export function GuideCard({ tabs }: { readonly tabs: readonly GuideTab[] }) {
  const [asked, setAsked] = useState<GuideTabId | null>(null);
  // The first tab with steps to do, until the person picks another; a tab that got done gives way to the first again.
  const current = tabs.find((x) => x.id === asked) ?? tabs[0]!;
  return (
    <SetupGuide
      id="home-guide"
      className={`${widgetRowClass} ini-guide`}
      overline={t.home.stepsTitle}
      title={TAB[current.id].title()}
      dismiss={
        <Button variant="text" size="sm" onClick={() => updateMemberPreferences({ firstStepsDismissed: true })}>
          {t.home.dismiss}
        </Button>
      }
      tabs={<SegmentedControl className="ini-guide__tabs" label={t.home.stepsTitle} value={current.id} onChange={setAsked} items={tabs.map((x) => ({ id: x.id, label: TAB[x.id].label() }))} />}
      progressLabel={t.home.stepsTitle}
      progressText={(done, total) => t.home.guideProgress(whole(done), whole(total))}
      doneText={t.menu.guide.doneStep}
      displayTitle
      steps={current.steps.map((s) => {
        const view = STEP[s.id];
        return {
          key: s.id,
          title: view.title(),
          meta: view.meta(s),
          done: s.done,
          action: (
            <Link className="mfp-button mfp-button--secondary mfp-button--sm mfp-setup-guide__action" to={view.to()} aria-label={`${view.action()}: ${view.title()}`}>
              {view.action()}
            </Link>
          ),
        };
      })}
    />
  );
}
