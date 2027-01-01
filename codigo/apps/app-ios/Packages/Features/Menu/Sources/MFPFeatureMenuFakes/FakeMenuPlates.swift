import MFPFeatureMenu

// Meals with several items in the fake (RF-ALI-CARDAPIO-021), as the web's `fake-menu-gateway.ts`.

/// Foods of the search that nobody marked for the menu (prototype Cardapio, `montarVarios` and `refeicaoVarios`).
public let fakePlateFoods = [
    FakeMenuRecipe("alimento-arroz-integral-cozido", "Arroz integral cozido", [], 184.5, 4.05, 37.95, 1.5, serving: FoodServing(150, "gram")),
    FakeMenuRecipe("alimento-feijao-preto-cozido", "Feijão preto cozido", [], 132, 8.9, 23.7, 0.5, serving: FoodServing(1, "concha", measureId: "medida-concha")),
    FakeMenuRecipe("alimento-ovo-cozido", "Ovo cozido", [], 78, 6.3, 0.6, 5.3, serving: FoodServing(1, "unit", measureId: "medida-unidade")),
    FakeMenuRecipe("alimento-salada-de-folhas", "Salada de folhas", [], 12, 0.72, 2.04, 0.12, serving: FoodServing(60, "gram")),
]
public let fakePlate = fakePlateFoods.map { PickedItem(food: true, $0.recipeId, measureId: $0.serving?.measureId, quantity: $0.serving?.quantity ?? 1, name: $0.name) }

private func scaled(_ v: Macros, _ k: Double) -> Macros { Macros(v.kcal * k, v.proteinG * k, v.carbsG * k, v.fatG * k) }

/// The quantity of each item follows the serving of the plate, but for what was set `byHand`.
func served(_ meal: MenuMeal, byHand: [ItemAmount] = []) -> MenuMeal {
    var next = meal
    next.items = meal.items.map { item in
        var i = item
        i.members = meal.servings.map { s in
            let manual = byHand.first { $0.memberId == s.memberId && $0.itemId == item.itemId }
            return .init(s.memberId, manual?.quantity ?? item.quantity(at: s.servings), manual: manual != nil)
        }
        return i
    }
    return next
}

/// A meal with the picked items; the plate's name is the first one's and its values are of all of them.
func plateMeal(_ date: MenuDay, _ meal: Meal, _ picked: [PickedItem], _ dishes: [FakeMenuRecipe], _ servings: [Double]) -> MenuMeal {
    let items = picked.compactMap { p -> MenuItem? in
        guard let dish = dishes.first(where: { $0.recipeId == p.itemId }) else { return nil }
        let serving = dish.serving.map { FoodServing(p.quantity, $0.measureName, measureId: $0.measureId) }
        return MenuItem(food: p.food, p.itemId, dish.name, quantity: p.quantity, serving: serving, perServing: scaled(dish.macros, dish.serving.map { p.quantity / $0.quantity } ?? 1))
    }
    let all = items.map { scaled($0.perServing, $0.serving == nil ? $0.quantity : 1) }
    func sum(_ of: KeyPath<Macros, Double>) -> Double { all.reduce(0) { $0 + $1[keyPath: of] } }
    return served(MenuMeal(date: date, meal: meal, recipeId: items[0].itemId, recipeName: items[0].name, servings: zip(fakeMenuMembers, servings).map { MenuServing($0.memberId, $1) },
                           perServing: Macros(sum(\.kcal), sum(\.proteinG), sum(\.carbsG), sum(\.fatG)), serving: items[0].serving, items: items))
}

/// What an adult set of each item.
func setByHand(_ meal: MenuMeal?) -> [ItemAmount] {
    (meal?.items ?? []).flatMap { i in i.members.filter(\.manual).map { ItemAmount($0.memberId, i.itemId, $0.quantity) } }
}

private func inQuarters(_ servings: Double) -> Double { min(3, max(0.5, (servings * 4).rounded() / 4)) }

/// RN-ALI-CARDAPIO-009: what comes in the place of something keeps the calories each member with a target had.
func keepingKcal(_ before: MenuMeal, _ after: MenuMeal) -> MenuMeal {
    guard after.flexible.isEmpty else { return after }
    var next = after
    next.servings = after.servings.map { s in
        guard !s.manual, fakeMenuTargets[s.memberId] != nil else { return s }
        return MenuServing(s.memberId, inQuarters(before.values(before.portion(s.memberId)).kcal / after.perServing.kcal))
    }
    return served(next, byHand: setByHand(after))
}

/// RN-ALI-CARDAPIO-009: with other items, the rest of the plate makes up for what was set by hand.
func makingUp(_ plate: MenuMeal, for byHand: [ItemAmount]) -> [MenuServing] {
    plate.servings.map { s in
        let fixed = byHand.filter { $0.memberId == s.memberId }
        guard !s.manual, fakeMenuTargets[s.memberId] != nil, !fixed.isEmpty else { return s }
        let isSet = { (i: MenuItem) in fixed.contains { $0.itemId == i.itemId } }
        let rest = plate.items.filter { !isSet($0) }.reduce(0) { $0 + $1.perServing.kcal * ($1.serving == nil ? $1.quantity : 1) }
        guard rest > 0 else { return s }
        var only = plate
        only.items = plate.items.filter(isSet)
        let usual = served(plate), set = served(only, byHand: fixed)
        return MenuServing(s.memberId, inQuarters((usual.values(usual.portion(s.memberId)).kcal - set.values(set.portion(s.memberId)).kcal) / rest))
    }
}
