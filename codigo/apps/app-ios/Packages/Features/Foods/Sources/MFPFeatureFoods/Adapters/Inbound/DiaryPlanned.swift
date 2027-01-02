import MFPCommon
import MFPDesignSystem
import Observation
import SwiftUI

// "Comi o planejado" (RF-ALI-DIARIO-006, RN-ALI-DIARIO-007, -020, DEC-526): the sheet "Registrar <refeição>" lists each
// item of the planned meal, checked, with the member's portion. The member unchecks what they did not eat, changes the
// quantity or swaps an item for another food or recipe, with the quantity that keeps the calories, and "Registrar tudo"
// logs one entry per checked item, each "do cardápio" (prototype Diario, `registrarPlanejado` and `trocarItem`; the
// web's `PlannedMealSheet`).

/// One tap on "Registrar tudo": what it logs, for whom and on which day, whatever the screen shows when it ends.
@MainActor
final class PlannedTrip {
    let day: DiaryModel.Day, meal: Meal, picks: [DiaryModel.PlannedPick]
    /// What is checked against the restrictions.
    let items: [ItemToLog]
    let signOuts: Int
    var sent = false, left = false
    var entryIds: [String] = []
    /// Of the only item.
    var name: String? { picks.count == 1 ? picks[0].name : nil }
    init(_ day: DiaryModel.Day, _ meal: Meal, _ picks: [DiaryModel.PlannedPick], items: [ItemToLog], signOuts: Int) {
        self.day = day; self.meal = meal; self.picks = picks; self.items = items; self.signOuts = signOuts
    }
}

/// State of the sheet "Registrar <refeição>": its lines and the search of "Trocar".
@Observable @MainActor
public final class PlannedLog {
    /// What the member ate in place of the planned item: the measures it is logged in and the kcal of one of each.
    public struct Swap: Equatable, Sendable {
        public let kind: ItemKind, id: String, name: String, liquid: Bool, measures: [Measure], kcalPer: [String: Double]
    }

    public struct Line: Equatable, Sendable, Identifiable {
        public let id: Int
        public let plan: PlannedMeal
        public var checked = true
        public var quantity: String
        public var measureId: String
        public var swap: Swap?
        /// The ingredients as the member changes them, and as they came; nil without the list (RN-ALI-DIARIO-022).
        public var dish: Dish?
        public var start: Dish?
        public var name: String { swap?.name ?? plan.recipeName }
    }

    public static let serving = "serving"

    public let meal: Meal
    public var lines: [Line]
    /// The line whose "Trocar" search is open.
    public var swapping: Int?
    /// The line whose measure is being chosen.
    public var picking: Int?
    public private(set) var submitted = false
    public private(set) var text = ""
    public private(set) var foods: [FoodSummary] = []
    public private(set) var recipes: [RecipeHit] = []
    let diary: DiaryModel
    private var searchTask: Task<Void, Never>?

    public init(diary: DiaryModel, meal: Meal, plans: [PlannedMeal]) {
        self.diary = diary; self.meal = meal
        lines = plans.flatMap(\.lines).enumerated().map { i, plan in
            Line(id: i, plan: plan, quantity: Self.typed(plan), measureId: Self.measure(plan))
        }
        for i in lines.indices {
            let plan = lines[i].plan
            lines[i].start = plan.ingredients.map { Dish(portion: plan.portion, ingredients: $0) }
            lines[i].dish = lines[i].start
        }
    }

    /// An item of a meal with several is in its own measure; anything else, in servings.
    private static func measure(_ plan: PlannedMeal) -> String { plan.itemId == nil ? serving : plan.serving?.measureName ?? serving }
    private static func typed(_ plan: PlannedMeal) -> String {
        plan.itemId == nil ? Fmt.num(plan.portion, 2) : Fmt.typed(FoodUnits.typedQuantity(plan.portion, measure(plan)))
    }

    public var chosen: [Line] { lines.filter(\.checked) }

