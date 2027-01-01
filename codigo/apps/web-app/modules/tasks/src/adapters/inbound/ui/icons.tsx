// Glyphs of the tasks (approved prototypes tarefas-e-calendario/QuadroTarefas and FormularioTarefa).

import { t } from './texts.ts';

export const Glyph = ({ d }: { readonly d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const ICON = {
  back: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  up: 'M6 15l6-6 6 6',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  history: 'M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 9v4M9 2h6',
  pause: 'M9 6v12M15 6v12',
  play: 'M8 5l11 7-11 7z',
  stop: 'M7 7h10v10H7z',
  offline: 'M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  tasks: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  check: 'M5 12.5l4.5 4.5L19 7',
  skip: 'M5 6l8 6-8 6zM18 6v12',
  undo: 'M9 7H15a5 5 0 0 1 0 10H8M9 7 6 4M9 7 6 10',
  hand: 'M8 13V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4.5-1.5-6-4l-1.5-3a1.5 1.5 0 0 1 2.5-1.5L8 13',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4',
  filter: 'M4 6h16M7 12h10M10 18h4',
  swap: 'M4 8h13l-3-3M20 16H7l3 3',
  repeat: 'M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 8v5M12 16h.01',
  box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
} as const;

const GIFT = 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2 0-4.5-.5-4.5-2.5S11 2.5 12 7c1-4.5 4.5-4.5 4.5-2.5S14 7 12 7';

/** Icon ids of a task (`icon` of the contract). Decorative: the screen reader reads only the title (RN-TAR-ROTINA-008). */
const TASK_ICON: Readonly<Record<string, string>> = {
  bed: 'M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
  book: 'M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6M12 6v13.5',
  car: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2.5M17 16v2.5M7.5 14h.01M16.5 14h.01',
  cleaning: 'M14 3l-3 8M7 11h8l2 9H5zM9 15v5M13 15v5',
  coffee: 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3',
  cone: 'M8 11l4 10 4-10M7 11a5 5 0 1 1 10 0z',
  film: 'M4 6h16v12H4zM8 6v12M16 6v12M4 12h16',
  food: 'M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5',
  gift: GIFT,
  gym: 'M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11',
  health: 'M3 12h4l2-6 4 12 2-6h6',
  moon: 'M19 14.5A8 8 0 1 1 10 4.5a6.5 6.5 0 0 0 9 10',
  note: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
  package: 'M4 8l8-4 8 4v8l-8 4-8-4zM8 6l8 4v4',
  pet: 'M12 13c-2.5 0-5 2.5-5 4.5S9 20 12 20s5-.5 5-2.5-2.5-4.5-5-4.5M6 11.5h.01M9.5 7h.01M14.5 7h.01M18 11.5h.01',
  plant: 'M8 15h8l-1 6H9zM12 15V9M12 9c0-3-2-5-6-5 0 4 2 5 6 5M12 11c0-3 2-4.5 6-4.5 0 3-2 4.5-6 4.5',
  repair: 'M14.5 6.5a4 4 0 0 1 5-1l-2.5 2.5 1 2 2 .5a4 4 0 0 1-6 2.5L7.5 20A2 2 0 0 1 4.5 17l7-6.5a4 4 0 0 1 3-4',
  shopping: 'M6 9h12v11H6zM9 9V7a3 3 0 0 1 6 0v2M9 14h6',
  speech: 'M4 5h16v11H11l-4 4v-4H4z',
  tooth: 'M12 6c-2-2-7-2-7 3 0 4 1.5 5 2 10 .2 2 2.5 2 3-1 .3-2 .8-3 2-3s1.7 1 2 3c.5 3 2.8 3 3 1 .5-5 2-6 2-10 0-5-5-5-7-3',
  toys: 'M5 13h6v6H5zM13 13h6v6h-6zM9 5h6v6H9z',
  trash: 'M5 8h14l-1.5 12h-11zM3.5 5h17v3h-17zM10 12v4M14 12v4',
};

/** The default icon stands for a task without one, or with an id this version does not know. */
export const taskIcon = (id: string | null, type: 'routine' | 'chore' = 'chore'): string => TASK_ICON[id ?? ''] ?? (type === 'routine' ? ICON.repeat : ICON.tasks);

/** A reward without an icon, or with an id this version does not know, is a present. */
export const rewardIcon = (id: string | null): string => TASK_ICON[id ?? ''] ?? GIFT;

/** The icons the form offers, in the order of the prototype; `null` is the default one. */
export const ICON_CHOICES: ReadonlyArray<readonly [string | null, () => string]> = [
  [null, () => t.taskForm.iconDefault],
  ['coffee', () => t.taskForm.iconCoffee],
  ['tooth', () => t.taskForm.iconTooth],
  ['bed', () => t.taskForm.iconBed],
  ['book', () => t.taskForm.iconBook],
  ['gym', () => t.taskForm.iconGym],
  ['pet', () => t.taskForm.iconPet],
  ['plant', () => t.taskForm.iconPlant],
  ['trash', () => t.taskForm.iconTrash],
  ['cleaning', () => t.taskForm.iconCleaning],
  ['car', () => t.taskForm.iconCar],
  ['repair', () => t.taskForm.iconRepair],
  ['shopping', () => t.taskForm.iconShopping],
  ['package', () => t.taskForm.iconPackage],
  ['toys', () => t.taskForm.iconToys],
  ['speech', () => t.taskForm.iconSpeech],
  ['moon', () => t.taskForm.iconMoon],
  ['food', () => t.taskForm.iconFood],
  ['gift', () => t.taskForm.iconGift],
  ['health', () => t.taskForm.iconHealth],
];
