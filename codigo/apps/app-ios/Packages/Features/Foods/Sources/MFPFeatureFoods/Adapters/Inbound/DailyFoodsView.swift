import MFPCommon
import MFPDesignSystem
import SwiftUI

// Alimentos do dia a dia (RF-ALI-MACRO-013, RN-ALI-MACRO-017; prototype MetaNutricional `diaADia`): what a member with a
// target eats every day outside the menu's meals, which the menu takes off the target.

/// "2 alimentos · 191 kcal por dia"; nothing without foods.
func dailyFoodsMeta(_ items: [DailyFood]) -> String? {
    if items.isEmpty { return nil }
    let kcal = DiaryFmt.kcal(items.kcal)
    return items.count == 1 ? T.targetsDailyFoodsOne(kcal) : T.targetsDailyFoodsCount(String(items.count), kcal)
}

/// "1 xícara (210 g) · 73 kcal · alimento composto", "30 g · 118 kcal".
func dailyFoodMeta(_ item: DailyFood) -> String {
    let f = item.food
    let size = FoodUnits.plainBase(f.measureId).map { Fmt.amount(f.quantity, $0) }
        ?? T.foodsCompositeServing(T.foodsMeasureLine(Fmt.num(f.quantity, 2), DiaryFmt.measureLabel(f.measureName, f.quantity)), Fmt.amount(f.baseAmount, Fmt.unit(f.liquid)))
    return ([size, "\(DiaryFmt.kcal(f.values.kcal)) kcal"] + (item.composite ? [T.targetsCompositeFood] : [])).joined(separator: " · ")
}

struct DailyFoodsView: View {
    let model: TargetsModel
    let onBack: () -> Void

    var body: some View {
        if let picker = model.picker {
            FoodPickerView(model: picker, title: T.addFoodTitle, searchTitle: T.addFoodTitle, busy: model.busy, error: model.error)
        } else {
            page
        }
    }

    private var page: some View {
        let s = model.current
        return FoodsPage(title: T.targetsDailyFoods, overline: s.flatMap { $0.isSelf ? nil : "\(T.navNutrition) · \($0.memberName)" } ?? T.navNutrition,
                         onBack: onBack, spacing: MfpSpace.s3) {
            switch model.state {
            case .loading: FoodsLoading()
            case .failed: FoodsLoadError { Task { await model.retry() } }
            case .ready(let s): content(s)
            }
        }
        .task { await model.load() }
        // Without a target there is nothing to take the foods off (C03).
        .onChange(of: s.map { $0.data.targets == nil }, initial: true) { _, none in if none == true { onBack() } }
    }

    @ViewBuilder private func content(_ s: MemberData<MemberTargets>) -> some View {
        let items = s.data.dailyFoods
        Panel {
            Note(s.isSelf ? T.targetsDailyFoodsNote : T.targetsDailyFoodsNoteOf(s.memberName))
            HStack(alignment: .lastTextBaseline, spacing: 4) {
                Text(DiaryFmt.kcal(items.kcal)).font(MfpFont.serif(34, .largeTitle)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                Text(T.targetsKcalPerDay).font(MfpFont.sans(14, .subheadline, .medium)).foregroundStyle(MfpColor.textSecondary)
            }
            .accessibilityElement(children: .combine)
        }
        if !items.isEmpty {
            VStack(spacing: MfpSpace.s2) {
                ForEach(items) { item in
                    MfpListItem(item.food.name, meta: dailyFoodMeta(item)) {
                        Button { Task { await model.removeDaily(item) } } label: { MfpStrokeIcon(FoodGlyph.trash, size: 20, lineWidth: 2) }
                            .buttonStyle(.mfpIcon()).disabled(model.busy)
                            .accessibilityLabel(T.foodsRemoveIngredient(item.food.name))
                    }
                }
            }
        }
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        MfpButton(T.addFoodTitle, variant: .secondary, glyph: "M12 5v14M5 12h14") { model.pickDailyFood() }
    }
}
