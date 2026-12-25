import MFPDesignSystem
import MFPNavigation
import SwiftUI

// Diário (prototype Diario): the day of a member, the meal detail (`refeicao`), "Nutrientes de hoje" (`nutrientes`),
// "Alterar registro", "Copiar de outro dia" and the calendar. Port of the Android DiaryScreen, DiarySheets and
// DiaryDetailScreens.

/// The day (RF-ALI-DIARIO-001, -002, -006, -008, -010, -011, -013, -014, -015).
struct DiaryDayView: View {
    @Bindable var model: DiaryModel
    let sectionNav: AnyView?
    let snackbar: MfpSnackbarCenter
    let navigator: (any Navigator)?
    let onNavigate: (FoodsScreen) -> Void
    @State private var addOpen = false
    @State private var moreOpen = false
    @State private var itemOpen: DiaryEntry?
    @State private var editing: DiaryEntry?
    @State private var copyTo: Meal?
    @State private var pickDate = false

    /// A sheet of the day, open from the start (the capture tests of the roteiro show each one).
    enum Sheet { case date, add, more, item(DiaryEntry), edit(DiaryEntry), copy(Meal) }

    init(model: DiaryModel, sectionNav: AnyView?, snackbar: MfpSnackbarCenter, navigator: (any Navigator)?,
         onNavigate: @escaping (FoodsScreen) -> Void, sheet: Sheet? = nil) {
        self.model = model; self.sectionNav = sectionNav; self.snackbar = snackbar; self.navigator = navigator; self.onNavigate = onNavigate
        switch sheet {
        case .date: _pickDate = State(initialValue: true)
        case .add: _addOpen = State(initialValue: true)
        case .more: _moreOpen = State(initialValue: true)
        case .item(let e): _itemOpen = State(initialValue: e)
        case .edit(let e): _editing = State(initialValue: e)
        case .copy(let m): _copyTo = State(initialValue: m)
        case nil: break
        }
    }

    var body: some View {
        let day = model.day
        FoodsPage(title: T.navDiary, large: true, onMore: day == nil ? nil : { moreOpen = true }, sectionNav: sectionNav,
                  fab: day?.canLog == true && day?.diary.value != nil && model.isOnline ? (T.nutritionAdd, { addOpen = true }) : nil, snackbar: snackbar) {
            if let day {
                DiaryDayContent(model: model, day: day, navigator: navigator, onNavigate: onNavigate,
                                onOpen: { itemOpen = $0 }, onCopy: { copy($0) }, onPickDate: { pickDate = true })
            }
            if case .failed = model.state { FoodsLoadError { Task { await model.retry() } } }
            // One loading for the family and the day, so the skeleton neither restarts nor is announced twice.
            if model.loadingDay { FoodsLoading(shape: .day, what: T.navDiary) }
        }
        .mfpSheet(item: openSheet) { kind in if let day { sheet(kind, day) } }
        .task { await model.load() }
    }

    private func copy(_ meal: Meal) {
        guard model.canChange() else { return }
        copyTo = meal
        Task { await model.loadCopySources(meal) }
    }

    private var openSheet: Sheet? {
        guard let day = model.day else { return nil }
        if pickDate { return .date }
        if addOpen { return .add }
        if moreOpen { return .more }
        if let itemOpen { return .item(itemOpen) }
        if let editing { return .edit(editing) }
        if let copyTo, day.diary.value != nil { return .copy(copyTo) }
        return nil
    }

