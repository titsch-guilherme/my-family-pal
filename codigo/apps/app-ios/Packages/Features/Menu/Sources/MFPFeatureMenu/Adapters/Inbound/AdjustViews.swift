import MFPDesignSystem
import SwiftUI

// The parts of "Ajustar refeição" (prototype Cardapio, states refeicao, refeicaoFlexivel and trocarReceita): who is being
// adjusted, the effect on that person's day and one bar for each thing that can change. RF-ALI-CARDAPIO-015.

struct PeopleChips: View {
    let context: MenuContext, selected: String
    let onSelect: (String) -> Void
    var body: some View {
        MfpCluster(spacing: MfpSpace.s2) {
            ForEach(context.members, id: \.memberId) { m in
                MfpChip(MFmt.memberName(context, m.memberId, me: context.memberId), selected: m.memberId == selected, check: false) { onSelect(m.memberId) } leading: {
                    MfpMiniAvatar(m.displayName, tone: toneOf(context, m.memberId))
                }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.menuAdjustFor)
    }
}

/// The day of who is being adjusted, before and after (RN-ALI-CARDAPIO-020 a).
struct DayImpactTexts: Equatable {
    struct MacroRow: Equatable { let kind: MfpMacroBar.Kind, short: String, name: String, percent: Int, coverage: CoverageRow.Macro, spoken: String }

    /// "Sábado, seu dia" or "Sábado, dia de Marina".
    let title: String
    /// Nil without a target of calories: `total` takes its place.
    let kcal: (progress: Double, over: Bool, label: String, left: String, ofTarget: String)?
    /// "1.940 kcal no dia".
    let total: String
    /// "Antes 1.948 kcal, agora 2.020 kcal (+72)", or how to see it.
    let change: String
    let changed: Bool
    let macros: [MacroRow]
    /// The bars beside the ring go in the order of the Diary: carbs, protein, fat.
    var bars: [MacroRow] { [MfpMacroBar.Kind.carbs, .protein, .fat].compactMap { kind in macros.first { $0.kind == kind } } }
    /// "Sem meta: só o total do dia.".
    let note: String?

    @MainActor init(_ s: MenuMealModel.State, _ a: MealAdjustment, date: MenuDay) {
        let before = a.before(s.memberId), now = a.now(s.memberId), targets = s.targets?[s.memberId]
        let day = MFmt.weekdayName(date), kcal = now.kcal.rounded(), was = before.kcal.rounded()
        title = s.memberId == s.context.memberId ? T.menuYourDay(day) : T.menuDayOfMember(day, s.member.displayName)
        total = T.menuDayTotalKcal(MFmt.kcal(kcal))
        changed = kcal != was
        change = kcal != was ? T.menuKcalChange(MFmt.kcal(was), MFmt.kcal(kcal), MFmt.signed(kcal - was)) : a.swapped ? T.menuSameKcal : T.menuDragToSee
        if let goal = targets?.kcal, goal > 0 {
            let left = goal - kcal
            self.kcal = (kcal / goal, left < 0, left < 0 ? T.diaryAbove : T.diaryRemaining, left < 0 ? "+\(MFmt.kcal(-left))" : MFmt.kcal(left),
                         T.diaryKcalOf(MFmt.kcal(kcal), MFmt.kcal(goal)))
        } else {
            self.kcal = nil
        }
        let rows: [(MfpMacroBar.Kind, String, String, Double, Double?, (String) -> String)] = [
            (.protein, String(T.nutritionProtein.prefix(1)), T.nutritionProtein, now.proteinG, targets?.proteinG, T.menuProteinCoverage),
            (.carbs, String(T.nutritionCarbs.prefix(1)), T.nutritionCarbs, now.carbsG, targets?.carbsG, T.menuCarbsCoverage),
            (.fat, String(T.nutritionFat.prefix(1)), T.nutritionFat, now.fatG, targets?.fatG, T.menuFatCoverage),
        ]
        macros = rows.compactMap { kind, short, name, value, target, coverage in
            guard let target, target > 0 else { return nil }
            let percent = Int((value / target * 100).rounded())
            return MacroRow(kind: kind, short: short, name: name, percent: percent,
                            coverage: .init(text: coverage(String(percent)), met: MenuRules.isMet(Double(percent))),
                            spoken: T.diaryMacroOf(name, MFmt.kcal(value), MFmt.kcal(target)))
        }
        // While the targets are read, nothing is said about not having one.
        note = s.targets != nil && targets == nil ? T.menuNoTargetTotal : nil
    }

