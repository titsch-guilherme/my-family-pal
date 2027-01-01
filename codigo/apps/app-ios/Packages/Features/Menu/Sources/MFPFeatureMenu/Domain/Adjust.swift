import Foundation

// "Ajustar refeição" with the bars (RF-ALI-CARDAPIO-015, RN-ALI-CARDAPIO-020), as the web's `adjust.ts`: what each member
// eats of the dish and what that does to the day. It only adds up; the service calculates again when it is saved (ADR-0092).
// In a meal with items (RN-ALI-CARDAPIO-026) each one has its amount, and the servings are of the whole plate.

/// The service stores amounts with two decimals.
func cents(_ n: Double) -> Double { (n * 100).rounded() / 100 }

func flexibleKey(_ itemId: String, _ foodId: String) -> String { "\(itemId)|\(foodId)" }

extension MenuItem {
    /// 5 g or 5 mL, or a quarter of any other measure (RN-ALI-CARDAPIO-026 c).
    var step: Double { ["gram", "milliliter"].contains(serving?.measureId) ? 5 : 0.25 }
    /// Never more than the service takes of an item.
    private func measurable(_ quantity: Double) -> Double { min(MenuRules.itemQuantityMax, max(step, (quantity / step).rounded() * step)) }
    /// What `servings` of the plate give of the item: one is what was picked, as it was picked.
    public func quantity(at servings: Double) -> Double { servings == 1 ? quantity : measurable(quantity * servings) }

    /// The quantity after another serving of the plate: what was set by hand keeps its proportion.
    fileprivate func quantity(_ now: Double, from: Double, to: Double) -> Double {
        if now == 0 { return 0 }
        return now == quantity(at: from) || now == quantity ? quantity(at: to) : measurable(now * to / from)
    }
}

/// What one member eats of the meal: the serving and the g or mL of each flexible ingredient, by `foodId`. In a meal with
/// items, also the quantity of each one, by `itemId`, and the ingredients by `flexibleKey`.
public struct Portion: Equatable, Sendable {
    public let servings: Double
    public let amounts: [String: Double]
    public init(servings: Double, amounts: [String: Double] = [:]) { self.servings = servings; self.amounts = amounts }

    /// Another serving: the flexible ingredients follow it, in the same proportion (prototype Cardapio, `refeicaoFlexivel`),
    /// and so do the items of a plate, each in amounts a person can measure (`refeicaoVarios`).
    public func with(servings next: Double, items: [MenuItem] = []) -> Portion {
        var out = amounts.mapValues { cents($0 * next / servings) }
        for item in items {
            let now = amounts[item.itemId] ?? 0
            let quantity = item.quantity(now, from: servings, to: next)
            out[item.itemId] = quantity
            for i in item.flexible {
                let key = flexibleKey(item.itemId, i.foodId)
                out[key] = cents((amounts[key] ?? 0) * (now > 0 ? quantity / now : 1))
            }
        }
        return Portion(servings: next, amounts: out)
    }

    public func with(_ key: String, _ amount: Double) -> Portion { Portion(servings: servings, amounts: amounts.merging([key: cents(amount)]) { $1 }) }

    /// Another quantity of an item: its flexible ingredients follow it.
    public func with(_ item: MenuItem, _ quantity: Double) -> Portion {
        let now = amounts[item.itemId] ?? 0
        var out = amounts
        out[item.itemId] = cents(quantity)
        for i in item.flexible {
            let key = flexibleKey(item.itemId, i.foodId)
            out[key] = cents(now > 0 ? (amounts[key] ?? 0) * quantity / now : i.amountPerServing * quantity)
        }
        return Portion(servings: servings, amounts: out)
    }
}

/// The ends, the step and the reference mark of a bar.
public struct BarScale: Equatable, Sendable {
    public let min: Double, max: Double, step: Double, mark: Double

    public static let serving = BarScale(min: MenuRules.servingMin, max: MenuRules.servingMax, step: 0.25, mark: 1)

    init(min: Double, max: Double, step: Double, mark: Double) { self.min = min; self.max = max; self.step = step; self.mark = mark }

    private static func triple(_ mark: Double, _ step: Double) -> Double { (mark * 3 / step - 1e-6).rounded(.up) * step }