    @ViewBuilder private func sheet(_ kind: Sheet, _ day: DiaryModel.Day) -> some View {
        switch kind {
        case .date:
            DiaryDatePicker(date: day.date, max: nil, onPick: { d in Task { await model.go(date: d) } }, close: { pickDate = false })
        case .add:
            MfpContainedSheet(T.diaryAddTo, closeLabel: T.commonClose, onDismiss: { addOpen = false }) {
                VStack(spacing: 4) {
                    ForEach(Meal.allCases, id: \.self) { meal in
                        let now = day.date == day.today && meal == day.meal
                        Button { addOpen = false; onNavigate(.add(meal: meal)) } label: {
                            MfpListItem(DiaryFmt.mealName(meal), meta: now ? "\(T.diaryNow) · \(DiaryFmt.clock(hour: day.now.hour, minute: day.now.minute))" : nil,
                                        trailing: { if now { MfpBadge(T.diaryNow, tone: .success) } })
                        }
                        .buttonStyle(.plain)
                    }
                    if navigator?.allows(.workouts) != false {
                        TapRow(title: T.diaryExercise, meta: T.diaryExerciseHint) { addOpen = false; navigator?.go(to: .workouts) }
                    }
                }
                .padding(.horizontal, MfpSpace.s4)
            }
        case .more:
            MfpContainedSheet(T.navDiary, closeLabel: T.commonClose, onDismiss: { moreOpen = false }) {
                VStack(spacing: 0) {
                    MfpSheetRow(glyph: FoodGlyph.target, title: T.targetsTitle) { moreOpen = false; onNavigate(.targets) }
                    MfpSheetRow(glyph: FoodGlyph.leaf, title: T.restrictionsTitle) { moreOpen = false; onNavigate(.restrictions) }
                    MfpSheetRow(glyph: FoodGlyph.measure, title: T.diaryNutrientsToday) { moreOpen = false; onNavigate(.nutrients) }
                    if day.canLog {
                        MfpSheetRow(glyph: FoodGlyph.copy, title: T.diaryCopyMealFromOtherDay) { moreOpen = false; copy(day.meal) }
                    }
                }
            }
        case .item(let entry):
            itemSheet(day, entry)
        case .edit(let entry):
            EditEntrySheet(model: model, entry: entry, close: { editing = nil })
        case .copy(let meal):
            CopyMealSheet(model: model, day: day, toMeal: meal, close: { copyTo = nil; model.clearError() })
        }
    }

    private func itemSheet(_ day: DiaryModel.Day, _ entry: DiaryEntry) -> some View {
        let who = entry.recordedBy == day.context.memberId ? T.diaryYouLower : day.context.memberNames[entry.recordedBy] ?? entry.recordedBy
        let firstMeta = DiaryFmt.entryMeta(entry).components(separatedBy: " · ").first ?? ""
        let title = [entry.name, firstMeta].filter { !$0.isEmpty }.joined(separator: " · ")
        return MfpContainedSheet(title, closeLabel: T.commonClose, onDismiss: { itemOpen = nil }) {
            VStack(spacing: 4) {
                TapRow(title: entry.kind == .quick || entry.sourceId == nil ? T.diaryEditEntry : T.diaryEditEntryHint,
                       meta: T.diaryEntryLoggedBy(DiaryFmt.mealName(entry.meal), who, DiaryFmt.timeOf(entry.recordedAt))) {
                    itemOpen = nil
                    guard model.canChange() else { return }
                    editing = entry
                    Task { await model.startEdit(entry) }
                }
                if entry.kind == .food, let id = entry.sourceId {
                    TapRow(title: T.diaryViewFood) { itemOpen = nil; onNavigate(.detail(id)) }
                }
                if entry.sourceId != nil {
                    let favorite = day.isFavorite(entry)
                    TapRow(title: favorite ? T.nutritionUnmarkFavorite : T.nutritionMarkFavorite) {
                        itemOpen = nil
                        Task { await model.setFavorite(entry, !favorite) }
                    }
                }
                TapRow(title: T.diaryRemove) { itemOpen = nil; Task { await model.remove(entry) } }
            }
            .padding(.horizontal, MfpSpace.s4)
        }
    }
}

private struct DiaryDayContent: View {
    let model: DiaryModel
    let day: DiaryModel.Day
    let navigator: (any Navigator)?
    let onNavigate: (FoodsScreen) -> Void
    let onOpen: (DiaryEntry) -> Void
    let onCopy: (Meal) -> Void
    let onPickDate: () -> Void