    static func == (a: Self, b: Self) -> Bool {
        a.title == b.title && a.total == b.total && a.change == b.change && a.macros == b.macros && a.note == b.note
            && a.kcal.map { [$0.label, $0.left, $0.ofTarget] } == b.kcal.map { [$0.label, $0.left, $0.ofTarget] }
    }
}

struct DayImpact: View {
    let impact: DayImpactTexts

    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            Text(impact.title).font(MfpFont.sans(14, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            if let k = impact.kcal {
                MfpEnergySummaryCompact(label: T.menuDayImpact, progress: k.progress,
                                        main: AttributedString("\(k.label) ") + MfpEnergySummaryCompact.strong(k.left) + AttributedString(" kcal"),
                                        ringLabel: k.ofTarget, sub: k.ofTarget, over: k.over,
                                        macros: impact.bars.map { MfpEnergyMacro($0.kind, label: $0.name, text: $0.coverage.text, percent: $0.percent, description: $0.spoken, short: $0.short) })
                    .inCard()
            } else {
                DishTitle(impact.total)
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(impact.change).font(MfpFont.sans(13, .footnote, .bold)).monospacedDigit().foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                    .fixedSize(horizontal: false, vertical: true)
                if !impact.macros.isEmpty {
                    MfpCluster(spacing: MfpSpace.s3) {
                        ForEach(impact.macros, id: \.short) { m in
                            MetText(text: m.coverage.text, met: m.coverage.met).mfpLineHeight(1.4, size: 13)
                                .accessibilityElement(children: .ignore)
                                .accessibilityLabel(spokenMacros([m.coverage]))
                        }
                    }
                }
                // Without a target the prototype keeps an empty line of macros, and its gap.
                if let note = impact.note { Note(note).padding(.top, impact.macros.isEmpty ? 2 : 0) }
            }
        }
        .padding(MfpSpace.s3 + 1)  // 12 and the border
        .frame(maxWidth: .infinity, alignment: .leading)
        .background {
            RoundedRectangle(cornerRadius: MfpRadius.lg).fill(MfpColor.bgSurface).shadow(color: .black.opacity(0.12), radius: 4, y: 3)
        }
        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.menuDayImpact)
        // VoiceOver hears the end of the drag, not each step.
        .task(id: impact.change) {
            guard impact.changed else { return }
            try? await Task.sleep(for: .milliseconds(600))
            if !Task.isCancelled { AccessibilityNotification.Announcement(impact.change).post() }
        }
    }
}

/// `position: sticky; top: 0`: stays in sight at the top of the scroll while what comes after goes under it. With the
/// accessibility text sizes it would take the whole screen, and with the phone on its side it would cover the field being
/// typed (RN-APP-TELA-002, DIV-2446), so there it scrolls. The same with a keyboard that leaves no room for the field under
/// it, as on an iPad mini on its side (DIV-2613).
struct SticksToTop: ViewModifier {
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.verticalSizeClass) private var height
    func body(content: Content) -> some View {
        let sticks = !typeSize.isAccessibilitySize && height != .compact
        let keyboard = MfpKeyboard.shared.top
        content
            .visualEffect { view, geo in
                let y = geo.frame(in: .scrollView).minY
                return view.offset(y: sticks && Self.leavesRoom(under: geo.frame(in: .global).minY - y, cardHeight: geo.size.height, aboveKeyboard: keyboard) ? max(0, -y) : 0)
            }
            .zIndex(1)
    }

    /// Where the scroll starts on the screen, under the status and the top bars, the card and the bar of an amount with its
    /// number (130) have to fit above the keyboard.
    nonisolated static func leavesRoom(under top: CGFloat, cardHeight: CGFloat, aboveKeyboard space: CGFloat?) -> Bool {
        guard let space else { return true }
        return space >= top + cardHeight + 130
    }
}