    func kcalPerUnit(_ l: Line) -> Double {
        if let s = l.swap { return s.kcalPer[l.measureId] ?? 0 }
        return l.plan.portion > 0 ? l.plan.kcal / l.plan.portion : 0
    }
    /// The quantity of a line as kept: a swapped food typed in oz or fl oz goes back to g or mL (RN-ALI-ALIMENTO-011).
    /// An item of the menu that was not touched keeps the exact quantity of the menu.
    func qty(_ l: Line) -> Double? {
        if l.swap == nil, l.plan.itemId != nil, l.quantity == Self.typed(l.plan) { return l.plan.portion }
        return DiaryFmt.parseQuantity(l.quantity).flatMap { inServings(l) ? $0 : FoodUnits.storedQuantity($0, l.measureId) }
    }
    /// The planned recipe or food of a meal with one dish.
    private func inServings(_ l: Line) -> Bool { l.swap == nil && l.plan.itemId == nil }
    /// The ingredients in the quantity typed; while it cannot be read, as they were.
    func dish(_ l: Line) -> Dish? {
        guard let dish = l.dish, let q = qty(l) else { return l.dish }
        let measure = l.swap?.kind == .food ? l.swap?.measures.first { $0.measureId == l.measureId } : nil
        return dish.at(portion: q * (measure?.baseAmount ?? 1))
    }
    func values(_ l: Line) -> Macros {
        guard let q = qty(l) else { return .zero }
        return dish(l)?.values ?? Macros(kcalPerUnit(l) * q, 0, 0, 0)
    }
    func lineKcal(_ l: Line) -> Double { values(l).kcal }
    /// The day with what is checked, while a dish has bars to move: what is left of it changes with them (RF-ALI-DIARIO-019 C01).
    var dayTotals: Macros? {
        guard let diary = diary.day?.diary.value, chosen.contains(where: { $0.dish?.hasFlexible == true }) else { return nil }
        return chosen.reduce(diary.totals) { $0.with(values($1)) }
    }
    /// What the menu has of each ingredient, for the note of the bars; not of what came in its place.
    func planned(_ l: Line) -> PlannedDish? {
        guard l.swap == nil, let start = l.start, let day = diary.day else { return nil }
        return PlannedDish(dish: start, memberName: day.isSelf ? nil : day.memberName)
    }
    /// The list of the other ingredients is open from the start (the capture tests).
    var othersOpen = false
    /// RN-ALI-DIARIO-020: the planned recipe takes 0.25 to 3 servings in steps of 0.25; a swapped item any valid quantity.
    func invalid(_ l: Line) -> Bool {
        let q = qty(l)
        return inServings(l) ? !PlannedSwap.validServings(q) : q == nil
    }
    func error(_ l: Line) -> String? {
        guard submitted, l.checked, invalid(l) else { return nil }
        return inServings(l) ? T.diaryServingsInvalid : FoodUnits.quantityError(l.quantity)
    }

    /// RN-ALI-DIARIO-020: the new item comes with the quantity that keeps the calories of the one it replaces.
    public func pick(_ i: Int, _ swap: Swap, measureId: String, dish: Dish? = nil) {
        guard lines.indices.contains(i) else { return }
        setQuantity(i, keeping: lineKcal(lines[i]), swap, measureId)
        lines[i].swap = swap; lines[i].checked = true; lines[i].dish = dish; lines[i].start = dish
        swapping = nil
    }

    /// The same amount in another measure: what was changed in the ingredients stays.
    func setMeasure(_ i: Int, _ measureId: String) {
        guard lines.indices.contains(i), let swap = lines[i].swap else { return }
        setQuantity(i, keeping: kcalPerUnit(lines[i]) * (qty(lines[i]) ?? 0), swap, measureId)
    }

    private func setQuantity(_ i: Int, keeping kcal: Double, _ swap: Swap, _ measureId: String) {
        let fallback: Double = measureId == "gram" || measureId == "milliliter" ? 100 : 1
        let q = PlannedSwap.quantity(previousKcal: kcal, kcalPerUnit: swap.kcalPer[measureId] ?? 0, step: PlannedSwap.step(measureId), fallback: fallback)
        lines[i].measureId = measureId; lines[i].quantity = Fmt.typed(FoodUnits.typedQuantity(q, measureId))
    }