    var body: some View {
        let members = day.context.members
        if members.count > 1 {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: MfpSpace.s2) {
                    // Avatar tone by the member's place in the list, as in the health sections (prototype Diario).
                    ForEach(Array(members.enumerated()), id: \.element.memberId) { i, m in
                        MfpChip(m.memberId == day.context.memberId ? T.nutritionYou : m.displayName, selected: m.memberId == day.memberId) {
                            Task { await model.go(memberId: m.memberId) }
                        } leading: {
                            MfpMiniAvatar(m.displayName, tone: i % 4 + 1)
                        }
                        .accessibilityAddTraits(m.memberId == day.memberId ? .isSelected : [])
                    }
                }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.nutritionWhoseData)
        }
        if !day.isSelf, let member = day.member {
            MfpBanner(member.dependent ? T.diaryDependentBanner(member.displayName) : T.diaryOtherAdultBanner(member.displayName))
        }
        if !model.isOnline { MfpBanner(T.diaryOfflineBanner, tone: .warning) }
        DayNavigation(day: day, onPickDate: onPickDate) { d in Task { await model.go(date: d) } }
        switch day.diary {
        case .loading: EmptyView()
        case .failed: FoodsLoadError { Task { await model.retry() } }
        case .ready(let d):
            if day.future && !d.plannedMeals.isEmpty { MfpBanner(T.diaryPlannedBanner) }
            if day.future && d.plannedMeals.isEmpty {
                MfpBanner(T.diaryNoMenuForDay, onDismiss: nil) {
                    if navigator?.allows(.menu) != false {
                        MfpButton(T.diaryViewMenu, variant: .text, size: .small, fullWidth: false) { navigator?.go(to: .menu) }
                    }
                }
            }
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
            DaySummary(diary: d, day: day) { onNavigate(.targets) }
            ForEach(Meal.allCases, id: \.self) { meal in
                MealBlock(model: model, day: day, diary: d, meal: meal, onNavigate: onNavigate, onOpen: onOpen, onCopy: onCopy)
            }
            // Restriction notes of the day's items come after the meals (prototype Diario).
            ForEach(d.entries) { e in
                ForEach(e.warnings, id: \.self) { w in MfpBanner(DiaryFmt.warningNote(e.name, code: w, member: day.memberName), tone: .warning) }
            }
        }
    }
}

private struct DayNavigation: View {
    let day: DiaryModel.Day
    let onPickDate: () -> Void
    let go: (DiaryDay) -> Void