/// What the bar of a flexible ingredient, or of an item of the meal, says (RN-ALI-CARDAPIO-020 b, -026 e).
struct AmountBarTexts: Equatable {
    let scale: MfpSliderScale
    let value: Double
    let unit: String, valueText: String, numberLabel: String, reference: String, note: String
    /// Nil in a menu from before the values of each ingredient were kept.
    let effect: String?

    /// `key` and `servings`: the ingredient in the portion, and how many servings of its dish the member has. What someone who
    /// joined later has is of the servings picked for the plate, not of what this member eats (DIV-2679).
    init(_ i: FlexibleIngredient, of dish: some PortionedDish, key: String, servings: Double, _ context: MenuContext, _ portion: Portion, portionFor: (String) -> Portion) {
        let amount = portion.amounts[key] ?? 0
        let bar = BarScale(i, servings: servings)
        func amountOf(_ id: String) -> Double { portionFor(id).amounts[key] ?? 0 }
        let prepare = MenuMeal.toPrepare(i.members.map { ($0.memberId, $0.amount) }, usual: cents(i.amountPerServing * dish.servingsPicked), context.members, amountOf: amountOf)
        let mark = MFmt.amountText(bar.mark, i)
        scale = MfpSliderScale(min: bar.min, max: bar.max, step: bar.step, mark: bar.mark)
        value = amount
        unit = MFmt.amountUnit(amount, i)
        valueText = T.menuBarValue(MFmt.amountText(amount, i), mark)
        numberLabel = T.menuFoodInUnit(i.name, MFmt.amountUnitName(i))
        reference = T.menuInRecipe(mark)
        note = T.menuToPrepare(MFmt.amountText(prepare.total, i),
                               prepare.eaters.map { "\(MFmt.memberName(context, $0.memberId, me: context.memberId)) \(MFmt.amountNumber(amountOf($0.memberId), i))" }.joined(separator: " · "))
        effect = amount == 0 ? T.menuNotIncluded : dish.values(of: i.foodId, amount).map { T.menuKcalAmount(MFmt.kcal($0.kcal)) }
    }

    init(_ item: MenuItem, _ context: MenuContext, _ portion: Portion, portionFor: (String) -> Portion) {
        let of = ItemMeasure(item), bar = BarScale(item)
        let quantity = portion.amounts[item.itemId] ?? 0
        let picked = MFmt.amountText(item.quantity, of)
        let prepare = MenuMeal.toPrepare(item.members.map { ($0.memberId, $0.quantity) }, usual: item.quantity, context.members) { portionFor($0).amounts[item.itemId] ?? 0 }
        scale = MfpSliderScale(min: bar.min, max: bar.max, step: bar.step, mark: bar.mark)
        value = quantity
        unit = MFmt.amountUnit(quantity, of)
        valueText = T.menuBarValueInPortion(MFmt.amountText(quantity, of), picked)
        numberLabel = T.menuFoodInUnit(item.name, MFmt.amountUnitName(of))
        reference = T.menuInPortion(picked)
        note = T.menuToPrepareTotal(MFmt.amountText(prepare.total, of))
        effect = quantity == 0 ? T.menuNotIncluded : T.menuKcalAmount(MFmt.kcal(item.values(portion).kcal))
    }
}

