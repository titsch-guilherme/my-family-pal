import MFPCommon
import MFPDesignSystem
import SwiftUI

// The ingredients of a dish while it is logged or edited (RF-ALI-DIARIO-019, RN-ALI-DIARIO-022; prototypes Diario
// `registrarFlexivel`, `registrarOutros`, `editarFlexivel` and AdicionarAlimento `receitaFlexivel`): a bar for each
// flexible one and, closed, the list of the others to take out or change. It changes only the entry. The web's
// `dish-ingredients.tsx`.

/// The day in one line, "Restam 953 kcal"; without a target, only what was eaten (RF-ALI-DIARIO-014 C05).
struct DaySummaryCompact: View {
    let targets: Targets?
    let totals: Macros
    var inSheet = false

    var body: some View {
        inSheet ? summary.inSheet() : summary
    }

    private var summary: MfpEnergySummaryCompact {
        let n = DiaryFmt.summaryNumbers(targets, totals)
        if let target = n.target {
            let remaining = n.remaining ?? 0
            let word = n.over ? T.diaryAbove : T.diaryRemaining
            return MfpEnergySummaryCompact(
                label: T.diaryDaySummary,
                progress: target > 0 ? n.consumed / target : 0,
                main: AttributedString("\(word) ") + MfpEnergySummaryCompact.strong(n.over ? "+\(DiaryFmt.kcal(-remaining))" : DiaryFmt.kcal(remaining))
                    + AttributedString(" kcal"),
                ringLabel: T.diaryConsumedOf(DiaryFmt.kcal(n.consumed), DiaryFmt.kcal(target)),
                sub: T.diaryKcalOf(DiaryFmt.kcal(n.consumed), DiaryFmt.kcal(target)),
                over: n.over,
                macros: DiaryFmt.macroLines(targets, totals).map { m in
                    MfpEnergyMacro(m.kind, label: m.label, text: "", percent: m.percent,
                                   description: T.diaryMacroOf(m.label, DiaryFmt.kcal(m.consumed), DiaryFmt.kcal(m.target)), short: String(m.label.prefix(1)))
                }
            )
        } else {
            return MfpEnergySummaryCompact(label: T.diaryDaySummary, progress: 0,
                                           main: AttributedString("\(T.diaryConsumed) ") + MfpEnergySummaryCompact.strong(DiaryFmt.kcal(n.consumed)) + AttributedString(" kcal"))
        }
    }
}

extension Macros {
    /// The day as it will be: with what is being logged, and without what the entry had before.
    func with(_ added: Macros, without before: Macros = .zero) -> Macros {
        let m = self + added + before * -1
        return Macros(max(0, m.kcal), max(0, m.proteinG), max(0, m.carbsG), max(0, m.fatG))
    }
}

/// What the menu has for the member, for the note of the bar; `memberName` is nil in the person's own diary.
struct PlannedDish: Equatable {
    let dish: Dish
    let memberName: String?

    init(dish: Dish, memberName: String?) { self.dish = dish; self.memberName = memberName }

    /// Of an entry that came from the menu: the same dish in the same meal of the day. A food of the menu is counted in its own
    /// serving, not in the entry's measure, and has no line (prototype Diario `editarFlexivel`).
    init?(_ entry: DiaryEntry, in diary: FoodDiary?, memberName: String?) {
        guard entry.fromMenu, let plan = diary?.plannedMeals.flatMap(\.lines).first(where: { $0.meal == entry.meal && $0.recipeId == entry.sourceId && $0.serving == nil }),
              let ingredients = plan.ingredients else { return nil }
        self.init(dish: Dish(portion: plan.portion, ingredients: ingredients), memberName: memberName)
    }
}

/// What the bar of a flexible ingredient says.
struct IngredientBarTexts: Equatable {
    let unit: String, valueText: String, numberLabel: String, reference: String, effect: String
    /// "No cardápio para você: 80 g", only when the menu does not have the recipe's amount.
    let note: String?

