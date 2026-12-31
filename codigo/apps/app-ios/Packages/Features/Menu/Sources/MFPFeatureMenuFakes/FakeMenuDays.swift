import MFPFeatureMenu

// The amounts of a day in the fake, the web's `fitDay` and `withFlexible` in Swift: what each member eats of the flexible
// ingredients, what a day adds up to and how much of the target it covers. The service's rule in small.

/// The dishes of the prototype's step by step (Cardapio, `montarDia` to `montarResumo`).
public let fakePlanRecipes = [
    FakeMenuRecipe("receita-pao-com-ovos-mexidos", "Pão com ovos mexidos", [.breakfast], 380, 28.5, 42.8, 10.6),
    FakeMenuRecipe("receita-mingau-de-aveia", "Mingau de aveia com banana", [.breakfast], 330, 14, 52, 8),
    FakeMenuRecipe("receita-panqueca-de-banana", "Panqueca de banana e aveia", [.breakfast], 350, 18, 48, 10),
    FakeMenuRecipe("receita-tofu-xadrez", "Tofu xadrez com arroz", [.lunch], 540, 36, 58, 17),
    FakeMenuRecipe("receita-arroz-feijao-e-ovo", "Arroz, feijão e ovo", [.lunch], 560, 27, 78, 15),
    FakeMenuRecipe("receita-macarrao-com-lentilha", "Macarrão com lentilha", [.lunch], 530, 28, 84, 9),
    FakeMenuRecipe("receita-vitamina-de-morango", "Vitamina de morango com soja", [.afternoonSnack], 230, 14, 30, 6),
    FakeMenuRecipe("receita-fruta-com-castanhas", "Fruta com castanhas", [.afternoonSnack], 210, 5, 26, 11),
    FakeMenuRecipe("receita-sanduiche-de-homus", "Sanduíche de homus", [.afternoonSnack], 290, 12, 40, 9),
    FakeMenuRecipe("receita-omelete-de-legumes", "Omelete de legumes", [.dinner], 410, 35.9, 15.4, 22.8),
    FakeMenuRecipe("receita-sopa-de-lentilha", "Sopa de lentilha", [.lunch, .dinner], 380, 24, 52, 8),
    FakeMenuRecipe("receita-escondidinho-de-legumes", "Escondidinho de legumes", [.lunch, .dinner], 430, 22, 52, 14),
    FakeMenuRecipe("receita-salada-de-grao-de-bico", "Salada de grão-de-bico", [.lunch, .dinner], 350, 14, 45, 12),
    FakeMenuRecipe("receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz", [.lunch, .dinner], 620, 43, 65, 19, allergens: ["milk"],
                   notForDiets: ["vegetarian", "vegan"], allergenSources: ["milk": ["creme de leite"]]),
    FakeMenuRecipe("receita-feijoada", "Feijoada", [.lunch, .dinner], 810, 48, 62, 40, notForDiets: ["vegetarian", "vegan"]),
]

public let fakeMenuTargets = [
    "guilherme": MacroTargets(kcal: 2200, proteinG: 138, carbsG: 248, fatG: 73),
    "marina": MacroTargets(kcal: 1800, proteinG: 110, carbsG: 200, fatG: 62),
]

private struct Flexible { let foodId: String, name: String, perServing: Double, perGram: Macros }
private func rice(_ amount: Double) -> Flexible {
    Flexible(foodId: "alimento-arroz-branco-cru", name: "Arroz branco cru", perServing: amount, perGram: Macros(3.622, 0.07, 0.8, 0.005))
}
private let bread = Flexible(foodId: "alimento-pao-frances", name: "Pão francês", perServing: 60, perGram: Macros(2.7, 0.09, 0.55, 0.02))

/// Flexible ingredients of the personas `flexible` and `planning`, by recipe.
private let flexibleOf: [String: [Flexible]] = [
    "receita-pao-com-ovos-mexidos": [bread],
    "receita-frango-ao-curry-com-arroz": [
        rice(46.25), Flexible(foodId: "alimento-peito-de-frango", name: "Peito de frango", perServing: 125, perGram: Macros(1.65, 0.31, 0, 0.036)),
    ],
    "receita-tofu-xadrez": [rice(50)],
    "receita-arroz-feijao-e-ovo": [rice(50)],
    "receita-macarrao-com-lentilha": [Flexible(foodId: "alimento-macarrao", name: "Macarrão", perServing: 80, perGram: Macros(3.6, 0.12, 0.74, 0.015))],
    "receita-sanduiche-de-homus": [bread],
]

/// What the menu of Saturday changed to reach the targets (prototype Cardapio, `semanaFlexivel`).
let saturdayAmounts = [
    IngredientAmount("guilherme", "alimento-pao-frances", 100), IngredientAmount("marina", "alimento-pao-frances", 80),
    IngredientAmount("guilherme", "alimento-arroz-branco-cru", 80), IngredientAmount("marina", "alimento-arroz-branco-cru", 60),
]

/// The meal with its flexible ingredients: `adjusted` by the menu and `byHand` by an adult, else the recipe's amount.
func withFlexible(_ meal: MenuMeal, adjusted: [IngredientAmount], byHand: [IngredientAmount] = []) -> MenuMeal {
    guard let flexible = flexibleOf[meal.recipeId] else { return meal }
    var next = meal
    next.flexible = flexible.map { f in
        FlexibleIngredient(foodId: f.foodId, name: f.name, amountPerServing: f.perServing, members: meal.servings.map { s in
            func of(_ list: [IngredientAmount]) -> Double? { list.first { $0.foodId == f.foodId && $0.memberId == s.memberId }?.amount }
            let recipe = f.perServing * s.servings
            let amount = of(byHand) ?? of(adjusted) ?? recipe
            return .init(s.memberId, amount, adjusted: amount != recipe, manual: of(byHand) != nil)
        })
    }
    next.ingredients = flexible.map { f in
        MenuIngredient(foodId: f.foodId, name: f.name, flexible: true, amountPerServing: f.perServing,
                       values: Macros(f.perGram.kcal * f.perServing, f.perGram.proteinG * f.perServing, f.perGram.carbsG * f.perServing, f.perGram.fatG * f.perServing))
    }
    return next
}

