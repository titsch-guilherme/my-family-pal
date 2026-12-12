import { describe, expect, it } from 'vitest';
import {
  arrangeDestinations,
  DEFAULT_ORDER,
  destinationOf,
  isDefaultOrder,
  isDestinationRoot,
  moveDestination,
  normalizeOrder,
  placeDestination,
  sectionOf,
  type DestinationId,
} from '../src/index.ts';

describe('RF-APP-NAV-001 destinos e ordem padrão', () => {
  it('Início, Alimentação, Saúde, Assistente e Família, nessa ordem', () => {
    expect(DEFAULT_ORDER).toEqual(['home', 'nutrition', 'health', 'assistant', 'family']);
  });

  it('módulo novo entra no fim e, na barra, vai para "Mais"', () => {
    const available = [...DEFAULT_ORDER, 'calendar'] as unknown as DestinationId[];
    const order = normalizeOrder(null, available);
    expect(order.at(-1)).toBe('calendar');
    const { bar, more } = arrangeDestinations(order);
    expect(bar).toEqual(['home', 'nutrition', 'health', 'assistant']);
    expect(more).toEqual(['family', 'calendar']);
  });
});

describe('RF-APP-NAV-010 ordem do membro e "Mais"', () => {
  it('reordenar: Assistente em segundo', () => {
    const order = placeDestination(DEFAULT_ORDER, 'assistant', 1);
    expect(order).toEqual(['home', 'assistant', 'nutrition', 'health', 'family']);
    expect(isDefaultOrder(order)).toBe(false);
  });

  it('o Início fica fixo na primeira posição', () => {
    expect(placeDestination(DEFAULT_ORDER, 'family', 0)[0]).toBe('home');
    expect(moveDestination(DEFAULT_ORDER, 'nutrition', -1)).toEqual(DEFAULT_ORDER);
    expect(moveDestination(DEFAULT_ORDER, 'home', 1)).toEqual(DEFAULT_ORDER);
    expect(normalizeOrder(['family', 'home', 'health'])).toEqual(['home', 'family', 'health', 'nutrition', 'assistant']);
  });

  it('ordem salva com destino que não existe mais ou repetido é corrigida', () => {
    expect(normalizeOrder(['ghost', 'health', 'health'])).toEqual(['home', 'health', 'nutrition', 'assistant', 'family']);
  });

  it('cinco destinos ou menos: sem "Mais"; a gaveta lista todos', () => {
    const { bar, more, drawer } = arrangeDestinations(DEFAULT_ORDER);
    expect(bar).toHaveLength(5);
    expect(more).toEqual([]);
    expect(drawer).toEqual(DEFAULT_ORDER);
  });

  it('sete destinos: quatro na barra + "Mais"; a gaveta mostra os sete', () => {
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

describe('RF-APP-NAV-007/-009 destino dono, seções e endereços', () => {
  it('cada destino abre a rota da primeira seção', () => {
    const roots = DEFAULT_ORDER.map((id) => destinationOf(`/${id === 'nutrition' ? 'menu' : id === 'health' ? 'workouts' : id}`)?.root);
    expect(roots).toEqual(['/home', '/menu', '/workouts', '/assistant', '/family']);
  });

  it('seções de Saúde e de Alimentação', () => {
    const health = destinationOf('/goals')!;
    expect(health.id).toBe('health');
    expect(health.sections.map((s) => s.id)).toEqual(['workouts', 'goals', 'measurements']);
    expect(sectionOf(health, '/measurements')?.id).toBe('measurements');
    expect(destinationOf('/recipes/r1')!.sections.map((s) => s.id)).toEqual(['menu', 'recipes', 'foods']);
  });

  it('perfil, conta e preferências ficam em Família; entrada e convite ficam fora', () => {
    expect(destinationOf('/family/members/m1')?.id).toBe('family');
    expect(destinationOf('/account/profile')?.id).toBe('family');
    expect(destinationOf('/settings/navigation')?.id).toBe('family');
    expect(destinationOf('/invite/abc')).toBeNull();
    expect(destinationOf('/')).toBeNull();
  });

  it('tela raiz de destino ou seção', () => {
    expect(isDestinationRoot('/goals')).toBe(true);
    expect(isDestinationRoot('/family/')).toBe(true);
    expect(isDestinationRoot('/family/members/m1')).toBe(false);
    expect(isDestinationRoot('/account/profile')).toBe(false);
  });
});
