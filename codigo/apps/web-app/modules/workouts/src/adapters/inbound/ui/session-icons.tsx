// Icons of the guided session screens (stroke paths of the approved prototypes ExecucaoTreino and ResumoTreino).

import type { Equipment, LogType } from '../../../domain/workouts.ts';

export const ICON = {
  back: 'M15 6l-6 6 6 6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  note: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
  swap: 'M4 8h13l-3-3M20 16H7l3 3',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3',
  plus: 'M12 5v14M5 12h14',
  skip: 'M5 5l9 7-9 7zM19 5v14',
  next: 'M9 6l6 6-6 6',
  pause: 'M9 5v14M15 5v14',
  play: 'M8 5l11 7-11 7z',
  link: 'M8 7h8a4 4 0 0 1 0 8M16 17H8a4 4 0 0 1 0-8',
  sound: 'M5 9v6h4l5 4V5L9 9zM17 9a4 4 0 0 1 0 6',
  raise: 'M12 19V5M6 11l6-6 6 6',
  lower: 'M12 5v14M6 13l6 6 6-6',
  keep: 'M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4',
  person: 'M12 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 8.5v6.5M7.5 11h9M9 21l3-6 3 6',
  dumbbell: 'M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11',
  machine: 'M5 21V4M19 21V4M5 8h14M9 8v7h6V8M9 15v6',
  cable: 'M5 4h14M12 4v7M12 11l-4 8M12 11l4 8',
  barbell: 'M5 7v10M8 8v8M16 8v8M19 7v10M2.5 12h19',
  offline: 'M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
} as const;

export function Icon({ d, className }: { readonly d: string; readonly className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Drawing of the exercise in the header: a person for body weight, a barbell, a cable, or dumbbells. */
export const artOf = (equipment: Equipment, logType: LogType): string =>
  logType === 'reps' || equipment === 'bodyweight' ? ICON.person : equipment === 'barbell' ? ICON.barbell : equipment === 'cable' ? ICON.cable : ICON.dumbbell;

/** Drawing of an exercise in the lists of the sheets: by equipment, the same as the library, Android and iOS. */
export const listArtOf = (equipment: Equipment): string =>
  equipment === 'barbell' ? ICON.barbell : equipment === 'machine' || equipment === 'cable' ? ICON.machine : equipment.startsWith('dumbbell') || equipment === 'kettlebell' ? ICON.dumbbell : ICON.person;
