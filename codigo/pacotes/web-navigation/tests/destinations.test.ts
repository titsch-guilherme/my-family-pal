import { describe, expect, it } from 'vitest';
import {
  arrangeDestinations,
  DEFAULT_ORDER,
  DESTINATIONS,
  currentDestination,
  destinationOf,
  isDefaultOrder,
  isDestinationRoot,
  moveDestination,
  normalizeOrder,
  placeDestination,
  sectionOf,
  type DestinationId,
} from '../src/index.ts';

/** Where tasks and calendar (module 08) are not launched yet. */
const FIVE = DEFAULT_ORDER.slice(0, 5);

describe('RF-APP-NAV-001 destinations and default order', () => {
  it('Home, Food, Health, Assistant, Family, Tasks and Calendar, in that order', () => {
    expect(DEFAULT_ORDER).toEqual(['home', 'nutrition', 'health', 'assistant', 'family', 'tasks', 'calendar']);
  });

  it('a new module goes at the end and, in the bar, into "More"', () => {
    const available = [...FIVE, 'tasks'] as DestinationId[];
    const order = normalizeOrder(null, available);
    expect(order.at(-1)).toBe('tasks');
    const { bar, more } = arrangeDestinations(order);
    expect(bar).toEqual(['home', 'nutrition', 'health', 'assistant']);
    expect(more).toEqual(['family', 'tasks']);
  });
});

describe('RF-APP-NAV-010 member order and "More"', () => {
  it('reordenar: Assistente em segundo', () => {
    const order = placeDestination(FIVE, 'assistant', 1);
    expect(order).toEqual(['home', 'assistant', 'nutrition', 'health', 'family']);
    expect(isDefaultOrder(order, FIVE)).toBe(false);
  });

  it('Home stays fixed in the first position', () => {
    expect(placeDestination(FIVE, 'family', 0)[0]).toBe('home');
    expect(moveDestination(FIVE, 'nutrition', -1)).toEqual(FIVE);
    expect(moveDestination(FIVE, 'home', 1)).toEqual(FIVE);
    expect(normalizeOrder(['family', 'home', 'health'], FIVE)).toEqual(['home', 'family', 'health', 'nutrition', 'assistant']);
  });

  it('a saved order with a destination that no longer exists or is repeated gets corrected', () => {
    expect(normalizeOrder(['ghost', 'health', 'health'], FIVE)).toEqual(['home', 'health', 'nutrition', 'assistant', 'family']);
  });

  it('cinco destinos ou menos: sem "Mais"; a gaveta lista todos', () => {
    const { bar, more, drawer } = arrangeDestinations(FIVE);
    expect(bar).toHaveLength(5);
    expect(more).toEqual([]);
    expect(drawer).toEqual(FIVE);
  });

  it('seven destinations: four in the bar + "More"; the drawer shows all seven', () => {
    const seven = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    const { bar, more, drawer } = arrangeDestinations(seven);
    expect(bar).toEqual(['a', 'b', 'c', 'd']);
    expect(more).toEqual(['e', 'f', 'g']);
    expect(drawer).toHaveLength(7);
  });

  it('restaurar padrão', () => {
    expect(isDefaultOrder(normalizeOrder([]))).toBe(true);
  });
});

describe('RF-APP-NAV-007/-009 owning destination, sections and addresses', () => {
  it('each destination opens the route of the first section', () => {
    const roots = FIVE.map((id) => destinationOf(`/${id === 'nutrition' ? 'menu' : id === 'health' ? 'workouts' : id}`)?.root);
    expect(roots).toEqual(['/home', '/diary', '/workouts', '/assistant', '/family']);
  });

  it('seções de Saúde e de Alimentação', () => {
    const health = destinationOf('/goals')!;
    expect(health.id).toBe('health');
    expect(health.sections.map((s) => s.id)).toEqual(['workouts', 'goals', 'measurements']);
    expect(sectionOf(health, '/measurements')?.id).toBe('measurements');
    expect(destinationOf('/recipes/r1')!.sections.map((s) => s.id)).toEqual(['diary', 'menu', 'recipes', 'foods']);
  });

  it('profile, account and preferences live in Family; entry and invite stay outside', () => {
    expect(destinationOf('/family/members/m1')?.id).toBe('family');
    expect(destinationOf('/account/profile')?.id).toBe('family');
    expect(destinationOf('/settings/navigation')?.id).toBe('family');
    expect(destinationOf('/invite/abc')).toBeNull();
    expect(destinationOf('/')).toBeNull();
  });

  it('a screen opened from another destination belongs to it, and only a destination counts', () => {
    expect(currentDestination('/calendar/reminders', '')?.id).toBe('calendar');
    expect(currentDestination('/calendar/reminders', '?from=tasks')?.id).toBe('tasks');
    expect(currentDestination('/foods/barcode', '?from=diary')?.id).toBe('nutrition');
    // A destination the person does not have is not marked.
    const withoutTasks = DESTINATIONS.filter((d) => d.id !== 'tasks');
    expect(currentDestination('/calendar/reminders', '?from=tasks', withoutTasks)?.id).toBe('calendar');
  });

  it('root screen of a destination or section', () => {
    expect(isDestinationRoot('/goals')).toBe(true);
    expect(isDestinationRoot('/family/')).toBe(true);
    expect(isDestinationRoot('/family/members/m1')).toBe(false);
    expect(isDestinationRoot('/account/profile')).toBe(false);
  });
});
