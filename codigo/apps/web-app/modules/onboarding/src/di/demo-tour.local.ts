// Local-only states of the prototype (ADR-0067), opened by `?onboarding=<state>` for the captures and for whoever works on
// the screen. The news are the prototype's examples: none is published. The production build swaps this file for
// `demo-tour.release.ts`. No record is read or written in a demo.

import { useFlag } from '@mfp/web-config/react';
import { allPages, TOUR } from '@mfp/web-onboarding';
import { moduleName, newsKicker, pageView, type PageText, type PageView } from '../adapters/inbound/ui/page-view.ts';

export interface DemoTour {
  readonly pages: readonly PageView[];
  readonly start?: number;
  readonly still?: boolean;
}

const SHOPPING: PageText = { title: 'A lista de compras se escreve sozinha', body: 'O cardápio da semana vira uma lista com tudo o que falta comprar.' };
const TIMED: PageText = { title: 'Exercícios por tempo', body: 'Pranchas e alongamentos agora têm cronômetro no treino.' };
const GRAMS: PageText = { title: 'Meta em gramas', body: 'Defina proteína, carboidrato e gordura em gramas, sem fazer conta.' };

const everyDestination = TOUR.pages.flatMap((page) => (page.destination ? [page.destination] : []));
const tour = (): readonly PageView[] => allPages(TOUR, everyDestination).map(pageView);
const asNew = (page: PageView): PageView => ({ ...page, isNew: true, firstTime: false });
const news = (id: 'nutrition' | 'health', ...entries: readonly PageText[]): PageView => ({ key: id, scene: id, kicker: newsKicker(moduleName(id), entries.length), entries, firstTime: false });

const STATES: Readonly<Record<string, () => DemoTour>> = {
  boasVindas: () => ({ pages: tour() }),
  familia: () => ({ pages: tour(), start: 1 }),
  alimentacao: () => ({ pages: tour(), start: 2 }),
  saude: () => ({ pages: tour(), start: 3 }),
  tarefas: () => ({ pages: tour(), start: 4 }),
  assistente: () => ({ pages: tour(), start: 5 }),
  continuar: () => ({ pages: tour().slice(3).map(asNew) }),
  novidade: () => ({ pages: [news('nutrition', SHOPPING)] }),
  novidades: () => ({ pages: [news('nutrition', SHOPPING), news('health', TIMED)] }),
  acumuladas: () => ({ pages: [news('nutrition', SHOPPING, GRAMS)] }),
  moduloNovo: () => ({ pages: tour().slice(4, 5).map(asNew) }),
  movimentoReduzido: () => ({ pages: tour(), start: 2, still: true }),
};

export function useDemoTour(): DemoTour | undefined {
  const fakes = useFlag('dev.fakeAdapters', false);
  const state = new URLSearchParams(globalThis.location?.search ?? '').get('onboarding');
  return fakes && state ? STATES[state]?.() : undefined;
}
