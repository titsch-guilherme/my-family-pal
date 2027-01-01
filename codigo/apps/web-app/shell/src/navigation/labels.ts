import type { DestinationId } from '@mfp/web-navigation';
import { t } from '../texts.ts';

/** Destination name: the same on every platform and navigation form (RN-APP-NAV-001). */
export function destinationLabel(id: DestinationId): string {
  switch (id) {
    case 'home':
      return t.nav.home;
    case 'nutrition':
      return t.nav.menu;
    case 'health':
      return t.nav.workouts;
    case 'assistant':
      return t.nav.assistant;
    case 'family':
      return t.nav.family;
    case 'tasks':
      return t.tasks.title;
    case 'calendar':
      return t.calendar.title;
  }
}

export function sectionLabel(id: string): string {
  switch (id) {
    case 'menu':
      return t.nav.menuSection;
    case 'diary':
      return t.nav.diary;
    case 'recipes':
      return t.nav.recipes;
    case 'foods':
      return t.nav.foods;
    case 'workouts':
      return t.nav.workoutsSection;
    case 'goals':
      return t.nav.goals;
    case 'measurements':
      return t.nav.measurements;
    default:
      return id;
  }
}

export function sectionsLabel(id: DestinationId): string {
  return id === 'health' ? t.navigation.healthSections : t.navigation.nutritionSections;
}
