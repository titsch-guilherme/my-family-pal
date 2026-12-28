import Foundation

// "Ajustar refeição" with the bars (RF-ALI-CARDAPIO-015, RN-ALI-CARDAPIO-020), as the web's `adjust.ts`: what each member
// eats of the dish and what that does to the day. It only adds up; the service calculates again when it is saved (ADR-0092).

/// The service stores amounts with two decimals.
private func cents(_ n: Double) -> Double { (n * 100).rounded() / 100 }

/// What one member eats of the dish: the serving and the g or mL of each flexible ingredient, by `foodId`.
public struct Portion: Equatable, Sendable {
    public let servings: Double
    public let amounts: [String: Double]
    public init(servings: Double, amounts: [String: Double] = [:]) { self.servings = servings; self.amounts = amounts }

    /// Another serving: the flexible ingredients follow it, in the same proportion (prototype Cardapio, `refeicaoFlexivel`).
    public func with(servings next: Double) -> Portion { Portion(servings: next, amounts: amounts.mapValues { cents($0 * next / servings) }) }
    public func with(_ foodId: String, _ amount: Double) -> Portion { Portion(servings: servings, amounts: amounts.merging([foodId: cents(amount)]) { $1 }) }
}

/// The ends, the step and the reference mark of a bar.
public struct BarScale: Equatable, Sendable {
    public let min: Double, max: Double, step: Double, mark: Double

    public static let serving = BarScale(min: MenuRules.servingMin, max: MenuRules.servingMax, step: 0.25, mark: 1)

    init(min: Double, max: Double, step: Double, mark: Double) { self.min = min; self.max = max; self.step = step; self.mark = mark }

    /// 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure. The mark follows the serving.
    public init(_ ingredient: FlexibleIngredient, servings: Double) {
        let mark = ingredient.amountPerServing * servings
        let step = ingredient.measure.map { $0.baseAmount / 4 } ?? 5
        self.init(min: 0, max: (mark * 3 / step - 1e-6).rounded(.up) * step, step: step, mark: cents(mark))
    }
}

extension MenuMeal {
    /// What the menu has for the member.
    public func portion(_ memberId: String) -> Portion {
        let servings = MenuRules.servingOf(self, memberId)
        return Portion(servings: servings, amounts: Dictionary(flexible.map { i in
            (i.foodId, i.members.first { $0.memberId == memberId }?.amount ?? cents(i.amountPerServing * servings))
        }) { $1 })
    }

    /// What the amount of an ingredient is worth; nil in a menu from before the values were kept.
    public func values(of foodId: String, _ amount: Double) -> Macros? {
        guard let i = ingredients.first(where: { $0.foodId == foodId }), i.amountPerServing > 0 else { return nil }
        return Macros.zero.adding(i.values, times: amount / i.amountPerServing)
    }

    /// The recipe's values for the serving, plus what each flexible ingredient has more or less than the recipe gives.
    public func values(_ portion: Portion) -> Macros {
        flexible.reduce(Macros.zero.adding(perServing, times: portion.servings)) { sum, i in
            values(of: i.foodId, (portion.amounts[i.foodId] ?? 0) - i.amountPerServing * portion.servings).map { sum.adding($0) } ?? sum
        }
    }

    /// Set by hand and saved: "Voltar ao calculado" has something to undo.
    public func isManual(_ memberId: String) -> Bool {
        servings.contains { $0.memberId == memberId && $0.manual } || flexible.contains { $0.members.contains { $0.memberId == memberId && $0.manual } }
    }
}

/// A meal being adjusted: what was changed for each member over what the menu, or the service's preview, has.
public struct MealAdjustment: Equatable, Sendable {
    /// A change of the dish, or "Voltar ao calculado", as the service would leave the meal and everyone's day.
    private struct Recalculated: Equatable, Sendable { let recalculate: [String]; let result: DayPreview.Adjusted }

    /// The meal as the menu has it.
    public let meal: MenuMeal
    private let dayTotals: [DayTotal]
    private var recalculated: Recalculated?
    /// Whoever was not touched shows what the menu has.
    private var edits: [String: Portion] = [:]

    public init(_ meal: MenuMeal, dayTotals: [DayTotal]) { self.meal = meal; self.dayTotals = dayTotals }

