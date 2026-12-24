// Release twin of `demo-tour.local.ts` (ADR-0067): the production build has no example news.
import type { DemoTour } from './demo-tour.local.ts';

export const useDemoTour = (): DemoTour | undefined => undefined;