    init(_ i: DishIngredient, portion: Double, planned: PlannedDish?) {
        let mark = DiaryFmt.ingredientText(i.recipeAmount, i)
        unit = DiaryFmt.ingredientUnit(i.amount, i)
        valueText = T.menuBarValue(DiaryFmt.ingredientText(i.amount, i), mark)
        numberLabel = T.menuFoodInUnit(i.name, DiaryFmt.ingredientUnitName(i))
        reference = T.menuInRecipe(mark)
        effect = i.amount > 0 ? T.menuKcalAmount(DiaryFmt.kcal(i.values.kcal)) : T.menuNotIncluded
        let menu = planned?.dish.at(portion: portion).ingredients.first { $0.foodId == i.foodId }
        note = menu.flatMap { m in
            guard m.isChanged else { return nil }
            let amount = DiaryFmt.ingredientText(m.amount, i)
            return planned?.memberName.map { T.diaryPlannedForMember($0, amount) } ?? T.diaryPlannedForYou(amount)
        }
    }
}

/// A change in the ingredients, and where the last one was about to leave the dish, which it cannot (RN-ALI-DIARIO-022).
struct DishEditing: Equatable {
    enum Part { case bars, others }
    private(set) var refused: Part?
    /// Counts "Voltar à receita": the fields start over, or one left with a zero would take its ingredient out again.
    private(set) var resets = 0

    /// The dish with this amount; nil, with the explanation on, when nothing would be left in it.
    mutating func change(_ dish: Dish, _ part: Part, _ foodId: String, _ amount: Double) -> Dish? {
        let next = dish.with([IngredientAmount(foodId: foodId, amount: amount)])
        refused = next == nil ? part : nil
        return next
    }

    mutating func reset() { refused = nil; resets += 1 }

    static func refusal(inSheet: Bool) -> String { inSheet ? T.diaryUncheckDishInstead : T.diaryKeepOneIngredient }

    /// What a typed amount does. Zero takes the ingredient out only when the field is left: it may be the start of "0,5".
    static func typed(_ text: String, _ ingredient: DishIngredient, leaving: Bool) -> Double? {
        guard let amount = DiaryFmt.typedIngredient(text, ingredient) else { return nil }
        return (amount == 0) == leaving ? amount : nil
    }
}

struct DishIngredients: View {
    let dish: Dish
    /// In the sheet, one after the other; on a page, a panel for the bars and one for the others.
    var inSheet = false
    var planned: PlannedDish?
    let onChange: (Dish) -> Void
    @State private var open: Bool
    @State private var editing = DishEditing()

    /// `open`: the others are listed from the start (the capture tests).
    init(dish: Dish, inSheet: Bool = false, planned: PlannedDish? = nil, open: Bool = false, onChange: @escaping (Dish) -> Void) {
        self.dish = dish; self.inSheet = inSheet; self.planned = planned; self.onChange = onChange
        _open = State(initialValue: open)
    }

    var body: some View {
        let others = dish.ingredients.filter { !$0.flexible }
        if inSheet {
            if dish.hasFlexible { VStack(alignment: .leading, spacing: MfpSpace.s3) { bars } }
            if !others.isEmpty { list(others) }
        } else {
            if dish.hasFlexible {
                Panel {
                    PanelHeading(T.menuFlexibleIngredients)
                    // `.mfp-nutri-bars`: 16 pt between the bars.
                    VStack(alignment: .leading, spacing: MfpSpace.s4) { bars }.padding(.top, MfpSpace.s1)
                }
            }
            if !others.isEmpty { Panel { list(others) } }
        }
    }

    private func change(_ part: DishEditing.Part, _ foodId: String, _ amount: Double) {
        if let next = editing.change(dish, part, foodId, amount) {
            onChange(next)
        } else {
            leaving(nil)
            AccessibilityNotification.Announcement(refusal).post()
        }
    }

    private func leaving(_ foodId: String?) { if dish.leaving != foodId { onChange(dish.leaving(foodId)) } }

    private var refusal: String { DishEditing.refusal(inSheet: inSheet) }

    @ViewBuilder private var bars: some View {
        ForEach(dish.ingredients.filter(\.flexible)) { i in
            let t = IngredientBarTexts(i, portion: dish.portion, planned: planned)
            MfpSlider(i.name, value: i.amount, scale: DiaryFmt.ingredientBar(i), valueText: t.valueText, format: { DiaryFmt.ingredientNumber($0, i) },
                      parse: { DiaryFmt.typedIngredient($0, i) }, unit: t.unit, numberLabel: t.numberLabel, reference: t.reference, effect: t.effect,
                      note: t.note) { change(.bars, i.foodId, $0) }
        }
        if editing.refused == .bars { Note(refusal) }
    }