    /// 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure. The mark follows the serving.
    public init(_ ingredient: FlexibleIngredient, servings: Double) {
        let mark = ingredient.amountPerServing * servings
        let step = ingredient.measure.map { $0.baseAmount / 4 } ?? 5
        self.init(min: 0, max: Self.triple(mark, step), step: step, mark: cents(mark))
    }

    /// 0 to 3 times the picked quantity, up to what the service takes; the mark is what one serving of the plate has (RN-ALI-CARDAPIO-026 e).
    public init(_ item: MenuItem) {
        self.init(min: 0, max: Swift.min(Self.triple(item.quantity, item.step), MenuRules.itemQuantityMax), step: item.step, mark: item.quantity)
    }
}

/// A dish with its recipe: the one of the meal, or one of its items.
public protocol PortionedDish {
    var perServing: Macros { get }
    var flexible: [FlexibleIngredient] { get }
    var ingredients: [MenuIngredient] { get }
    /// Servings of it in one portion of the meal.
    var servingsPicked: Double { get }
}
extension MenuMeal: PortionedDish { public var servingsPicked: Double { 1 } }
extension MenuItem: PortionedDish { public var servingsPicked: Double { quantity } }

extension PortionedDish {
    /// What the amount of an ingredient is worth; nil in a menu from before the values were kept.
    public func values(of foodId: String, _ amount: Double) -> Macros? {
        guard let i = ingredients.first(where: { $0.foodId == foodId }), i.amountPerServing > 0 else { return nil }
        return Macros.zero.adding(i.values, times: amount / i.amountPerServing)
    }

    /// The recipe's values for the servings, plus what each flexible ingredient has more or less than the recipe gives.
    fileprivate func values(servings: Double, amountOf: (String) -> Double?) -> Macros {
        flexible.reduce(Macros.zero.adding(perServing, times: servings)) { sum, i in
            values(of: i.foodId, (amountOf(i.foodId) ?? 0) - i.amountPerServing * servings).map { sum.adding($0) } ?? sum
        }
    }

    fileprivate func amounts(_ memberId: String, given: Double, key: (String) -> String) -> [(String, Double)] {
        flexible.map { i in (key(i.foodId), i.members.first { $0.memberId == memberId }?.amount ?? cents(i.amountPerServing * given)) }
    }

    fileprivate func hasManual(_ memberId: String) -> Bool { flexible.contains { $0.members.contains { $0.memberId == memberId && $0.manual } } }
}

extension MenuItem {
    /// What the quantity of the item in the portion is worth.
    public func values(_ portion: Portion) -> Macros {
        let quantity = portion.amounts[itemId] ?? 0
        return quantity == 0 ? .zero : values(servings: quantity / (serving?.quantity ?? 1)) { portion.amounts[flexibleKey(itemId, $0)] }
    }
}

extension MenuMeal {
    /// What the menu has for the member.
    public func portion(_ memberId: String) -> Portion {
        let servings = MenuRules.servingOf(self, memberId)
        let amounts = items.isEmpty ? self.amounts(memberId, given: servings) { $0 } : items.flatMap { item in
            let quantity = item.members.first { $0.memberId == memberId }?.quantity ?? item.quantity(at: servings)
            return [(item.itemId, quantity)] + item.amounts(memberId, given: quantity) { flexibleKey(item.itemId, $0) }
        }
        return Portion(servings: servings, amounts: Dictionary(amounts) { $1 })
    }

    public func values(_ portion: Portion) -> Macros {
        items.isEmpty ? values(servings: portion.servings) { portion.amounts[$0] } : items.reduce(.zero) { $0.adding($1.values(portion)) }
    }

    /// Set by hand and saved: "Voltar ao calculado" has something to undo.
    public func isManual(_ memberId: String) -> Bool {
        servings.contains { $0.memberId == memberId && $0.manual } || hasManual(memberId)
            || items.contains { $0.hasManual(memberId) || $0.members.contains { $0.memberId == memberId && $0.manual } }
    }

    /// Whether the service works the plate out again with these items: every change but one item in the place of another
    /// (RN-ALI-CARDAPIO-009).
    public func reworks(_ next: [PickedItem]) -> Bool {
        let before = picked
        let other = next.enumerated().filter { n, i in
            !before.indices.contains(n) || before[n].itemId != i.itemId || before[n].quantity != i.quantity || before[n].measureId != i.measureId
        }
        return next.count != before.count || other.count > 1 || other.contains { o in before.contains { $0.itemId == o.element.itemId } }
    }