    public var shown: MenuMeal { recalculated?.result.meal ?? meal }
    public var swapped: Bool { shown.recipeId != meal.recipeId }

    public func calculated(_ memberId: String) -> Portion { shown.portion(memberId) }
    public func portion(_ memberId: String) -> Portion { edits[memberId] ?? calculated(memberId) }
    public func isEdited(_ memberId: String) -> Bool { portion(memberId) != calculated(memberId) }
    public mutating func set(_ memberId: String, _ portion: Portion) { edits[memberId] = portion }

    private func total(_ totals: [DayTotal], _ memberId: String) -> Macros? { totals.first { $0.memberId == memberId && $0.date == meal.date }?.values }

    /// The member's day as the menu has it. Without the total of the day (an older menu), the meal alone still shows what changes.
    public func before(_ memberId: String) -> Macros { total(dayTotals, memberId) ?? meal.values(meal.portion(memberId)) }

    /// The member's day with what is on the bars.
    public func now(_ memberId: String) -> Macros {
        let base = recalculated.map { total($0.result.dayTotals, memberId) ?? .zero } ?? before(memberId)
        return base.adding(shown.values(calculated(memberId)), times: -1).adding(shown.values(portion(memberId)))
    }

    /// The question for another dish; everyone's changes are of the dish that leaves.
    public func swapInput(_ recipeId: String) -> PreviewInput.Adjust { .init(meal.meal, recipeId: recipeId) }

    /// "Voltar ao calculado" of what is already saved, which only the service can do; nil when undoing here is enough.
    public func recalculateInput(_ memberId: String) -> PreviewInput.Adjust? {
        guard shown.isManual(memberId) else { return nil }
        return .init(meal.meal, recipeId: swapped ? shown.recipeId : nil, recalculate: (recalculated?.recalculate ?? []) + [memberId])
    }

    /// The answer of the service; `keep` are the members whose changes still count.
    public mutating func apply(_ input: PreviewInput.Adjust, _ result: DayPreview.Adjusted, keep: [String]) {
        recalculated = Recalculated(recalculate: input.recalculate, result: result)
        edits = edits.filter { keep.contains($0.key) }
    }

    /// Back to the dish the menu has: there is nothing to ask the service.
    public mutating func reset() { recalculated = nil; edits = [:] }

    public mutating func undo(_ memberId: String) { edits[memberId] = nil }

    /// What to save; nil when nothing changed. With another serving, the flexible ingredients go as they are on screen: the
    /// service does not choose others for them.
    public func change(_ members: [Member]) -> MealChange? {
        let edited = members.map(\.memberId).filter(isEdited)
        let recalculate = recalculated?.recalculate ?? []
        guard !edited.isEmpty || !recalculate.isEmpty || swapped else { return nil }
        let resized = edited.filter { portion($0).servings != calculated($0).servings }
        return MealChange(Slot(meal.date, meal.meal), recipeId: swapped ? shown.recipeId : nil,
                          servings: resized.map { ServingChange($0, portion($0).servings) },
                          amounts: edited.flatMap { id in
                              shown.flexible.compactMap { i in
                                  guard let amount = portion(id).amounts[i.foodId], resized.contains(id) || amount != calculated(id).amounts[i.foodId] else { return nil }
                                  return IngredientAmount(id, i.foodId, amount)
                              }
                          },
                          recalculate: recalculate)
    }
}

extension MenuMeal {
    /// What there is to prepare of a flexible ingredient, and whose it is. Who left the family is not named, and still
    /// counts in what the menu, and so the shopping list, asks for (DIV-2121); someone who joined after the menu was made
    /// only counts once their amount is chosen.
    func toPrepare(_ ingredient: FlexibleIngredient, _ members: [Member], amountOf: (String) -> Double) -> (total: Double, eaters: [Member]) {
        let known = { (id: String) in ingredient.members.contains { $0.memberId == id } }
        let away = ingredient.members.filter { share in !members.contains { $0.memberId == share.memberId } }
        let eaters = members.filter { known($0.memberId) || amountOf($0.memberId) != ingredient.amountPerServing }
        return (eaters.reduce(away.reduce(0) { $0 + $1.amount }) { $0 + amountOf($1.memberId) }, eaters)
    }
}