    public func pickFood(_ i: Int, _ hit: FoodSummary) async {
        guard let d = diary.day else { return }
        var food: FoodDetail?
        guard await diary.run({ food = try await diary.useCases.food(d.context, hit.foodId) }), let food else { return }
        let measures = DiaryFmt.recordableMeasures(food)
        let kcalPer = Dictionary(measures.map { ($0.measureId, food.per100.kcal * $0.baseAmount / 100) }, uniquingKeysWith: { a, _ in a })
        let measureId = food.defaultMeasureId.flatMap { id in measures.first { $0.measureId == id }?.measureId } ?? measures.first?.measureId
            ?? (food.liquid ? "milliliter" : "gram")
        pick(i, Swap(kind: .food, id: food.foodId, name: food.name, liquid: food.liquid, measures: measures, kcalPer: kcalPer), measureId: measureId,
             dish: Dish(food: food))
    }

    public func pickRecipe(_ i: Int, _ r: RecipeHit) async {
        guard let d = diary.day else { return }
        // The search does not bring the ingredients.
        var recipe: RecipeHit?
        guard await diary.run({ recipe = try await diary.useCases.recipe(d.context, r.recipeId) }), let recipe else { return }
        pick(i, Swap(kind: .recipe, id: r.recipeId, name: r.name, liquid: false, measures: [], kcalPer: [Self.serving: r.perServing.kcal]), measureId: Self.serving,
             dish: Dish(recipe: recipe))
    }

    /// The search of "Trocar": family recipes first, then foods of the catalog, as "Adicionar alimento" (RF-ALI-DIARIO-005).
    public func setText(_ next: String) {
        text = next
        searchTask?.cancel()
        searchTask = Task { [weak self] in
            try? await Task.sleep(for: .milliseconds(250))
            guard !Task.isCancelled else { return }
            await self?.search(next)
        }
    }

    public func search(_ value: String) async {
        guard let d = diary.day else { return }
        text = value
        let uc = diary.useCases
        async let r = (try? await uc.searchRecipes(d.context, text: value)) ?? []
        async let f = FoodsUseCases.searchText(value).isEmpty ? [] : ((try? await uc.search(d.context, text: value, category: nil))?.items ?? [])
        let (recipes, foods) = await (r, f)
        guard text == value else { return }
        self.recipes = recipes; self.foods = foods
    }

    /// The lines "Registrar tudo" asked about: an answer about others is late.
    private var asking: (id: Int, lines: [Line])?
    /// What "Registrar tudo" is logging, or about to.
    private var trip: PlannedTrip?
    private var asks = 0
    /// "Registrar tudo" is waiting for the items and the restrictions of what is on screen now.
    public var checking: Bool { asking?.lines == lines && swapping == nil && picking == nil }
    /// While it reads, the sheet closes without asking: what was there at the tap goes to the diary (RN-ALI-DIARIO-024).
    var unsaved: Bool? { checking ? false : nil }
    /// "Registrar tudo" goes on without the sheet, which does not wait open for the person to log it again.
    public private(set) var left = false
    /// What is checked conflicts with the member's restrictions: "Registrar tudo" asks first.
    public private(set) var warning: RestrictionWarning?

    /// "Registrar tudo" (RF-ALI-DIARIO-006 C07): logs, or asks once about everything that conflicts. What fails to be read is not
    /// logged, and the sheet says so. Whether it logged.
    public func askToLogAll() async -> Bool {
        submitted = true
        guard !diary.busy, !checking, !chosen.isEmpty, !chosen.contains(where: invalid), let d = diary.day else { return false }
        diary.clearError()
        asks += 1
        let mine = asks
        asking = (mine, lines)
        let t = newTrip(d)
        trip = t
        do {
            let found = try await diary.useCases.restrictionWarning(d.context, member: d.memberId, memberName: d.memberName, items: t.items)
            guard answered(mine) else { return false }
            if let found { warning = found; return false }
        } catch {
            guard answered(mine) else { return false }
            diary.error = ActionError(error)
            return false
        }
        return await log(t)
    }

    private func newTrip(_ d: DiaryModel.Day) -> PlannedTrip {
        PlannedTrip(d, meal, picks, items: chosen.map { l in
            l.swap.map { ItemToLog(kind: $0.kind, id: $0.id, name: $0.name) }
                ?? ItemToLog(kind: l.plan.serving == nil ? .recipe : .food, id: l.plan.recipeId, name: l.name, menuCopy: (l.plan.ingredients ?? []).map(\.foodId))
        }, signOuts: diary.changes.signOuts)
    }