    /// What CMD-UpdateMenuMeal needs to leave the member with `portion`, starting from what the service calculated. With
    /// `whole`, everything on the plate is said, for a command in which the service would work out again what is not.
    func changes(_ memberId: String, from calculated: Portion, to portion: Portion, whole: Bool) -> HandChanges {
        let moved = whole || portion.servings != calculated.servings
        // With another serving, the flexible ingredients go as they are on screen: the service does not choose others for them.
        func ingredients(_ dish: some PortionedDish, _ itemId: String?) -> [IngredientAmount] {
            dish.flexible.compactMap { i in
                let key = itemId.map { flexibleKey($0, i.foodId) } ?? i.foodId
                guard let amount = portion.amounts[key], moved || amount != calculated.amounts[key] else { return nil }
                return IngredientAmount(memberId, i.foodId, amount, itemId: itemId)
            }
        }
        return HandChanges(
            servings: moved ? [ServingChange(memberId, portion.servings)] : [],
            itemAmounts: items.compactMap { item in
                guard let quantity = portion.amounts[item.itemId], quantity != (moved ? item.quantity(at: portion.servings) : calculated.amounts[item.itemId]) else { return nil }
                return ItemAmount(memberId, item.itemId, quantity)
            },
            // Of an item the member does not eat, the service keeps no ingredient.
            ingredientAmounts: items.isEmpty ? ingredients(self, nil) : items.flatMap { (portion.amounts[$0.itemId] ?? 0) > 0 ? ingredients($0, $0.itemId) : [] })
    }
}

extension HandChanges {
    public var isEmpty: Bool { servings.isEmpty && itemAmounts.isEmpty && ingredientAmounts.isEmpty }

    private func only(_ fits: (_ memberId: String, _ itemId: String?) -> Bool) -> HandChanges {
        HandChanges(servings: servings.filter { fits($0.memberId, nil) }, itemAmounts: itemAmounts.filter { fits($0.memberId, $0.itemId) },
                    ingredientAmounts: ingredientAmounts.filter { fits($0.memberId, $0.itemId) })
    }

    func without(_ memberId: String) -> HandChanges { only { id, _ in id != memberId } }

    /// The changes of a member after the ones already sent in a preview: another serving of the plate says everything again.
    func with(_ memberId: String, _ next: HandChanges) -> HandChanges {
        let base = next.servings.isEmpty ? self : without(memberId)
        return HandChanges(
            servings: base.servings.filter { b in !next.servings.contains { $0.memberId == b.memberId } } + next.servings,
            itemAmounts: base.itemAmounts.filter { b in !next.itemAmounts.contains { $0.memberId == b.memberId && $0.itemId == b.itemId } } + next.itemAmounts,
            ingredientAmounts: base.ingredientAmounts.filter { b in
                !next.ingredientAmounts.contains { $0.memberId == b.memberId && $0.itemId == b.itemId && $0.foodId == b.foodId }
            } + next.ingredientAmounts)
    }

    /// The changes that still count with these items. What was set of a dish alone is now of that item of the plate.
    func on(_ shown: MenuMeal, _ next: [PickedItem]) -> HandChanges {
        let id = shown.recipeId
        let ofPlate = shown.items.isEmpty ? HandChanges(
            itemAmounts: servings.map { ItemAmount($0.memberId, id, cents($0.servings * (shown.serving?.quantity ?? 1))) },
            ingredientAmounts: ingredientAmounts.map { IngredientAmount($0.memberId, $0.foodId, $0.amount, itemId: id) }) : self
        return ofPlate.only { _, itemId in itemId == nil || next.contains { $0.itemId == itemId } }
    }
}