func flexibleWeek(_ menu: WeeklyMenu) -> WeeklyMenu {
    let servings: [Meal: [String: Double]] = [.afternoonSnack: ["guilherme": 1.5], .dinner: ["guilherme": 1.25]]
    var next = menu
    next.meals = menu.meals.map { m in
        guard m.date == fakeMenuToday else { return withFlexible(m, adjusted: []) }
        var meal = m // a recipe with a flexible ingredient stays at one serving (RF-ALI-CARDAPIO-017)
        meal.servings = m.servings.map { MenuServing($0.memberId, servings[m.meal]?[$0.memberId] ?? 1) }
        return withFlexible(meal, adjusted: saturdayAmounts)
    }
    next.coverage = menu.coverage.map { c in
        guard c.date == fakeMenuToday else { return c }
        return c.memberId == "guilherme" ? Coverage(c.memberId, c.date, kcal: 95, protein: 101, carbs: 91, fat: 94)
            : Coverage(c.memberId, c.date, kcal: 96, protein: 110, carbs: 87, fat: 96)
    }
    return next
}

/// The week before the one being planned: only its Sunday matters (prototype Cardapio, `montarCopiarPrimeiro`).
func planningWeek(_ menu: WeeklyMenu) -> WeeklyMenu {
    let sunday = menu.weekStart.adding(days: 6)
    let meals: [(Meal, String)] = [(.breakfast, "receita-mingau-de-aveia"), (.lunch, "receita-frango-ao-curry-com-arroz"),
                                   (.afternoonSnack, "receita-fruta-com-castanhas"), (.dinner, "receita-sopa-de-lentilha")]
    var next = menu
    next.meals = menu.meals.filter { $0.date != sunday } + meals.map { fakeMeal(sunday, $0.0, $0.1, [1, 1, 1]) }
    return next
}

/// What each member eats in each day with meals, as the service adds it up.
public func fakeTotals(_ meals: [MenuMeal]) -> [DayTotal] {
    Set(meals.map(\.date)).sorted().flatMap { date in
        fakeMenuMembers.map { m in
            let values = meals.filter { $0.date == date }.map { $0.values($0.portion(m.memberId)) }
            return DayTotal(m.memberId, date, values.reduce(Macros(0, 0, 0, 0)) {
                Macros($0.kcal + $1.kcal, $0.proteinG + $1.proteinG, $0.carbsG + $1.carbsG, $0.fatG + $1.fatG)
            })
        }
    }
}

/// Restrictions of the table the dish does not respect, as the service's codes.
func conflictsOf(_ r: FakeMenuRecipe) -> [String] {
    let rules = Array(fakeMenuRestrictions.values)
    return r.allergens.filter { a in rules.contains { $0.excludedAllergens.contains(a) } }.map { "allergen:\($0)" }
        + r.notForDiets.filter { d in rules.contains { $0.diet == d } }.map { "diet:\($0)" }
}

/// The part of the day's target of each meal (RN-ALI-DIARIO-004).
private let share: [Meal: Double] = [.breakfast: 0.22, .lunch: 0.35, .afternoonSnack: 0.13, .dinner: 0.3, .lateSnack: 0.05]

/// The amounts of a day: the flexible ingredients cover what is missing; without any, the servings do.
func fitDay(_ meals: [MenuMeal], decided: [Meal]) -> (meals: [MenuMeal], coverage: [Coverage]) {
    let sum = min(1, decided.reduce(0) { $0 + (share[$1] ?? 0) })
    let part = sum > 0 ? sum : 1
    let kcal = meals.reduce(0) { $0 + $1.perServing.kcal }
    let flexible = meals.flatMap { flexibleOf[$0.recipeId] ?? [] }
    let flexibleKcal = flexible.reduce(0) { $0 + $1.perServing * $1.perGram.kcal }
    var amounts: [IngredientAmount] = []
    var servings: [String: Double] = [:]
    for (memberId, target) in fakeMenuTargets {
        let goal = (target.kcal ?? 0) * part
        servings[memberId] = flexible.isEmpty && kcal > 0 ? min(3, max(0.5, (goal / kcal * 4).rounded() / 4)) : 1
        let factor = flexibleKcal > 0 ? min(3, max(0.5, 1 + (goal - kcal) / flexibleKcal)) : 1
        amounts += flexible.map { IngredientAmount(memberId, $0.foodId, ($0.perServing * factor / 5).rounded() * 5) }
    }
    let fitted = meals.map { m in
        var next = m
        next.servings = m.servings.map { MenuServing($0.memberId, servings[$0.memberId] ?? 1) }
        return withFlexible(next, adjusted: amounts)
    }
    let coverage = fakeTotals(fitted).compactMap { t -> Coverage? in
        guard let target = fakeMenuTargets[t.memberId] else { return nil }
        func of(_ value: Double, _ goal: Double?) -> Double { (value / ((goal ?? 1) * part) * 100).rounded() }
        return Coverage(t.memberId, t.date, kcal: of(t.values.kcal, target.kcal), protein: of(t.values.proteinG, target.proteinG),
                        carbs: of(t.values.carbsG, target.carbsG), fat: of(t.values.fatG, target.fatG))
    }
    return (fitted, coverage)
}