    private func log(_ t: PlannedTrip) async -> Bool {
        trip = t
        defer { if trip === t { trip = nil } }
        return await diary.logPlanned(t)
    }

    /// The sheet was closed or its screen left: what "Registrar tudo" had begun goes on by itself (RN-ALI-DIARIO-024). With the
    /// warning open, or something changed since the tap, there is nothing to go on with.
    public func leave() {
        // The question covers the screen without leaving it.
        guard warning == nil else { return }
        let reading = checking
        cancelLog()
        guard let t = trip else { return }
        trip = nil
        if t.sent || reading { left = true; diary.leave(t) }
    }

    /// The answer to `ask` is about what is on screen. A late one also ends the question: the lines may come back to what was
    /// asked, and nobody would answer again.
    private func answered(_ ask: Int) -> Bool {
        guard asking?.id == ask else { return false }
        let current = checking
        asking = nil
        return current
    }

    /// "Trocar": what "Registrar tudo" was still asking about is dropped, so it does not log when the person comes back.
    public func openSwap(_ i: Int) {
        diary.clearError()
        cancelLog()
        swapping = i
    }

    /// The measure of what was swapped in: the same as "Trocar". A planned recipe is logged only in servings.
    public func openMeasures(_ i: Int) {
        guard lines[i].swap?.kind == .food else { return }
        cancelLog()
        picking = i
    }

    /// "Cancelar" of the warning, the sheet was closed or a choice opened over it: nothing is logged and the lines stay as they are.
    public func cancelLog() { asking = nil; warning = nil }

    /// Logs what is checked: nothing when no line is checked or one is invalid (the fields say why).
    public func logAll() async -> Bool {
        submitted = true
        guard !chosen.isEmpty, !chosen.contains(where: invalid), let d = diary.day else { return false }
        return await log(newTrip(d))
    }

    private var picks: [DiaryModel.PlannedPick] {
        chosen.map { l in
            let q = qty(l) ?? l.plan.portion
            let replacement: PlannedReplacement? = l.swap.map { s in
                s.kind == .food ? .food(foodId: s.id, measureId: l.measureId, quantity: q) : .recipe(recipeId: s.id, servings: q)
            }
            return DiaryModel.PlannedPick(servings: replacement == nil && q != l.plan.portion ? q : nil, replacement: replacement,
                                          name: l.name, amount: amount(l, q),
                                          ingredientAmounts: dish(l).flatMap { dish in l.start.map { dish.settled.changes(from: $0) } } ?? [],
                                          itemId: l.plan.itemId)
        }
    }

    private func amount(_ l: Line, _ q: Double) -> String {
        guard let s = l.swap else { return DiaryFmt.plannedPortion(q, l.plan.serving) }
        guard s.kind == .food else { return DiaryFmt.plannedPortion(q) }
        if let plain = FoodUnits.plainBase(l.measureId) { return Fmt.amount(q, plain) }
        let m = s.measures.first { $0.measureId == l.measureId }
        return "\(Fmt.num(q, 2)) \(m.map { DiaryFmt.measureLabel($0.name ?? $0.kind, q) } ?? "")".trimmingCharacters(in: .whitespaces)
    }

    /// The measure as the prototype's select shows it ("escumadeira", "gramas"), without the amount of the edit screen.
    func measureOptions(_ l: Line) -> [(id: String, name: String)] {
        if l.swap == nil, l.plan.itemId != nil, FoodUnits.plainBase(l.measureId) != nil {
            return [(id: l.measureId, name: DiaryFmt.measureOption(Measure(l.measureId, kind: l.measureId, name: nil, baseAmount: 1), liquid: false))]
        }
        guard let s = l.swap, s.kind == .food else { return [(id: l.measureId, name: DiaryFmt.plannedUnit(l.swap == nil ? l.plan.serving : nil))] }
        return s.measures.map { m in
            (id: m.measureId, name: m.measureId == "gram" || m.measureId == "milliliter" ? DiaryFmt.measureOption(m, liquid: s.liquid)
                : DiaryFmt.measureLabel(m.name ?? m.kind, 1))
        }
    }
}

/// The sheet "Registrar <refeição>" and, inside it, the search of "Trocar".
struct PlannedMealSheet: View {
    @Bindable var log: PlannedLog
    let close: () -> Void