extension MenuMeal {
    /// The portion of the member in `answer`, from the service, which was asked with `before` on screen when it is `now` what is
    /// there: the serving, when it is another, and only what was `touched` since go on top of the answer (DEC-2770). What just
    /// followed the serving is not taken for a change: each step of the bar rounds it. Nil when nothing goes on top.
    func rebased(on answer: MenuMeal, _ memberId: String, before: Portion, now: Portion, touched: Set<String>) -> Portion? {
        let given = answer.portion(memberId), moved = now.servings != before.servings
        var out = given
        var changed = touched
        // The key of what was touched here as the answer says it: a dish alone is one item in the plate.
        var keyInAnswer: (String) -> String? = { $0 }
        if items.isEmpty == answer.items.isEmpty {
            if moved { out = given.with(servings: now.servings, items: answer.items) }
        } else if items.isEmpty {
            guard let item = answer.items.first(where: { $0.itemId == recipeId }) else { return nil }
            if moved { out = given.with(item, now.servings * (serving?.quantity ?? 1)) }
            keyInAnswer = { flexibleKey(item.itemId, $0) }
        } else {
            // None of the only dish of a meal is not a serving of it.
            guard let quantity = now.amounts[answer.recipeId], quantity > 0 else { return nil }
            if changed.remove(answer.recipeId) != nil || moved {
                out = given.with(servings: min(MenuRules.servingMax, max(MenuRules.servingMin, quantity / (answer.serving?.quantity ?? 1))))
            }
            let prefix = flexibleKey(answer.recipeId, "")
            keyInAnswer = { $0.hasPrefix(prefix) ? String($0.dropFirst(prefix.count)) : nil }
        }
        // The items first, as their ingredients follow them, and then the ingredients that were touched.
        for item in answer.items where changed.remove(item.itemId) != nil { if let quantity = now.amounts[item.itemId] { out = out.with(item, quantity) } }
        for key in changed {
            if let amount = now.amounts[key], let its = keyInAnswer(key), out.amounts[its] != nil { out = out.with(its, amount) }
        }
        return out == given ? nil : out
    }
}

/// A meal being adjusted: what was changed for each member over what the menu, or the service's preview, has.
public struct MealAdjustment: Equatable, Sendable {
    /// Other items, or "Voltar ao calculado", as the service would leave the meal and everyone's day. What was set by hand
    /// before it was asked is in `input`, and the meal already has it.
    private struct Recalculated: Equatable, Sendable { let input: PreviewInput.Adjust; let result: DayPreview.Adjusted }

    /// The meal as the menu has it.
    public let meal: MenuMeal
    private let dayTotals: [DayTotal]
    private var recalculated: Recalculated?
    /// Whoever was not touched shows what the menu has.
    private var edits: [String: Portion] = [:]
    /// The items and ingredients each one changed by hand since the service was last asked.
    private var touched: [String: Set<String>] = [:]

    public init(_ meal: MenuMeal, dayTotals: [DayTotal]) { self.meal = meal; self.dayTotals = dayTotals }

    public var shown: MenuMeal { recalculated?.result.meal ?? meal }
    public var swapped: Bool { recalculated?.input.content != nil }

    public func calculated(_ memberId: String) -> Portion { shown.portion(memberId) }
    public func portion(_ memberId: String) -> Portion { edits[memberId] ?? calculated(memberId) }
    public func isEdited(_ memberId: String) -> Bool { portion(memberId) != calculated(memberId) }
    /// One move of one bar. The one of the serving touches nothing else; with the one of an item, its ingredients only follow.
    public mutating func set(_ memberId: String, _ portion: Portion) {
        let last = self.portion(memberId)
        if portion.servings == last.servings {
            let keys = Set(portion.amounts.filter { $0.value != last.amounts[$0.key] }.keys)
            let ofItems = keys.intersection(shown.items.map(\.itemId))
            touched[memberId, default: []].formUnion(ofItems.isEmpty ? keys : ofItems)
        }
        edits[memberId] = portion
    }
    /// The service is asked now: what is touched from here on goes on top of its answer.
    public mutating func asking() { touched = [:] }

    private func total(_ totals: [DayTotal], _ memberId: String) -> Macros? { totals.first { $0.memberId == memberId && $0.date == meal.date }?.values }

    /// The member's day as the menu has it. Without the total of the day (an older menu), the meal alone still shows what changes.
    public func before(_ memberId: String) -> Macros { total(dayTotals, memberId) ?? meal.values(meal.portion(memberId)) }

    /// The member's day with what is on the bars.
    public func now(_ memberId: String) -> Macros {
        let base = recalculated.map { total($0.result.dayTotals, memberId) ?? .zero } ?? before(memberId)
        return base.adding(shown.values(calculated(memberId)), times: -1).adding(shown.values(portion(memberId)))
    }

