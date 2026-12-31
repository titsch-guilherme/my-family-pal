import MFPFeatureMenu
import MFPFeatureMenuFakes

/// The days of the step by step with the amounts of the prototype Cardapio (its `solve`), as the Android `PrototypeDays`,
/// so the captures show the same numbers: the servings and the share of the flexible ingredients that bring the day
/// closest to each target.
struct PrototypeDays: MenuGateway {
    let real: any MenuGateway

    /// A flexible ingredient: its name, the grams in a serving and what a gram has.
    private struct Flexible {
        let name: String, base: Double, perGram: [Double]
        func grams(_ factor: Double) -> Double { (base * factor / 5).rounded() * 5 }
    }

    private struct Solved { let cost: Double, totals: [Double], servings: [Double], factor: Double }

    private static let bread = Flexible(name: "Pão francês", base: 60, perGram: [2.7, 0.09, 0.55, 0.02])
    private static let rice = Flexible(name: "Arroz", base: 50, perGram: [3.622, 0.07, 0.8, 0.005])
    private static let pasta = Flexible(name: "Macarrão", base: 80, perGram: [3.6, 0.12, 0.74, 0.015])
    private static let flexible = [
        "receita-pao-com-ovos-mexidos": bread, "receita-sanduiche-de-homus": bread, "receita-tofu-xadrez": rice,
        "receita-arroz-feijao-e-ovo": rice, "receita-frango-ao-curry-com-arroz": rice, "receita-macarrao-com-lentilha": pasta,
    ]
    private static let share: [Meal: Double] = [.breakfast: 0.22, .lunch: 0.35, .afternoonSnack: 0.13, .dinner: 0.3]
    private static let steps = [0.75, 1, 1.25, 1.5, 1.75, 2]

    private static func part(_ meals: [MenuMeal]) -> Double { meals.reduce(0) { $0 + share[$1.meal]! } }
    private static func list(_ t: MacroTargets) -> [Double] { [t.kcal!, t.proteinG!, t.carbsG!, t.fatG!] }

    private static func solve(_ meals: [MenuMeal], _ target: [Double]) -> Solved {
        let part = part(meals), goal = target.map { $0 * part }
        let foods = meals.map { flexible[$0.recipeId] }
        let values = meals.map { m in [m.perServing.kcal, m.perServing.proteinG, m.perServing.carbsG, m.perServing.fatG] }
        var best: Solved?
        func attempt(_ servings: [Double], _ factor: Double) {
            let totals = goal.indices.map { n in
                meals.indices.reduce(0.0) { sum, i in
                    sum + values[i][n] * servings[i] + (foods[i].map { ($0.grams(factor) - $0.base) * $0.perGram[n] } ?? 0)
                }
            }
            let far = goal.indices.reduce(0.0) { sum, n in
                let off = totals[n] / goal[n] - 1
                return sum + off * off * (n == 0 ? 1.6 : 1)
            }
            let cost = far + 0.004 * (servings.reduce(0) { $0 + abs($1 - 1) } + abs(factor - 1))
            if best.map({ cost < $0.cost }) ?? true { best = Solved(cost: cost, totals: totals, servings: servings, factor: factor) }
        }
        func walk(_ i: Int, _ servings: [Double]) {
            if i == meals.count {
                for factor in stride(from: 0.5, through: 3, by: 0.125) { attempt(servings, factor) }
            } else if foods[i] != nil {
                walk(i + 1, servings + [1])
            } else {
                for s in steps { walk(i + 1, servings + [s]) }
            }
        }
        walk(0, [])
        return best!
    }

    func previewDay(familyId: String, _ input: PreviewInput) async throws -> DayPreview {
        var day = try await real.previewDay(familyId: familyId, input)
        guard !day.meals.isEmpty else { return day }
        let solved = fakeMenuTargets.mapValues { Self.solve(day.meals, Self.list($0)) }
        let part = Self.part(day.meals)
        for i in day.meals.indices {
            let food = Self.flexible[day.meals[i].recipeId]
            day.meals[i].servings = day.meals[i].servings.map { MenuServing($0.memberId, solved[$0.memberId]?.servings[i] ?? 1) }
            for f in day.meals[i].flexible.indices {
                guard let food else { continue }
                day.meals[i].flexible[f].name = food.name
                for a in day.meals[i].flexible[f].members.indices {
                    let member = day.meals[i].flexible[f].members[a].memberId
                    day.meals[i].flexible[f].members[a].amount = solved[member].map { food.grams($0.factor) } ?? food.base
                }
            }
        }
        day.coverage = fakeMenuTargets.sorted { $0.key < $1.key }.map { id, target in
            let percent = zip(solved[id]!.totals, Self.list(target)).map { ($0 / ($1 * part) * 100).rounded() }
            return Coverage(id, input.date, kcal: percent[0], protein: percent[1], carbs: percent[2], fat: percent[3])
        }
        return day
    }

    // Everything else is the gateway's.
    func context() async throws -> MenuContext? { try await real.context() }
    func weeklyMenu(familyId: String, weekStart: MenuDay) async throws -> WeeklyMenu? { try await real.weeklyMenu(familyId: familyId, weekStart: weekStart) }
    func generateMenu(familyId: String, weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool, choices: [MealChoice]?) async throws -> [String] {
        try await real.generateMenu(familyId: familyId, weekStart: weekStart, replaceExisting: replaceExisting, includeLateSnack: includeLateSnack, choices: choices)
    }
    func updateMeal(familyId: String, menuId: String, change: MealChange) async throws { try await real.updateMeal(familyId: familyId, menuId: menuId, change: change) }
    func approveMenu(familyId: String, menuId: String) async throws { try await real.approveMenu(familyId: familyId, menuId: menuId) }
    func duplicateMeal(familyId: String, menuId: String, from: Slot, to: [Slot]) async throws {
        try await real.duplicateMeal(familyId: familyId, menuId: menuId, from: from, to: to)
    }
    func duplicateWeek(familyId: String, sourceWeekStart: MenuDay, targetWeekStart: MenuDay, replaceExisting: Bool) async throws {
        try await real.duplicateWeek(familyId: familyId, sourceWeekStart: sourceWeekStart, targetWeekStart: targetWeekStart, replaceExisting: replaceExisting)
    }
    func clearDay(familyId: String, menuId: String, date: MenuDay) async throws { try await real.clearDay(familyId: familyId, menuId: menuId, date: date) }
    func discardMenu(familyId: String, menuId: String) async throws { try await real.discardMenu(familyId: familyId, menuId: menuId) }
    func targets(familyId: String, memberId: String) async throws -> MacroTargets? { try await real.targets(familyId: familyId, memberId: memberId) }
    func recipe(familyId: String, recipeId: String) async throws -> RecipeInfo { try await real.recipe(familyId: familyId, recipeId: recipeId) }
    func food(familyId: String, foodId: String) async throws -> RecipeInfo { try await real.food(familyId: familyId, foodId: foodId) }
    func restrictions(familyId: String, memberId: String) async throws -> MemberRestrictions? { try await real.restrictions(familyId: familyId, memberId: memberId) }
    func setupGuide(familyId: String) async throws -> MenuGuide { try await real.setupGuide(familyId: familyId) }
    func dismissSetupGuide(familyId: String) async throws { try await real.dismissSetupGuide(familyId: familyId) }
    func dismissWarnings(familyId: String, menuId: String, codes: [String]) async throws { try await real.dismissWarnings(familyId: familyId, menuId: menuId, codes: codes) }
}