    var body: some View {
        if let i = log.swapping, log.lines.indices.contains(i) {
            swapSearch(i)
        } else if let i = log.picking, log.lines.indices.contains(i), log.lines[i].swap != nil {
            PickerSheet(label: T.nutritionMeasure, value: log.lines[i].measureId, options: log.measureOptions(log.lines[i]),
                        pick: { log.setMeasure(i, $0) }, nested: true, close: { log.picking = nil })
        } else {
            MfpContainedSheet(T.diaryPlannedSheetTitle(Fmt.lower(DiaryFmt.mealName(log.meal))), closeLabel: T.commonClose, busy: log.diary.busy, unsaved: log.unsaved,
                              onDismiss: { log.leave(); close() }) {
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    if let totals = log.dayTotals { DaySummaryCompact(targets: log.diary.day?.diary.value?.targets, totals: totals, inSheet: true) }
                    if let e = log.diary.error { MfpBanner(commandErrorText(e), tone: .danger) }
                    ForEach($log.lines) { $line in lineView($line) }
                    // Inside the sheet's content, under the items, as the prototype (not in a dock).
                    MfpButton(T.diaryLogAll, busy: log.diary.busy || log.checking) { Task { if await log.askToLogAll() { close() } } }
                        .disabled(log.chosen.isEmpty)
                }
                // The prototype's 36 pt from the edge for the items and the button (sheet body plus the list's inset), 16 pt below
                // the title: the sheet leaves the first 8.
                .padding(.horizontal, MfpSpace.s4 + MfpSpace.s5).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s4)
            }
            .mfpDialog(isPresented: Binding(get: { log.warning != nil }, set: { if !$0 { log.cancelLog() } })) {
                if let warning = log.warning {
                    RestrictionDialog(warning: warning, onCancel: { log.cancelLog() },
                                      onLog: { log.cancelLog(); Task { if await log.logAll() { close() } } })
                }
            }
        }
    }

    @ViewBuilder private func lineView(_ line: Binding<PlannedLog.Line>) -> some View {
        let l = line.wrappedValue
        let total = DiaryFmt.kcal(log.lineKcal(l))
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            MfpCheckbox(l.name, isOn: line.checked,
                        description: l.swap != nil ? T.diaryInsteadOf(l.plan.recipeName, total) : T.diaryFromMenuItem(total))
            if l.checked {
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    MfpQuantityRow { width in
                        MfpField(T.diaryQuantity, text: line.quantity, error: log.error(l), kind: .decimal)
                            .frame(width: width)
                        PickerField(label: T.nutritionMeasure, value: l.measureId, options: log.measureOptions(l), chevron: false) { log.openMeasures(l.id) }
                    }
                    if l.swap != nil { Note(T.diarySwapSuggested) }
                    if let dish = log.dish(l) {
                        DishIngredients(dish: dish, inSheet: true, planned: log.planned(l), open: log.othersOpen) { line.wrappedValue.dish = $0 }
                            // Another item in the line starts closed, with nothing refused.
                            .id(l.swap?.id ?? l.plan.recipeId)
                    }
                    MfpButton(T.diarySwap, variant: .text, size: .small, glyph: FoodGlyph.swap, fullWidth: false) { log.openSwap(l.id) }
                        .accessibilityLabel(T.diarySwapFor(l.name))
                        .frame(maxWidth: .infinity)
                }
            }
        }
    }

    private func swapSearch(_ i: Int) -> some View {
        MfpContainedSheet(T.diarySwapFor(log.lines[i].name), closeLabel: T.commonBack, nested: true, onDismiss: { log.swapping = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                MfpSearchField(T.addFoodSearchPlaceholder, text: Binding(get: { log.text }, set: { log.setText($0) }), placeholder: T.addFoodSearchPlaceholder)
                if let e = log.diary.error { MfpBanner(commandErrorText(e), tone: .danger) }
                ForEach(log.recipes) { r in
                    TapRow(title: r.name, meta: "\(DiaryFmt.plannedPortion(1)) · \(DiaryFmt.kcal(r.perServing.kcal)) kcal") { Task { await log.pickRecipe(i, r) } }
                }
                ForEach(log.foods) { f in
                    TapRow(title: f.name, meta: foodMeta(f)) { Task { await log.pickFood(i, f) } }
                }
            }
            .padding(.horizontal, MfpSpace.s4)
        }
    }
}