/// A bar for each item or flexible ingredient and one for the serving, or for the whole plate.
struct AmountBars: View {
    let context: MenuContext, meal: MenuMeal, portion: Portion
    /// Everyone's portion, for what there is to prepare.
    let portionFor: (String) -> Portion
    let servingNote: String?
    /// The service is calculating other items.
    var busy = false
    let onChange: (Portion) -> Void
    var onSwap: (String) -> Void = { _ in }
    var onRemove: (String) -> Void = { _ in }

    var body: some View {
        ForEach(meal.flexible, id: \.foodId) { i in ingredient(i, of: meal, key: i.foodId, servings: portion.servings) }
        ForEach(meal.items, id: \.itemId) { item($0) }
        if meal.items.count != 1 { plate }
        if !meal.flexible.isEmpty { Note(T.menuOthersFollow) }
    }

    private func bar(_ name: String, _ t: AmountBarTexts, _ of: some Measured, set: @escaping (Double) -> Void) -> some View {
        MfpSlider(name, value: t.value, scale: t.scale, valueText: t.valueText, format: { MFmt.amountNumber($0, of) }, parse: { MFmt.typedAmount($0, of) },
                  unit: t.unit, numberLabel: t.numberLabel, reference: t.reference, effect: t.effect, note: t.note, onChange: set)
    }

    private func ingredient(_ i: FlexibleIngredient, of dish: some PortionedDish, key: String, servings: Double) -> some View {
        bar(i.name, AmountBarTexts(i, of: dish, key: key, servings: servings, context, portion, portionFor: portionFor), i) { onChange(portion.with(key, $0)) }
    }

    /// An item of the meal, with "Trocar" and "Tirar" when it is not alone (RN-ALI-CARDAPIO-026 e).
    private func item(_ item: MenuItem) -> some View {
        let name = MFmt.nameInText(item.name), quantity = portion.amounts[item.itemId] ?? 0
        return VStack(alignment: .leading, spacing: MfpSpace.s1) {
            bar(item.name, AmountBarTexts(item, context, portion, portionFor: portionFor), ItemMeasure(item)) { onChange(portion.with(item, $0)) }
            if meal.items.count > 1 {
                MfpCluster(spacing: 4) {
                    MfpButton(T.diarySwap, variant: .text, size: .small, fullWidth: false) { onSwap(item.itemId) }.accessibilityLabel(T.diarySwapFor(name))
                    MfpButton(T.menuRemoveItem, variant: .text, size: .small, fullWidth: false) { onRemove(item.itemId) }.accessibilityLabel(T.menuRemoveItemNamed(name))
                }
                .padding(.leading, -12).padding(.top, -MfpSpace.s1)
                .disabled(busy)
            }
            // Who does not eat the item has nothing to change in it (ADR-0096).
            if quantity > 0 {
                ForEach(item.flexible, id: \.foodId) { i in ingredient(i, of: item, key: flexibleKey(item.itemId, i.foodId), servings: quantity) }
            }
        }
    }

    private var plate: some View {
        let serving = BarScale.serving, one = MFmt.portionText(1), several = !meal.items.isEmpty
        let label = several ? T.menuPlatePortion : T.menuPortion
        return MfpSlider(label, value: portion.servings, scale: MfpSliderScale(min: serving.min, max: serving.max, step: serving.step, mark: serving.mark),
                         valueText: T.menuBarValue(MFmt.portionText(portion.servings), one), format: MFmt.servingText, parse: MenuRules.parseServing,
                         unit: MFmt.servingUnit(portion.servings), numberLabel: T.menuFoodInUnit(label, MFmt.servingUnit(2)),
                         reference: several ? T.menuPickedPortion(one) : T.menuInRecipe(one), effect: T.menuKcalAmount(MFmt.kcal(meal.values(portion).kcal)),
                         note: several ? T.menuPlatePortionHint : servingNote) {
            onChange(portion.with(servings: $0, items: meal.items))
        }
    }
}
