import type { ToolContext } from '../../../ports/tools.ts';
import { TO_CONFIRM, card, type Args, type Card } from './confirmation-card.ts';
import { MAX_VALUE, dateLabel, dayLabel, fitted, foodAmountLabel, joined, mealLabel, portionLabel, textOf, type FoodBase, type Meal } from './labels.ts';
import { dishConflicts } from './menu-conflicts.ts';
import { NOT_IN_MEAL, itemAmount, itemsOf, plateChange, type AskedItem, type PlanItem } from './menu-items.ts';
import { MAX_TITLE } from './portions.ts';
import { invalid, isRefusal, type Read, type Refusal } from './reads.ts';
import type { Conflict } from './restriction-conflicts.ts';
import type { DescribeDirect, DirectCommand } from './results.ts';

interface Slot {
  readonly date: string;
  readonly meal: Meal;
}

export interface FlexibleIngredient {
  readonly foodId: string;
  readonly name: string;
  readonly unit: FoodBase;
  readonly members: ReadonlyArray<{ readonly memberId: string; readonly amount: number }>;
}

/** With `items`, the recipe is the whole plate: its name is of all of them, and its id of the first one. */
export interface MenuMeal extends Slot {
  readonly recipeId: string;
  readonly recipeName?: string;
  readonly itemKind?: 'recipe' | 'food';
  readonly serving?: PlanItem['serving'];
  /** What each member eats of the ingredients that the menu may change (RN-ALI-CARDAPIO-018). */
  readonly flexibleIngredients?: readonly FlexibleIngredient[];
  readonly items?: readonly PlanItem[];
}

interface MealChanges {
  readonly recipeId?: string;
  readonly items?: readonly AskedItem[];
  readonly servings?: ReadonlyArray<{ readonly memberId: string; readonly servings: number }>;
  readonly itemAmounts?: ReadonlyArray<{ readonly memberId: string; readonly itemId: string; readonly quantity: number }>;
  readonly ingredientAmounts?: ReadonlyArray<{ readonly memberId: string; readonly itemId?: string; readonly foodId: string; readonly amount: number }>;
}

interface WeeklyMenu {
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'approved';
  readonly meals: readonly MenuMeal[];
}

type DateLabel = typeof dateLabel;

/** What a change is, as a card and as a command: the same for one made right away and for one that waits for the touch. */
interface Change {
  readonly title: DirectCommand['title'];
  readonly name: string;
  /** One line for each meal that changes. */
  readonly lines: (label: DateLabel) => readonly string[];
  readonly isApproved: boolean;
  /** Monday of the menu it is in. */
  readonly weekStart: string;
  /** Why the dish may not suit who eats it: with any of them, it only changes after a touch, also in a draft. */
  readonly conflicts?: readonly Conflict[];
  readonly mentions?: Card['mentions'];
}