    /// Everything set by hand and not saved, on top of what was already sent.
    private func handChanges(_ members: [Member], whole: (String) -> Bool = { _ in false }) -> HandChanges {
        members.map(\.memberId).filter(isEdited).reduce(recalculated?.input.changes ?? HandChanges()) { all, id in
            all.with(id, shown.changes(id, from: calculated(id), to: portion(id), whole: whole(id)))
        }
    }

    /// The question for the meal with other items: what was changed in the ones that stay goes along (DIV-2701).
    public func input(adding more: [PickedItem], _ members: [Member]) -> PreviewInput.Adjust { input(shown.picked.adding(more), members) }
    public func input(removing itemId: String, _ members: [Member]) -> PreviewInput.Adjust { input(shown.picked.filter { $0.itemId != itemId }, members) }

    /// One item in the place of another; another dish starts over, as everyone's changes are of the one that leaves.
    public func input(swapping itemId: String, for picked: [PickedItem], _ members: [Member]) -> PreviewInput.Adjust {
        let next = [PickedItem]().adding(shown.picked.flatMap { $0.itemId == itemId ? picked : [$0] })
        return shown.picked.count == 1 ? .init(meal.meal, content: MealContent(next.toSend)) : input(next, members)
    }

    private func input(_ next: [PickedItem], _ members: [Member]) -> PreviewInput.Adjust {
        .init(meal.meal, content: .items(next.toSend), recalculate: recalculated?.input.recalculate ?? [], changes: handChanges(members).on(shown, next))
    }

    /// "Voltar ao calculado" of what is already saved, which only the service can do; nil when undoing here is enough.
    public func recalculateInput(_ memberId: String) -> PreviewInput.Adjust? {
        guard shown.isManual(memberId) else { return nil }
        let asked = recalculated?.input
        return .init(meal.meal, content: asked?.content, recalculate: (asked?.recalculate ?? []).filter { $0 != memberId } + [memberId],
                     changes: asked?.changes.without(memberId) ?? HandChanges())
    }

    /// The answer of the service; `keep` are the members whose changes it was not told of. `asked`: the meal when it was asked,
    /// for what the others changed meanwhile to go on top; nil when the meal starts over.
    public mutating func apply(_ input: PreviewInput.Adjust, _ result: DayPreview.Adjusted, keep: [String], asked: MealAdjustment?) {
        let changed = edits.compactMap { id, now in
            asked.flatMap { a in a.shown.rebased(on: result.meal, id, before: a.portion(id), now: now, touched: touched[id] ?? []) }.map { (id, $0) }
        }
        edits = edits.filter { keep.contains($0.key) }.merging(changed.filter { !keep.contains($0.0) }) { $1 }
        recalculated = Recalculated(input: input, result: result)
    }

    public mutating func undo(_ memberId: String) { edits[memberId] = nil; touched[memberId] = nil }

    /// What to save; nil when nothing changed.
    public func change(_ members: [Member]) -> MealChange? {
        let content = recalculated?.input.content, recalculate = recalculated?.input.recalculate ?? []
        guard members.contains(where: { isEdited($0.memberId) }) || !recalculate.isEmpty || swapped else { return nil }
        // One command makes the meal and sets the amounts: where the service works the plate out again, it would count with an
        // amount changed after what is on screen, and give other amounts to the rest of it.
        let again = content.map { !$0.items.isEmpty && meal.reworks($0.items) } ?? false
        let changes = handChanges(members) { !shown.items.isEmpty && (again || recalculate.contains($0)) }
        return MealChange(Slot(meal.date, meal.meal), content: content, changes: changes, recalculate: recalculate)
    }
}

extension MenuMeal {
    /// What there is to prepare of something, from what each one has of it, and whose it is. Who left the family is not
    /// named, and still counts in what the menu, and so the shopping list, asks for (DIV-2121); someone who joined after the
    /// menu was made only counts once their amount is not the `usual` one.
    static func toPrepare(_ shares: [(memberId: String, amount: Double)], usual: Double, _ members: [Member], amountOf: (String) -> Double) -> (total: Double, eaters: [Member]) {
        let away = shares.filter { share in !members.contains { $0.memberId == share.memberId } }
        let eaters = members.filter { m in shares.contains { $0.memberId == m.memberId } || amountOf(m.memberId) != usual }
        return (eaters.reduce(away.reduce(0) { $0 + $1.amount }) { $0 + amountOf($1.memberId) }, eaters)
    }
}
