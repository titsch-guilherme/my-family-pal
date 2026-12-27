import MFPCommon
import MFPDesignSystem
import Observation
import SwiftUI

// "Comi o planejado" (RF-ALI-DIARIO-006, RN-ALI-DIARIO-007, -020, DEC-526): the sheet "Registrar <refeição>" lists each
// item of the planned meal, checked, with the member's portion. The member unchecks what they did not eat, changes the
// quantity or swaps an item for another food or recipe, with the quantity that keeps the calories, and "Registrar tudo"
// logs one entry per checked item, each "do cardápio" (prototype Diario, `registrarPlanejado` and `trocarItem`; the
// web's `PlannedMealSheet`).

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
        public var name: String { swap?.name ?? plan.recipeName }
    }

    public static let serving = "serving"

    public let meal: Meal
    public var lines: [Line]
    /// The line whose "Trocar" search is open.
    public var swapping: Int?
    public private(set) var submitted = false
    public private(set) var text = ""
    public private(set) var foods: [FoodSummary] = []
    public private(set) var recipes: [RecipeHit] = []
    let diary: DiaryModel
    private var searchTask: Task<Void, Never>?

    public init(diary: DiaryModel, meal: Meal, plans: [PlannedMeal]) {
        self.diary = diary; self.meal = meal
        lines = plans.enumerated().map { Line(id: $0.offset, plan: $0.element, quantity: Fmt.num($0.element.portion, 2), measureId: Self.serving) }
    }

    public var chosen: [Line] { lines.filter(\.checked) }

    func kcalPerUnit(_ l: Line) -> Double {
        if let s = l.swap { return s.kcalPer[l.measureId] ?? 0 }
        return l.plan.portion > 0 ? l.plan.kcal / l.plan.portion : 0
    }
    /// The quantity of a line as kept: a swapped food typed in oz or fl oz goes back to g or mL (RN-ALI-ALIMENTO-011).
    func qty(_ l: Line) -> Double? { DiaryFmt.parseQuantity(l.quantity).flatMap { l.swap != nil ? FoodUnits.storedQuantity($0, l.measureId) : $0 } }
    func lineKcal(_ l: Line) -> Double { kcalPerUnit(l) * (qty(l) ?? 0) }
    /// RN-ALI-DIARIO-020: the planned recipe takes 0.25 to 3 servings in steps of 0.25; a swapped item any valid quantity.
    func invalid(_ l: Line) -> Bool {
        let q = qty(l)
        return l.swap == nil ? !PlannedSwap.validServings(q) : q == nil
    }
    func error(_ l: Line) -> String? {
        guard submitted, l.checked, invalid(l) else { return nil }
        return l.swap == nil ? T.diaryServingsInvalid : T.addFoodQuantityInvalid
    }

    /// RN-ALI-DIARIO-020: the new item comes with the quantity that keeps the calories of the one it replaces.
    public func pick(_ i: Int, _ swap: Swap, measureId: String) {
        guard lines.indices.contains(i) else { return }
        let previous = lineKcal(lines[i])
        let fallback: Double = measureId == "gram" || measureId == "milliliter" ? 100 : 1
        let q = PlannedSwap.quantity(previousKcal: previous, kcalPerUnit: swap.kcalPer[measureId] ?? 0, step: PlannedSwap.step(measureId), fallback: fallback)
        lines[i].swap = swap; lines[i].measureId = measureId; lines[i].quantity = Fmt.typed(FoodUnits.typedQuantity(q, measureId)); lines[i].checked = true
        swapping = nil
    }

    public func pickFood(_ i: Int, _ hit: FoodSummary) async {
        guard let d = diary.day else { return }
        var food: FoodDetail?
        guard await diary.run({ food = try await diary.useCases.food(d.context, hit.foodId) }), let food else { return }
        let measures = DiaryFmt.recordableMeasures(food)
        let kcalPer = Dictionary(measures.map { ($0.measureId, food.per100.kcal * $0.baseAmount / 100) }, uniquingKeysWith: { a, _ in a })
        let measureId = food.defaultMeasureId.flatMap { id in measures.first { $0.measureId == id }?.measureId } ?? measures.first?.measureId
            ?? (food.liquid ? "milliliter" : "gram")
        pick(i, Swap(kind: .food, id: food.foodId, name: food.name, liquid: food.liquid, measures: measures, kcalPer: kcalPer), measureId: measureId)
    }

    public func pickRecipe(_ i: Int, _ r: RecipeHit) {
        pick(i, Swap(kind: .recipe, id: r.recipeId, name: r.name, liquid: false, measures: [], kcalPer: [Self.serving: r.perServing.kcal]), measureId: Self.serving)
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

    /// "Registrar tudo": nothing when no line is checked or one is invalid (the fields say why).
    public func logAll() async -> Bool {
        submitted = true
        guard !chosen.isEmpty, !chosen.contains(where: invalid) else { return false }
        let picks = chosen.map { l -> DiaryModel.PlannedPick in
            let q = qty(l) ?? l.plan.portion
            let replacement: PlannedReplacement? = l.swap.map { s in
                s.kind == .food ? .food(foodId: s.id, measureId: l.measureId, quantity: q) : .recipe(recipeId: s.id, servings: q)
            }
            return DiaryModel.PlannedPick(servings: replacement == nil && q != l.plan.portion ? q : nil, replacement: replacement,
                                          name: l.name, amount: amount(l, q))
        }
        return await diary.logPlanned(meal, picks)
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
        guard let s = l.swap, s.kind == .food else { return [(id: Self.serving, name: DiaryFmt.plannedUnit(l.swap == nil ? l.plan.serving : nil))] }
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
    @State private var picking: Int?

    var body: some View {
        if let i = log.swapping, log.lines.indices.contains(i) {
            swapSearch(i)
        } else if let i = picking, log.lines.indices.contains(i), let s = log.lines[i].swap {
            PickerSheet(label: T.nutritionMeasure, value: log.lines[i].measureId, options: log.measureOptions(log.lines[i]),
                        pick: { log.pick(i, s, measureId: $0) }, nested: true, close: { picking = nil })
        } else {
            MfpContainedSheet(T.diaryPlannedSheetTitle(Fmt.lower(DiaryFmt.mealName(log.meal))), closeLabel: T.commonClose, busy: log.diary.busy,
                              onDismiss: close) {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    if let e = log.diary.error { MfpBanner(commandErrorText(e), tone: .danger) }
                    ForEach($log.lines) { $line in lineView($line) }
                    // Inside the sheet's content, under the items, as the prototype (not in a dock).
                    MfpButton(T.diaryLogAll, busy: log.diary.busy) { Task { if await log.logAll() { close() } } }
                        .disabled(log.chosen.isEmpty)
                }
                // The prototype's 36 pt from the edge for the items and the button (sheet body plus the list's inset).
                .padding(.horizontal, MfpSpace.s4 + MfpSpace.s5).padding(.bottom, MfpSpace.s4)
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
                    HStack(alignment: .top, spacing: MfpSpace.s3) {
                        MfpField(T.diaryQuantity, text: line.quantity, error: log.error(l), kind: .decimal)
                            .frame(width: 120)   // prototype `.sx-qty`: 120 pt, the measure takes the rest
                        PickerField(label: T.nutritionMeasure, value: l.measureId, options: log.measureOptions(l), chevron: false) {
                            if l.swap?.kind == .food { picking = l.id }
                        }
                    }
                    if l.swap != nil { Note(T.diarySwapSuggested) }
                    MfpButton(T.diarySwap, variant: .text, size: .small, glyph: FoodGlyph.swap, fullWidth: false) { log.swapping = l.id }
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
                ForEach(log.recipes) { r in
                    TapRow(title: r.name, meta: "\(DiaryFmt.plannedPortion(1)) · \(DiaryFmt.kcal(r.perServing.kcal)) kcal") { log.pickRecipe(i, r) }
                }
                ForEach(log.foods) { f in
                    TapRow(title: f.name, meta: foodMeta(f)) { Task { await log.pickFood(i, f) } }
                }
            }
            .padding(.horizontal, MfpSpace.s4)
        }
    }
}
