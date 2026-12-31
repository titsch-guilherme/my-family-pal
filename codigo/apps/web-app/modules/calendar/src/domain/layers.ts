// The menu and the workout plans as lines of the calendar: read only, and never kept here (RN-TAR-CALENDARIO-011).
import type { CalendarItem, FamilyContext, When } from './calendar.ts';
import type { MenuMeal, WorkoutPlan } from './calendar-gateway.ts';
import { addDays, dateOf, daysBetween, instantOf, weekStartOf } from './dates.ts';

/** The Mondays of the menus that have a day from `from` to `to`. */
export const menuWeeks = (from: string, to: string): string[] => {
  const monday = addDays(weekStartOf(addDays(from, -1)), 1);
  return Array.from({ length: Math.floor(daysBetween(monday, to) / 7) + 1 }, (_, i) => addDays(monday, i * 7));
};

const allDay = (date: string): When => ({ allDay: true, startDate: date, endDate: date });

const idOf = ({ date, meal }: MenuMeal) => `${date} ${meal}`;

/** One line for each meal, with everything there is in it. */
export const mealItems = (meals: ReadonlyArray<MenuMeal>, { members }: Pick<FamilyContext, 'members'>, listText: (names: ReadonlyArray<string>) => string): CalendarItem[] =>
  [...new Set(meals.map(idOf))].flatMap((id) => {
    const dishes = meals.filter((dish) => idOf(dish) === id);
    const [first] = dishes;
    if (!first) return [];
    const eating = members.filter(({ memberId }) => dishes.some((d) => d.memberIds.includes(memberId))).map((m) => m.memberId);
    return [
      {
        kind: 'meal' as const,
        id,
        occurrenceDate: first.date,
        title: listText(dishes.map((d) => d.name)),
        when: allDay(first.date),
        memberIds: eating.length === members.length ? [] : eating,
        location: null,
        meal: first.meal,
      },
    ];
  });

/** A weekly plan is on its weekdays from today on; in a cycle only the next workout is known, and it is for today. */
export const workoutItems = (memberId: string, plan: WorkoutPlan | null, days: ReadonlyArray<string>, today: string): CalendarItem[] => {
  const item = (workoutId: string, name: string, date: string, when: When): CalendarItem => ({ kind: 'workout', id: `${memberId} ${workoutId}`, occurrenceDate: date, title: name, when, memberIds: [memberId], location: null });
  if (!plan) return [];
  if (plan.model === 'cycle') return plan.next && days.includes(today) ? [item(plan.next.workoutId, plan.next.name, today, allDay(today))] : [];
  return days
    .filter((day) => day >= today)
    .flatMap((day) =>
      plan.days
        .filter(({ weekday }) => weekday === dateOf(day).getDay())
        .map(({ workoutId, name, time }) => item(workoutId, name, day, time ? { allDay: false, start: instantOf(day, time), end: null } : allDay(day))),
    );
};