    var body: some View {
        let (title, subtitle) = DiaryFmt.dayTitle(day.date, today: day.today)
        HStack {
            MfpIconButton(T.diaryPreviousDay, systemImage: "chevron.left") { go(day.date.adding(days: -1)) }
            Button(action: onPickDate) {
                VStack(spacing: 0) {
                    Text(title).font(MfpFont.sans(17, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                    Text(subtitle).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                }
                .padding(.vertical, 4)
                .frame(maxWidth: .infinity)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(title), \(subtitle)")
            .accessibilityHint(T.diaryPickAnotherDate)
            MfpIconButton(T.diaryNextDay, systemImage: "chevron.right") { go(day.date.adding(days: 1)) }
        }
        if day.date != day.today {
            HStack { MfpButton(T.nutritionToday, variant: .text, size: .small, fullWidth: false) { go(day.today) } }
                .frame(maxWidth: .infinity)
        }
    }
}

/// Resumo do dia (RF-ALI-DIARIO-014): ring, sides and macro bars with a target; consumed and "Definir meta" without.
struct DaySummary: View {
    let diary: FoodDiary
    let day: DiaryModel.Day
    let onTargets: () -> Void

    var body: some View {
        let n = DiaryFmt.summaryNumbers(diary.targets, diary.totals)
        let consumedLabel = diary.estimated ? T.diaryEstimated : T.diaryConsumed
        let macros = DiaryFmt.macroLines(diary.targets, diary.totals).map { m in
            MfpEnergyMacro(m.kind, label: m.label, text: "\(DiaryFmt.kcal(m.consumed)) / \(DiaryFmt.kcal(m.target)) g", percent: m.percent,
                           description: T.diaryMacroOf(m.label, DiaryFmt.kcal(m.consumed), DiaryFmt.kcal(m.target)), short: String(m.label.prefix(1)))
        }
        if let target = n.target {
            let remaining = n.remaining ?? 0
            MfpEnergySummary(
                label: T.diaryDaySummary,
                progress: target > 0 ? n.consumed / target : 0,
                centerLabel: n.over ? T.diaryAbove : T.diaryRemaining,
                centerValue: n.over ? "+\(DiaryFmt.kcal(-remaining))" : DiaryFmt.kcal(remaining),
                centerUnit: "kcal",
                ringLabel: diary.estimated ? "\(consumedLabel) \(T.diaryKcalOf(DiaryFmt.kcal(n.consumed), DiaryFmt.kcal(target)))"
                    : T.diaryConsumedOf(DiaryFmt.kcal(n.consumed), DiaryFmt.kcal(target)),
                sides: (left: (consumedLabel, DiaryFmt.kcal(n.consumed)), right: (T.diaryTarget, DiaryFmt.kcal(target))),
                over: n.over,
                macros: macros
            ) {
                MfpButton(T.diaryAdjustTarget, variant: .text, size: .small, fullWidth: false, action: onTargets)
            }
        } else if DiaryFmt.hasTarget(diary.targets) {
            // A target with some macros and no calories: what is left per macro, no calorie ring (RN-ALI-DIARIO-003, DIV-1307).
            MfpEnergySummary(label: T.diaryDaySummary, progress: 0, centerLabel: consumedLabel, centerValue: DiaryFmt.kcal(n.consumed),
                             centerUnit: day.date == day.today ? T.diaryKcalToday : "kcal", macros: macros) {
                MfpButton(T.diaryAdjustTarget, variant: .text, size: .small, fullWidth: false, action: onTargets)
            }
        } else {
            MfpEnergySummary(label: T.diaryDaySummary, progress: 0, centerLabel: consumedLabel, centerValue: DiaryFmt.kcal(n.consumed),
                             centerUnit: day.date == day.today ? T.diaryKcalToday : "kcal", hint: T.diarySetTargetHint) {
                MfpButton(T.diarySetTarget, variant: .secondary, size: .small, fullWidth: false, action: onTargets)
            }
        }
    }
}

private func statusText(_ s: MealStatus) -> String {
    switch s {
    case .within: T.diaryWithinRange
    case .below: T.diaryBelowRange
    case .above: T.diaryAboveRange
    }
}

private struct MealBlock: View {
    let model: DiaryModel
    let day: DiaryModel.Day
    let diary: FoodDiary
    let meal: Meal
    let onNavigate: (FoodsScreen) -> Void
    let onOpen: (DiaryEntry) -> Void
    let onCopy: (Meal) -> Void

    var body: some View {
        let summary = diary.meals.first { $0.meal == meal }
        let entries = diary.entries(of: meal)
        let planned = diary.plannedMeals.filter { $0.meal == meal }
        let range = summary?.range.map { T.diaryRecommendedRange(DiaryFmt.kcal($0.minKcal), DiaryFmt.kcal($0.maxKcal)) }
        // The situation shows once the meal has records (prototype Diario: the dinner still ahead has the range only).
        let status = entries.isEmpty ? nil : summary?.status.map { MfpMealStatus(statusText($0), within: $0 == .within) }
        let items: [MfpMealLogItem] = day.future
            ? planned.map { MfpMealLogItem(id: $0.recipeId, name: $0.recipeName, kcal: "\(DiaryFmt.kcal($0.kcal)) kcal", meta: DiaryFmt.plannedMeta($0.portion)) }
            : entries.map { e in
                let meta = DiaryFmt.entryMeta(e)
                return MfpMealLogItem(id: e.entryId, name: e.name, kcal: "\(DiaryFmt.kcal(e.values.kcal)) kcal", meta: meta.isEmpty ? nil : meta) { onOpen(e) }
            }
        // RF-ALI-DIARIO-006: a meal of the menu not logged from it yet offers "Comi o planejado" (prototype Diario, `hoje`).
        let plan = !day.future && day.canLog && !entries.contains { $0.kind == .planned } ? planned.first : nil
        MfpMealLog(name: DiaryFmt.mealName(meal), total: DiaryFmt.kcal(summary?.totalKcal ?? 0), unit: "kcal", items: items, range: range, status: status,
                   onHead: day.future ? nil : { onNavigate(.meal(meal)) }, planned: plan.map(plannedText), hasActions: day.canLog) {
            if let plan {
                MfpButton(T.diaryAtePlanned, variant: .secondary, size: .small, fullWidth: false) { Task { await model.atePlanned(plan) } }
                    .disabled(model.busy)
            }
        } actions: {
            HStack(spacing: 4) {
                MfpButton(T.nutritionAdd, variant: .text, size: .small, fullWidth: false) { if model.canChange() { onNavigate(.add(meal: meal)) } }
                MfpButton(T.diaryCopyFromOtherDay, variant: .text, size: .small, fullWidth: false) { onCopy(meal) }
            }
        }
    }

    private func plannedText(_ p: PlannedMeal) -> AttributedString {
        var text = AttributedString("\(T.diaryOnTheMenu): ")
        var name = AttributedString(p.recipeName)
        name.font = MfpFont.sans(14, .subheadline, .bold)
        text += name
        text += AttributedString(" · \(DiaryFmt.plannedPortion(p.portion)) · \(DiaryFmt.kcal(p.kcal)) kcal")
        return text
    }
}

// MARK: - Sheets

/// "Alterar registro": quantity, measure and meal, with the calories recomputed while typing (RF-ALI-DIARIO-008).
struct EditEntrySheet: View {
    let model: DiaryModel
    let entry: DiaryEntry
    let close: () -> Void
    @State private var quantity: String
    @State private var measureId: String
    @State private var meal: Meal
    @State private var picking: Picking?
    private enum Picking { case measure, meal }

    init(model: DiaryModel, entry: DiaryEntry, close: @escaping () -> Void) {
        self.model = model; self.entry = entry; self.close = close
        _quantity = State(initialValue: Fmt.num(entry.quantity ?? 1, 2))
        _measureId = State(initialValue: entry.measureId ?? "")
        _meal = State(initialValue: entry.meal)
    }

    var body: some View {
        let hasQuantity = entry.kind != .quick
        let q = DiaryFmt.parseQuantity(quantity)
        let food = model.editFood.flatMap { entry.kind == .food && $0.foodId == entry.sourceId ? $0 : nil }
        let measures = food.map(DiaryFmt.recordableMeasures) ?? []
        let measure = measures.first { $0.measureId == measureId }
        let values: Macros = {
            guard hasQuantity, let q else { return entry.values }
            if let food, let measure { return FoodRules.scale(food.per100, measure.baseAmount * q) }
            return entry.values * (q / (entry.quantity ?? 1))
        }()
        let measureOptions = measures.map { (id: $0.measureId, name: DiaryFmt.measureOption($0, liquid: food?.liquid ?? false)) }
        let mealOptions = Meal.allCases.map { (id: $0.rawValue, name: DiaryFmt.mealName($0)) }
        Group {
            switch picking {
            case .measure:
                PickerSheet(label: T.nutritionMeasure, value: measureId, options: measureOptions, pick: { measureId = $0 }, nested: true, close: { picking = nil })
            case .meal:
                PickerSheet(label: T.nutritionMeal, value: meal.rawValue, options: mealOptions, pick: { if let m = Meal(rawValue: $0) { meal = m } }, nested: true, close: { picking = nil })
            case nil:
                MfpContainedSheet(entry.name, closeLabel: T.commonClose, busy: model.busy, onDismiss: close) {
                    VStack(alignment: .leading, spacing: MfpSpace.s4) {
                        if hasQuantity {
                            MfpField(T.diaryQuantity, text: $quantity, error: q == nil ? T.addFoodQuantityInvalid : nil, kind: .decimal)
                            if !measures.isEmpty {
                                PickerField(label: T.nutritionMeasure, value: measureId, options: measureOptions) { picking = .measure }
                            }
                        }
                        PickerField(label: T.nutritionMeal, value: meal.rawValue, options: mealOptions) { picking = .meal }
                        VStack(alignment: .leading, spacing: 2) {
                            HStack(alignment: .lastTextBaseline, spacing: 4) {
                                Text(DiaryFmt.kcal(values.kcal)).font(MfpFont.sans(32, .largeTitle, .bold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                                Text("kcal").font(MfpFont.sans(15, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                            }
                            Note([T.foodsCarbsShort(Fmt.grams(values.carbsG)), T.foodsProteinShort(Fmt.grams(values.proteinG)),
                                  T.foodsFatShort(Fmt.grams(values.fatG))].joined(separator: " · "))
                        }
                        .accessibilityElement(children: .combine)
                        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
                    }
                    .padding(.horizontal, MfpSpace.s4)
                } actions: {
                    MfpButton(T.commonSave, busy: model.busy) {
                        Task {
                            if await model.saveEdit(entry, meal: meal, measureId: measureId.isEmpty ? nil : measureId, quantity: hasQuantity ? q : nil) { close() }
                        }
                    }
                    .disabled(hasQuantity && q == nil)
                    .padding(.horizontal, MfpSpace.s4).padding(.top, MfpSpace.s4)
                }
            }
        }
        .mfpSheetChoice("measure", measureId)
        .mfpSheetChoice("meal", meal)
    }
}

/// "Copiar de outro dia": the last days with the same meal, with their items and total, plus "Escolher outra data"
/// (RF-ALI-DIARIO-010).
struct CopyMealSheet: View {
    let model: DiaryModel
    let day: DiaryModel.Day
    let toMeal: Meal
    let close: () -> Void
    @State private var other = false
    @State private var otherDate: DiaryDay
    @State private var otherMeal: Meal
    @State private var picking: Picking?
    private enum Picking { case date, meal }

    init(model: DiaryModel, day: DiaryModel.Day, toMeal: Meal, close: @escaping () -> Void) {
        self.model = model; self.day = day; self.toMeal = toMeal; self.close = close
        _otherDate = State(initialValue: day.date.adding(days: -1))
        _otherMeal = State(initialValue: toMeal)
    }

    var body: some View {
        // Outside the steps, so the choice counts when the sheet comes back from the list or the calendar.
        steps.mfpSheetChoice("date", otherDate).mfpSheetChoice("meal", otherMeal)
    }

    @ViewBuilder private var steps: some View {
        let mealOptions = Meal.allCases.map { (id: $0.rawValue, name: DiaryFmt.mealName($0)) }
        switch picking {
        case .date:
            DiaryDatePicker(date: otherDate, max: day.today, nested: true, onPick: { otherDate = $0 }, close: { picking = nil })
        case .meal:
            PickerSheet(label: T.nutritionMeal, value: otherMeal.rawValue, options: mealOptions, pick: { if let m = Meal(rawValue: $0) { otherMeal = m } }, nested: true,
                        close: { picking = nil })
        case nil:
            let title = day.date == day.today ? T.diaryCopyToTitle(Fmt.lower(DiaryFmt.mealName(toMeal)))
                : "\(T.diaryCopyMealFromOtherDay) · \(DiaryFmt.mealName(toMeal))"
            MfpContainedSheet(title, closeLabel: T.commonClose, busy: model.busy, onDismiss: close) {
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    Note(T.diaryCopyHint)
                    if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
                    if other {
                        let (dayTitle, subtitle) = DiaryFmt.dayTitle(otherDate, today: day.today)
                        PickerField(label: T.diaryDate, value: "v", options: [(id: "v", name: "\(dayTitle), \(subtitle)")]) { picking = .date }
                        PickerField(label: T.nutritionMeal, value: otherMeal.rawValue, options: mealOptions) { picking = .meal }
                        MfpButton(T.diaryCopyTo, busy: model.busy) { copy(otherDate, otherMeal) }
                    } else {
                        switch model.copySources {
                        case .loading: FoodsLoading(what: T.navDiary)
                        case .failed: EmptyView()
                        case .ready(let sources):
                            VStack(spacing: 4) {
                                ForEach(sources, id: \.date) { s in
                                    let names = s.entries.enumerated().map { $0.offset == 0 ? $0.element.name : Fmt.lower($0.element.name) }.joined(separator: ", ")
                                    let kcal = s.entries.reduce(0) { $0 + $1.values.kcal }
                                    TapRow(title: "\(DiaryFmt.shortDay(s.date, today: day.today)) · \(DiaryFmt.mealName(toMeal))",
                                           meta: "\(names) · \(DiaryFmt.kcal(kcal)) kcal") { copy(s.date, toMeal) }
                                }
                            }
                        }
                        TapRow(title: T.diaryPickAnotherDate) { other = true }
                    }
                }
                .padding(.horizontal, MfpSpace.s4)
            }
        }
    }

    private func copy(_ date: DiaryDay, _ meal: Meal) {
        Task { if await model.copy(from: date, fromMeal: meal, toMeal: toMeal) { close() } }
    }
}

/// The platform calendar (RF-ALI-DIARIO-002 C02, DEC-107); `max` limits the days that can be picked.
struct DiaryDatePicker: View {
    let date: DiaryDay
    let max: DiaryDay?
    /// Opened from a field of another sheet: closing it goes back there.
    let nested: Bool
    let onPick: (DiaryDay) -> Void
    let close: () -> Void
    @State private var selected: Date
    private static let utc = TimeZone(identifier: "UTC")!

    init(date: DiaryDay, max: DiaryDay?, nested: Bool = false, onPick: @escaping (DiaryDay) -> Void, close: @escaping () -> Void) {
        self.nested = nested
        self.date = date; self.max = max; self.onPick = onPick; self.close = close
        _selected = State(initialValue: date.date)
    }

    var body: some View {
        MfpContainedSheet(T.diaryPickAnotherDate, closeLabel: T.commonClose, nested: nested, onDismiss: close) {
            VStack(spacing: MfpSpace.s3) {
                Group {
                    if let max {
                        DatePicker(T.diaryDate, selection: $selected, in: ...max.date, displayedComponents: .date)
                    } else {
                        DatePicker(T.diaryDate, selection: $selected, displayedComponents: .date)
                    }
                }
                .datePickerStyle(.graphical)
                .environment(\.timeZone, Self.utc)
                .environment(\.locale, Fmt.locale)
                .tint(MfpColor.actionPrimaryBg)
                HStack(spacing: MfpSpace.s2) {
                    MfpButton(T.commonCancel, variant: .text, fullWidth: false, action: close)
                    MfpButton(T.addFoodChooseOne, variant: .text, fullWidth: false) { onPick(DiaryDay(selected, timeZone: Self.utc)); close() }
                }
                .frame(maxWidth: .infinity, alignment: .trailing)
            }
            .padding(.horizontal, MfpSpace.s4)
        }
    }
}

// MARK: - Meal detail and nutrients

private func nutrientRows(_ sums: [NutrientSum], _ totals: Macros) -> [MfpNutritionRow] {
    func row(_ s: NutrientSum, _ level: MfpNutritionLevel) -> MfpNutritionRow {
        MfpNutritionRow(id: s.id, label: Fmt.nutrientName(s.id), value: "\(Fmt.num(s.value)) \(Fmt.nutrientUnit(s.id))", level: level, partial: s.missing > 0)
    }
    func children(_ parent: String) -> [MfpNutritionRow] { sums.filter { Fmt.nutrientParent($0.id) == parent }.map { row($0, .child) } }
    var rows = [
        MfpNutritionRow(id: "energy", label: T.nutritionCalories, value: "\(DiaryFmt.kcal(totals.kcal)) kcal", level: .core),
        MfpNutritionRow(id: "carbohydrate", label: T.nutritionCarbs, value: "\(Fmt.grams(totals.carbsG)) g", level: .core),
    ]
    rows += children("carbohydrate")
    rows.append(MfpNutritionRow(id: "protein", label: T.nutritionProtein, value: "\(Fmt.grams(totals.proteinG)) g", level: .core))
    rows += children("protein")
    rows.append(MfpNutritionRow(id: "fat", label: T.nutritionFat, value: "\(Fmt.grams(totals.fatG)) g", level: .core))
    rows += children("fat")
    rows += sums.filter { Fmt.nutrientParent($0.id) == nil }.map { row($0, .normal) }
    return rows
}

/// The notes under the starred values: how many items lack the data, per nutrient (RN-ALI-DIARIO-013, DIV-199, DIV-1302).
/// One note when all starred nutrients lack it in the same number of items; otherwise one per count, with its nutrients.
func partialNotes(_ sums: [NutrientSum]) -> [String] {
    let counts = Set(sums.map(\.missing).filter { $0 > 0 }).sorted()
    if counts.count == 1 { return [counts[0] == 1 ? T.diaryPartialItems("1") : T.diaryPartialItemsMany(String(counts[0]))] }
    return counts.map { n in
        let names = Fmt.joinNames(sums.filter { $0.missing == n }.map { Fmt.lower(Fmt.nutrientName($0.id)) })
        return n == 1 ? T.diaryPartialItemOf(names) : T.diaryPartialItemsOf(String(n), names)
    }
}

private func partialNote(_ sums: [NutrientSum]) -> String? {
    let notes = partialNotes(sums)
    return notes.isEmpty ? nil : notes.joined(separator: "\n")
}

/// A detail page over the day of the diary: shows `content` once the day is there.
private struct DiaryDetailPage<Content: View>: View {
    let title: String
    let model: DiaryModel
    let onBack: () -> Void
    @ViewBuilder let content: (DiaryModel.Day, FoodDiary) -> Content

    var body: some View {
        FoodsPage(title: title, onBack: onBack) {
            if model.loadingDay {
                FoodsLoading(shape: .item, what: title)
            } else if let day = model.day, let diary = day.diary.value {
                content(day, diary)
            } else {
                FoodsLoadError { Task { await model.retry() } }
            }
        }
    }
}

/// Detalhe da refeição (RF-ALI-DIARIO-016).
struct MealDetailView: View {
    let model: DiaryModel
    let meal: Meal
    let onBack: () -> Void
    let onNavigate: (FoodsScreen) -> Void

    var body: some View {
        DiaryDetailPage(title: DiaryFmt.mealName(meal), model: model, onBack: onBack) { day, diary in
            let entries = diary.entries(of: meal)
            let summary = diary.meals.first { $0.meal == meal }
            let sum = totalOf(entries)
            let split = FoodRules.calorieSplit(sum)
            let sums = sumNutrients(entries)
            Panel {
                Note(T.diaryMealTotal)
                HStack {
                    HStack(alignment: .lastTextBaseline, spacing: 4) {
                        Text(DiaryFmt.kcal(sum.kcal)).font(MfpFont.sans(34, .largeTitle, .bold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                        Text("kcal").font(MfpFont.sans(14, .subheadline, .semibold)).foregroundStyle(MfpColor.textSecondary)
                    }
                    Spacer(minLength: MfpSpace.s2)
                    if let s = summary?.status { MfpBadge(statusText(s), tone: s == .within ? .success : .neutral) }
                }
                if let r = summary?.range { Note(T.diaryRecommendedRange(DiaryFmt.kcal(r.minKcal), DiaryFmt.kcal(r.maxKcal))) }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.diaryMealTotal)
            if split.any {
                Panel {
                    PanelHeading(T.diaryCalorieSplit)
                    MfpMacroSplit([
                        MfpMacroSplitRow(.carbs, label: T.nutritionCarbs, percent: split.carbs, percentText: Fmt.percent(split.carbs), amount: "\(Fmt.grams(sum.carbsG)) g"),
                        MfpMacroSplitRow(.protein, label: T.nutritionProtein, percent: split.protein, percentText: Fmt.percent(split.protein), amount: "\(Fmt.grams(sum.proteinG)) g"),
                        MfpMacroSplitRow(.fat, label: T.nutritionFat, percent: split.fat, percentText: Fmt.percent(split.fat), amount: "\(Fmt.grams(sum.fatG)) g"),
                    ], label: T.nutritionSplitLabel(String(split.carbs), String(split.protein), String(split.fat)))
                }
            }
            GroupHeading(T.diaryItems)
            VStack(spacing: MfpSpace.s2) {
                ForEach(entries) { e in
                    MfpFoodItem(e.name, meta: [DiaryFmt.entryMeta(e), "\(DiaryFmt.kcal(e.values.kcal)) kcal"].filter { !$0.isEmpty }.joined(separator: " · "),
                                macros: foodMacros(e.values))
                }
            }
            if day.canLog {
                MfpButton(T.diaryAddToMeal, variant: .outline) { if model.canChange() { onNavigate(.add(meal: meal)) } }
            }
            Panel {
                PanelHeading(T.diaryMealNutrients)
                MfpNutritionFacts(nutrientRows(sums, sum), note: partialNote(sums))
            }
        }
    }
}

/// Nutrientes de hoje (RF-ALI-DIARIO-012).
struct NutrientsView: View {
    let model: DiaryModel
    let onBack: () -> Void

    var body: some View {
        DiaryDetailPage(title: T.diaryNutrientsToday, model: model, onBack: onBack) { _, diary in
            let sums = sumNutrients(diary.entries)
            Panel {
                PanelHeading(T.diaryNutrientsToday)
                MfpNutritionFacts(nutrientRows(sums, diary.totals), note: partialNote(sums))
                Note(T.diaryValuesFrozen)
            }
        }
    }
}