    private func list(_ others: [DishIngredient]) -> some View {
        let changes = DiaryFmt.ingredientChanges(others)
        return VStack(alignment: .leading, spacing: MfpSpace.s2) {
            DisclosureGroup(isExpanded: $open) {
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    VStack(spacing: 0) { ForEach(others) { row($0) } }
                    Note(T.diaryOnlyThisEntry)
                }
                .padding(.top, MfpSpace.s2)
            } label: {
                VStack(alignment: .leading, spacing: 2) {
                    Text(dish.hasFlexible ? T.diaryOtherIngredients : T.recipesIngredients).font(MfpFont.sans(15, .subheadline, .bold))
                        .foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.35, size: 15)
                    Note(changes ?? T.diaryIngredientMissing)
                }
            }
            .disclosureGroupStyle(OthersStyle())
            if editing.refused == .others { Note(refusal) }
            if changes != nil {
                MfpButton(T.diaryBackToRecipe, variant: .text, size: .small, fullWidth: false) { editing.reset(); onChange(dish.backToRecipe) }
                    .padding(.leading, -12)
            }
        }
    }

    private func row(_ i: DishIngredient) -> some View {
        HStack(spacing: MfpSpace.s3) {
            MfpCheckbox(i.name, isOn: Binding(get: { i.isEaten }, set: { change(.others, i.foodId, $0 ? i.recipeAmount : 0) }),
                        description: i.isEaten ? T.menuKcalAmount(DiaryFmt.kcal(i.values.kcal)) : T.diaryNotUsed)
                .disabled(i.recipeAmount == 0)
            if i.isEaten, i.recipeAmount > 0 {
                AmountField(ingredient: i, onAmount: { change(.others, i.foodId, $0) }, onZero: { leaving($0 ? i.foodId : nil) }).id(editing.resets)
            }
        }
        .frame(minHeight: 52)
        .padding(.top, 1)
        .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
    }
}

/// `.mfp-nutri-others__head`: the name and what changed, 48 pt, with a chevron that turns.
private struct OthersStyle: DisclosureGroupStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.16)) { configuration.isExpanded.toggle() }
            } label: {
                HStack(spacing: MfpSpace.s3) {
                    configuration.label.multilineTextAlignment(.leading).frame(maxWidth: .infinity, alignment: .leading)
                    MfpStrokeIcon("M6 9l6 6 6-6", size: 20).foregroundStyle(MfpColor.textPrimary)
                        .rotationEffect(.degrees(configuration.isExpanded ? 180 : 0))
                        .accessibilityHidden(true)
                }
                .padding(.vertical, MfpSpace.s1)
                .frame(minHeight: 48)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            if configuration.isExpanded { configuration.content }
        }
    }
}

/// Zero takes the ingredient out only when the field loses the focus or the dish is saved: it may be the start of "0,5".
private struct AmountField: View {
    let ingredient: DishIngredient
    let onAmount: (Double) -> Void
    /// Whether the field now says zero, not left yet.
    let onZero: (Bool) -> Void
    @State private var draft: String?
    @State private var selection: TextSelection?
    @FocusState private var typing: Bool

    var body: some View {
        MfpAmountInput(T.diaryAmountOfIngredient(DiaryFmt.lowerFirst(ingredient.name)), text: text, selection: $selection, typing: $typing,
                       unit: DiaryFmt.ingredientUnit(ingredient.amount, ingredient))
            .onChange(of: typing) { _, now in
                if now {
                    let shown = DiaryFmt.ingredientNumber(ingredient.amount, ingredient)
                    selection = TextSelection(range: shown.startIndex..<shown.endIndex)
                } else {
                    let left = draft
                    draft = nil
                    if let amount = left.flatMap({ DishEditing.typed($0, ingredient, leaving: true) }) { onAmount(amount) }
                }
            }
    }

    private var text: Binding<String> {
        Binding {
            draft ?? DiaryFmt.ingredientNumber(ingredient.amount, ingredient)
        } set: { typed in
            // The field also writes back what it was given: only a change counts.
            guard typed != draft ?? DiaryFmt.ingredientNumber(ingredient.amount, ingredient) else { return }
            draft = typed
            if let amount = DishEditing.typed(typed, ingredient, leaving: false) { onAmount(amount) } else { onZero(DishEditing.typed(typed, ingredient, leaving: true) != nil) }
        }
    }
}
