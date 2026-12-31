import Foundation

// The menu made step by step (RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021, -022), as the web's `plan.ts`: what was chosen for
// each day, kept on this device until "Criar cardápio". Only ids and dates: the amounts are the service's, calculated
// again each time.

public struct PlanDraft: Equatable, Sendable {
    public var weekStart: MenuDay
    /// Meals to plan, in the order of the day (RN-ALI-CARDAPIO-003).
    public var meals: [Meal]
    public var choices: [MealChoice]
    /// Dishes chosen with their restriction warning on screen: the conflict does not open the meal again.
    public var accepted: [String]
    /// The day it was last changed.
    public var savedOn: MenuDay

    public init(weekStart: MenuDay, meals: [Meal], choices: [MealChoice] = [], accepted: [String] = [], savedOn: MenuDay) {
        self.weekStart = weekStart; self.meals = meals; self.choices = choices; self.accepted = accepted; self.savedOn = savedOn
    }

    public static let firstMeals: [Meal] = [.breakfast, .lunch, .afternoonSnack, .dinner]
    private static let keptDays = 7

    /// What was decided for a meal: nil while it is open.
    public func choice(_ date: MenuDay, _ meal: Meal) -> MealChoice? { choices.first { $0.date == date && $0.meal == meal } }
    /// The dish of a meal; nil while it is open and in "Não planejar".
    public func dish(_ date: MenuDay, _ meal: Meal) -> String? { choice(date, meal)?.recipeId }

    public func openMeals(_ date: MenuDay) -> [Meal] { meals.sorted().filter { choice(date, $0) == nil } }
    public func isReady(_ date: MenuDay) -> Bool { openMeals(date).isEmpty }
    public func missing(_ days: [MenuDay]) -> Int { days.reduce(0) { $0 + openMeals($1).count } }
    /// The first day still to choose; nil with every day ready.
    public func nextDay(_ days: [MenuDay]) -> MenuDay? { days.first { !isReady($0) } }

    public func choosing(_ new: [MealChoice]) -> PlanDraft {
        var next = reopening(new.map(\.slot))
        next.choices += new
        return next
    }

    public func reopening(_ slots: [Slot]) -> PlanDraft {
        var next = self
        next.choices.removeAll { slots.contains($0.slot) }
        return next
    }

    /// Marks a dish as chosen in spite of its warning.
    public func accepting(_ dish: Dish?) -> PlanDraft {
        guard let dish, !dish.warnings.isEmpty, !accepted.contains(dish.recipeId) else { return self }
        var next = self
        next.accepted.append(dish.recipeId)
        return next
    }

    /// On coming back to a plan: a dish that left the catalog, or that now conflicts with a restriction, is to choose again.
    public func with(catalog: [Dish]) -> PlanDraft {
        var next = self
        next.choices.removeAll { c in
            guard let id = c.recipeId else { return false }
            return !catalog.contains { $0.recipeId == id && ($0.warnings.isEmpty || accepted.contains(id)) }
        }
        return next
    }

    /// What the service needs to know: the choices of the days ahead, and the meals nobody wants planned as "Não planejar".
    public func toSend(_ days: [MenuDay]) -> [MealChoice] {
        let out = Self.firstMeals.filter { !meals.contains($0) }
        return choices.filter { days.contains($0.date) && meals.contains($0.meal) } + days.flatMap { d in out.map { MealChoice(d, $0, nil) } }
    }

    /// "Copiar o dia inteiro": each meal into the same one, only where nothing was chosen yet.
    public func copyingDay(_ date: MenuDay, from source: CopySource) -> PlanDraft {
        let open = openMeals(date)
        return choosing(source.meals.filter { open.contains($0.meal) }.map { MealChoice(date, $0.meal, $0.recipeId) })
    }

    /// Days that already have something else for the meal: repeating asks before changing them.
    public func conflicts(_ meal: Meal, _ recipeId: String, _ dates: [MenuDay]) -> [MenuDay] {
        dates.filter { d in choice(d, meal).map { $0.recipeId != recipeId } ?? false }
    }

    /// Kept for 7 days or until the week is over (RN-ALI-CARDAPIO-022).
    public func isAlive(_ today: MenuDay) -> Bool { !MenuRules.isPastWeek(weekStart, today: today) && savedOn.days(until: today) < Self.keptDays }
}

/// The meals of the day before, to bring to another one: dinner first (RN-ALI-CARDAPIO-021).
public struct CopySource: Equatable, Sendable {
    public struct Item: Equatable, Sendable { public let meal: Meal, recipeId: String }
    public let date: MenuDay
    /// Of the menu that exists, not of this plan.
    public let fromMenu: Bool
    public let meals: [Item]

    /// Where "Copiar de" copies from: the day before in the plan or, on its first day, the last day before it with meals in
    /// the menus that exist. Dishes that left the catalog are out; nil without anything to copy.
    public init?(_ plan: PlanDraft, _ date: MenuDay, days: [MenuDay], before: [MenuMeal], exists: (String) -> Bool) {
        let first = date == days.first
        let from = first ? before.map(\.date).filter { $0 < date }.max() : date.adding(days: -1)
        guard let from else { return nil }
        let chosen = first
            ? before.filter { $0.date == from }.map { Item(meal: $0.meal, recipeId: $0.recipeId) }
            : plan.choices.filter { $0.date == from && plan.meals.contains($0.meal) }.compactMap { c in c.recipeId.map { Item(meal: c.meal, recipeId: $0) } }
        let meals = chosen.filter { exists($0.recipeId) }.sorted { $0.meal > $1.meal }
        guard !meals.isEmpty else { return nil }
        self.date = from; fromMenu = first; self.meals = meals
    }
}

extension MenuRules {
    /// Monday to Sunday; in the current week, from today on.
    public static func planDays(_ weekStart: MenuDay, today: MenuDay) -> [MenuDay] { weekDays(weekStart).filter { $0 >= today } }
}