export const daysAfter = (date: string, days: number): string => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export const mondayOf = (date: string): string => daysAfter(date, -((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7));

export const menuOf = async (read: Read, weekStart: string): Promise<WeeklyMenu | null> => (await read<{ menu: WeeklyMenu | null }>('nutrition', 'GetWeeklyMenu', { weekStart })).menu;

const NO_MENU = invalid('There is no such menu in the week of that day.');

const menuWith = async (read: Read, menuId: unknown, date: unknown): Promise<WeeklyMenu | Refusal> => {
  const menu = await menuOf(read, mondayOf(String(date)));
  return menu && menu.menuId === menuId ? menu : NO_MENU;
};

const mealIn = ({ meals }: WeeklyMenu, { date, meal }: Slot): MenuMeal | undefined => meals.find((each) => each.date === date && each.meal === meal);

const slotLabel = ({ date, meal }: Slot, context: ToolContext, label: DateLabel): string => joined(mealLabel(meal, context.locale), label(date, context));

/** "7 a 13 de dezembro". */
export const rangeOf = (weekStart: string, { locale }: ToolContext): string => {
  const end = daysAfter(weekStart, 6);
  const monthOf = (date: string): string => new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  const dayOf = (date: string): string => String(Number(date.slice(8)));
  return monthOf(weekStart) === monthOf(end)
    ? textOf('menu.rangeSameMonth', locale, { start: dayOf(weekStart), end: dayOf(end), month: monthOf(end) })
    : textOf('menu.rangeTwoMonths', locale, { start: dayOf(weekStart), startMonth: monthOf(weekStart), end: dayOf(end), endMonth: monthOf(end) });
};

/** The changes of a meal, in as many lines as they need: each line of a card has a limit. */
const linesOf = (slot: string, pieces: readonly string[]): string[] =>
  pieces.reduce<string[]>((lines, piece) => {
    const last = lines.at(-1);
    const longer = last === undefined ? undefined : joined(last, piece);
    return longer !== undefined && longer.length <= MAX_VALUE ? [...lines.slice(0, -1), longer] : [...lines, fitted(`${slot}: ${piece}`)];
  }, []);

const updateOf = async (read: Read, args: Args, context: ToolContext): Promise<Change | Refusal> => {
  const slot = args as unknown as Slot;
  const { recipeId, items = [], servings = [], itemAmounts = [], ingredientAmounts = [] } = args as MealChanges;
  // An empty list is nothing too: the service would take the meal out of the menu.
  if (!recipeId && ![items, servings, itemAmounts, ingredientAmounts].some((list) => list.length)) return invalid('Nothing to change was given.');
  if (recipeId && items.length) return invalid('Give the whole meal in items, or one recipe in recipeId: not both.');
  const menu = await menuWith(read, args.menuId, slot.date);
  if (isRefusal(menu)) return menu;
  const before = mealIn(menu, slot);
  if (!before && !recipeId && !items.length) return invalid('There is nothing in this meal: a recipe is needed.');
  const present = itemsOf(before);
  // A recipe in the place of a plate takes all of it out, also when it is one of its items.
  const isSame = !recipeId || (recipeId === before?.recipeId && !before.items);
  // A food can only be moved around in the menu it is already in; everything else is a recipe of the family.
  const known = isSame ? undefined : menu.meals.flatMap(itemsOf).find((each) => each.itemId === recipeId);
  const dish = isSame ? undefined : await dishConflicts(read, { id: recipeId, isFood: known?.itemKind === 'food' }, slot.meal, context);
  const plate = items.length ? await plateChange(read, present, items, slot.meal, context) : undefined;
  if (plate && isRefusal(plate)) return plate;
  const members = [servings, itemAmounts, ingredientAmounts].some((list) => list.length) ? (await read<{ items: ReadonlyArray<{ memberId: string; displayName: string }> }>('family', 'ListFamilyMembers')).items : [];
  const nameOf = (id: string): string | undefined => members.find(({ memberId }) => memberId === id)?.displayName;
  if ([...servings, ...itemAmounts, ...ingredientAmounts].some(({ memberId }) => !nameOf(memberId))) return invalid('One of these people is not in the family.');
  const portions = servings.map((each) => `${nameOf(each.memberId)} ${portionLabel(each.servings, 'serving', context)}`);
  const change = (name: string, memberId: string, from: string | undefined, to: string): string => `${name} (${nameOf(memberId)}) ${from && from !== to ? `${from} → ` : ''}${to}`;
  const isChanged = !isSame || plate;
  for (const { memberId, itemId, quantity } of itemAmounts) {
    // The amounts of what is not there yet only exist after the menu has it.
    const item = isChanged ? undefined : present.find((each) => each.itemId === itemId);
    if (!item) return isChanged ? invalid('Change the items first: how much each person eats of them is only known after.') : NOT_IN_MEAL;
    const old = item.members?.find((each) => each.memberId === memberId)?.quantity;
    portions.push(change(item.name, memberId, old === undefined ? undefined : itemAmount(item, old, context), itemAmount(item, quantity, context)));
  }
  for (const { memberId, itemId, foodId, amount } of ingredientAmounts) {
    const owners = isChanged ? [] : present.filter((each) => (!itemId || each.itemId === itemId) && each.flexibleIngredients?.some((flexible) => flexible.foodId === foodId));
    if (owners.length > 1) return invalid('More than one item of this meal has this ingredient: say in itemId which one it is.');
    const ingredient = owners[0]?.flexibleIngredients?.find((each) => each.foodId === foodId);
    if (!ingredient) return invalid('Only the flexible ingredients that get_weekly_menu shows in this meal can have another amount, and not while the recipe is swapped.');
    const old = ingredient.members.find((each) => each.memberId === memberId)?.amount;
    portions.push(change(ingredient.name, memberId, old === undefined ? undefined : foodAmountLabel(old, ingredient.unit, context), foodAmountLabel(amount, ingredient.unit, context)));
  }
  const name = known?.name ?? dish?.name ?? before?.recipeName ?? fitted(plate?.entered.join(', ') ?? '', MAX_TITLE);
  const swap = before?.recipeName && !isSame ? `${before.recipeName} → ${name}` : name;
  const pieces = plate ? [...plate.pieces, ...portions] : [swap, ...portions];
  if (!pieces.length) return invalid('The meal already has these items, in these amounts.');
  const { conflicts, mentions } = dish ?? plate ?? {};
  return { title: 'menu.adjustMeal', name, isApproved: menu.status === 'approved', weekStart: menu.weekStart, conflicts: conflicts ?? [], ...(mentions ? { mentions } : {}), lines: (label) => linesOf(slotLabel(slot, context, label), pieces) };
};

const copyOf = async (read: Read, args: Args, context: ToolContext): Promise<Change | Refusal> => {
  const from = args.from as Slot;
  const menu = await menuWith(read, args.menuId, from.date);
  if (isRefusal(menu)) return menu;
  const name = mealIn(menu, from)?.recipeName;
  if (!name) return invalid('There is nothing in that meal of the menu.');
  return {
    title: 'menu.repeatOtherDays',
    name,
    isApproved: menu.status === 'approved',
    weekStart: menu.weekStart,
    lines: (label) =>
      (args.to as readonly Slot[]).map((slot) => {
        const replaced = mealIn(menu, slot)?.recipeName;
        return `${slotLabel(slot, context, label)}: ${replaced && replaced !== name ? `${replaced} → ` : ''}${name}`;
      }),
  };
};

type ChangeOf = typeof updateOf;

/** In a draft it is made right away; a menu the family already follows, or a dish that someone may not eat, waits for a touch. */
const direct =
  (changeOf: ChangeOf): DescribeDirect =>
  async (args, context, read) => {
    const change = await changeOf(read, args, context);
    if (isRefusal(change)) return change;
    if (change.isApproved || change.conflicts?.length) return TO_CONFIRM;
    const lines = change.lines(dateLabel).join('; ');
    return {
      title: change.title,
      value: lines,
      record: `${textOf(change.title, context.locale)}: ${change.lines(dayLabel).join('; ')}`,
      result: { title: change.name, meta: lines, link: { destination: 'nutrition.menu', entityId: change.weekStart } },
    };
  };

const confirmed = (changeOf: ChangeOf) =>
  card(async (read, args, context): Promise<Card | Refusal> => {
    const change = await changeOf(read, args, context);
    if (isRefusal(change)) return change;
    const { conflicts = [], mentions } = change;
    const status = textOf(change.isApproved ? 'menu.statusApproved' : 'menu.statusDraft', context.locale);
    return {
      level: 'simple',
      title: change.title,
      details: [['data', joined(textOf('menu.title', context.locale), status)], ...change.lines(dateLabel).map((line) => ['change', line] as const), ...conflicts.map(({ text }) => ['effect', text] as const)],
      note: [...change.lines(dateLabel), ...conflicts.map(({ short }) => short)].join('; '),
      recorded: { note: change.lines(dayLabel).join('; ') },
      ...(mentions ? { mentions } : {}),
    };
  });

export const updateMenuMeal = direct(updateOf);
export const confirmUpdateMenuMeal = confirmed(updateOf);
export const duplicateMeal = direct(copyOf);
export const confirmDuplicateMeal = confirmed(copyOf);

const weeksOf = async (read: Read, args: Args, context: ToolContext) => {
  // Any day says which week it is, and the card tells the person the weeks (DIV-2779).
  const [source, target] = [mondayOf(String(args.sourceWeekStart)), mondayOf(String(args.targetWeekStart))];
  // The service refuses both: without this, a card asks to replace a menu and its touch can only fail.
  if (source === target) return invalid('Both days are in the same week: a menu is only repeated in another week.');
  if (target < mondayOf(context.today)) return invalid('That week is over: a menu is only repeated in this week or a later one.');
  const [copied, replaced] = await Promise.all([menuOf(read, source), menuOf(read, target)]);
  return copied ? { line: `${rangeOf(source, context)} → ${rangeOf(target, context)}`, target: rangeOf(target, context), asked: { sourceWeekStart: source, targetWeekStart: target }, replaced } : invalid('There is no menu in the week to repeat.');
};

export const duplicateWeeklyMenu: DescribeDirect = async (args, context, read) => {
  const weeks = await weeksOf(read, args, context);
  if (isRefusal(weeks)) return weeks;
  if (weeks.replaced) return TO_CONFIRM;
  return {
    title: 'menu.repeatWeek',
    value: weeks.line,
    result: { title: textOf('menu.title', context.locale), meta: joined(weeks.target, textOf('menu.statusDraft', context.locale)), link: { destination: 'nutrition.menu', entityId: weeks.asked.targetWeekStart } },
    added: weeks.asked,
  };
};

/** Without a menu in that week nothing is lost: this card is only for a list of changes. */
export const confirmDuplicateWeeklyMenu = card(async (read, args, context) => {
  const weeks = await weeksOf(read, args, context);
  if (isRefusal(weeks)) return weeks;
  const change = ['change', weeks.line] as const;
  if (!weeks.replaced) return { level: 'simple', title: 'menu.repeatWeek', details: [change], note: weeks.line, accepted: weeks.asked };
  return {
    level: 'simple',
    title: 'menu.replaceWeekTitle',
    params: { range: weeks.target },
    details: [change, ['effect', { text: 'menu.replaceWeekBody' }]],
    confirm: 'menu.replace',
    note: weeks.line,
    accepted: { ...weeks.asked, replaceExisting: true },
  };
});

export const approveWeeklyMenu = card(async (read, { menuId, weekStart }, context) => {
  const menu = await menuWith(read, menuId, weekStart);
  if (isRefusal(menu)) return menu;
  if (menu.status === 'approved') return invalid('This menu is already approved.');
  return { title: 'menu.approveTitle', params: { range: rangeOf(menu.weekStart, context) }, details: [['effect', { text: 'menu.approveBody' }]], confirm: 'menu.approve' };
});

export const clearMenuDay = card(async (read, { menuId, date }, context) => {
  const menu = await menuWith(read, menuId, date);
  if (isRefusal(menu)) return menu;
  const count = menu.meals.filter((each) => each.date === date).length;
  if (count === 0) return invalid('This day already has no meals in the menu.');
  return {
    title: 'menu.clearDayTitle',
    params: { day: dayLabel(String(date), context) },
    details: [['effect', count === 1 ? { text: 'menu.clearDayBodyOne' } : { text: 'menu.clearDayBody', params: { count: String(count) } }]],
    confirm: 'menu.clearDay',
  };
});

export const discardWeeklyMenu = card(async (read, { menuId, weekStart }, context) => {
  const menu = await menuWith(read, menuId, weekStart);
  if (isRefusal(menu)) return menu;
  return { title: 'menu.discardTitle', params: { range: rangeOf(menu.weekStart, context) }, details: [['effect', { text: 'menu.discardBody' }]], confirm: 'menu.discard', irreversible: true };
});
