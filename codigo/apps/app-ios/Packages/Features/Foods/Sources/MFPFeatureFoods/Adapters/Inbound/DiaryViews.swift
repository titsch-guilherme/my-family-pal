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
    /// The shopping list, also from another member's diary (RF-ALI-COMPRAS-008).
    var onList: (() -> Void)?
    @State private var addOpen = false
    @State private var moreOpen = false
    @State private var itemOpen: DiaryEntry?
    @State private var copyTo: Meal?
    @State private var pickDate = false
    @State private var planned: PlannedLog?

    /// A sheet of the day, open from the start (the capture tests of the roteiro show each one).
    enum Sheet { case date, add, more, item(DiaryEntry), copy(Meal), planned(PlannedLog) }

    init(model: DiaryModel, sectionNav: AnyView?, snackbar: MfpSnackbarCenter, navigator: (any Navigator)?,
         onNavigate: @escaping (FoodsScreen) -> Void, onList: (() -> Void)? = nil, sheet: Sheet? = nil) {
        self.model = model; self.sectionNav = sectionNav; self.snackbar = snackbar; self.navigator = navigator; self.onNavigate = onNavigate
        self.onList = onList
        switch sheet {
        case .date: _pickDate = State(initialValue: true)
        case .add: _addOpen = State(initialValue: true)
        case .more: _moreOpen = State(initialValue: true)
        case .item(let e): _itemOpen = State(initialValue: e)
        case .copy(let m): _copyTo = State(initialValue: m)
        case .planned(let log): _planned = State(initialValue: log)
        case nil: break
        }
    }

    var body: some View {
        let day = model.day
        // Prototype Diario `marina` and `lia`: another member's diary names them in the overline, as the web.
        let other = day.flatMap { d in d.isSelf ? nil : d.member?.displayName }
        FoodsPage(title: T.navDiary, overline: other.map { "\(T.navNutrition) · \($0)" }, large: true, onMore: day == nil || day?.future == true ? nil : { moreOpen = true }, onList: onList, sectionNav: sectionNav,
                  fab: day?.canLog == true && day?.diary.value != nil && model.isOnline ? (T.nutritionAdd, { addOpen = true }) : nil, snackbar: snackbar) {
            if let day {
                DiaryDayContent(model: model, day: day, navigator: navigator, onNavigate: onNavigate,
                                onOpen: { itemOpen = $0 }, onCopy: { copy($0) }, onPickDate: { pickDate = true },
                                onPlanned: { meal in
                                    let plans = model.day?.diary.value?.plannedMeals.filter { $0.meal == meal } ?? []
                                    planned = PlannedLog(diary: model, meal: meal, plans: plans)
                                })
            }
            if case .failed = model.state { FoodsLoadError { Task { await model.retry() } } }
            // One loading for the family and the day, so the skeleton neither restarts nor is announced twice.
            if model.loadingDay { FoodsLoading(shape: .day, what: T.navDiary) }
        }
        .mfpSheet(item: openSheet) { kind in if let day { sheet(kind, day) } }
        // A sheet opened for one member never goes on with another's data (DIV-2148).
        .onChange(of: day?.memberId) { old, _ in if old != nil { closeSheets() } }
        .task { await model.load() }
        .onAppear { model.onScreen = true }
        // The question of "Registrar tudo" covers the screen without leaving it.
        .onDisappear { if planned?.warning == nil { model.onScreen = false; planned?.leave() } }
        .mfpDayTurn(held: holdsDay) { Task { await model.checkToday() } }
    }

    /// With a sheet open or a change on its way, the day is the one in which the person started.
    var holdsDay: Bool { openSheet != nil || model.busy }

    private func copy(_ meal: Meal) {
        guard model.canChange() else { return }
        copyTo = meal
        Task { await model.loadCopySources(meal) }
    }

    private func closeSheets() {
        planned?.leave()
        pickDate = false; addOpen = false; moreOpen = false; itemOpen = nil; copyTo = nil; planned = nil
    }

    private var openSheet: Sheet? {
        guard let day = model.day else { return nil }
        if pickDate { return .date }
        if addOpen { return .add }
        if moreOpen { return .more }
        if let itemOpen { return .item(itemOpen) }
        if let copyTo, day.diary.value != nil { return .copy(copyTo) }
        if let planned, !planned.left { return .planned(planned) }
        return nil
    }

    @ViewBuilder private func sheet(_ kind: Sheet, _ day: DiaryModel.Day) -> some View {
        switch kind {
        case .date:
            DiaryDatePicker(date: day.date, max: nil, onPick: { d in Task { await model.go(date: d) } }, close: { pickDate = false })
        case .add:
            MfpContainedSheet(T.diaryAddTo, closeLabel: T.commonClose, onDismiss: { addOpen = false }) {
                // The sheet's 16 pt between header and list, and the list's 8 pt between rows (prototype Diario `menuAdd`).
                VStack(spacing: MfpSpace.s2) {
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
                .padding(.horizontal, MfpSpace.s4).padding(.top, MfpSpace.s2)
            }
        case .more:
            MfpContainedSheet(T.navDiary, closeLabel: T.commonClose, onDismiss: { moreOpen = false }) {
                // Bordered rows 8 pt apart, as "Adicionar em" (prototype Diario `maisAcoes`).
                VStack(spacing: MfpSpace.s2) {
                    TapRow(title: T.targetsTitle) { moreOpen = false; onNavigate(.targets) }
                    TapRow(title: T.restrictionsTitle) { moreOpen = false; onNavigate(.restrictions) }
                    TapRow(title: T.diaryNutrientsToday) { moreOpen = false; onNavigate(.nutrients) }
                    if day.canLog {
                        TapRow(title: T.diaryCopyMealFromOtherDay) { moreOpen = false; copy(day.meal) }
                    }
                }
                .padding(.horizontal, MfpSpace.s4).padding(.top, MfpSpace.s2)
            }
        case .item(let entry):
            itemSheet(day, entry)
        case .copy(let meal):
            CopyMealSheet(model: model, day: day, toMeal: meal, close: { copyTo = nil; model.clearError() })
        case .planned(let log):
            PlannedMealSheet(log: log, close: { planned = nil; model.clearError() })
        }
    }

    private func itemSheet(_ day: DiaryModel.Day, _ entry: DiaryEntry) -> some View {
        let firstMeta = DiaryFmt.entryMeta(entry).components(separatedBy: " · ").first ?? ""
        let title = [entry.name, firstMeta].filter { !$0.isEmpty }.joined(separator: " · ")
        return MfpContainedSheet(title, closeLabel: T.commonClose, onDismiss: { itemOpen = nil }) {
            VStack(spacing: MfpSpace.s2) {
                // Who logged it and when shows on "Alterar registro" (prototype Diario `editar`), not on this row (`itemAcoes`).
                TapRow(title: entry.kind == .quick || entry.sourceId == nil ? T.diaryEditEntry : T.diaryEditEntryHint) {
                    itemOpen = nil
                    guard model.canChange() else { return }
                    Task { await model.startEdit(entry) }
                    onNavigate(.editEntry(entry.entryId))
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
                TapRow(title: T.diaryRemove, danger: true) { itemOpen = nil; Task { await model.remove(entry) } }
            }
            .padding(.horizontal, MfpSpace.s4).padding(.top, MfpSpace.s2)
        }
    }
}

/// The day's summary and its meals (prototype Diario `sx-split`): one column on the phone and the narrow iPad; side by
/// side from 840 pt of screen (the 720 pt column of the expanded and large sizes), `minmax(300px, 2fr) 3fr`, 16 apart.
struct DiarySplit: Layout {
    static let wide: CGFloat = 640
    let gap = MfpSpace.s4

    private func columns(_ width: CGFloat) -> (CGFloat, CGFloat)? {
        guard width >= Self.wide else { return nil }
        let first = max(300, (width - gap) * 2 / 5)
        return (first, width - gap - first)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? 0
        if let (a, b) = columns(width), subviews.count == 2 {
            let h1 = subviews[0].sizeThatFits(.init(width: a, height: nil)).height
            let h2 = subviews[1].sizeThatFits(.init(width: b, height: nil)).height
            return CGSize(width: width, height: max(h1, h2))
        }
        let heights = subviews.map { $0.sizeThatFits(.init(width: width, height: nil)).height }
        return CGSize(width: width, height: heights.reduce(0, +) + gap * CGFloat(max(subviews.count - 1, 0)))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        if let (a, b) = columns(bounds.width), subviews.count == 2 {
            subviews[0].place(at: bounds.origin, proposal: .init(width: a, height: nil))
            subviews[1].place(at: CGPoint(x: bounds.minX + a + gap, y: bounds.minY), proposal: .init(width: b, height: nil))
            return
        }
        var y = bounds.minY
        for v in subviews {
            let h = v.sizeThatFits(.init(width: bounds.width, height: nil)).height
            v.place(at: CGPoint(x: bounds.minX, y: y), proposal: .init(width: bounds.width, height: h))
            y += h + gap
        }
    }
}

/// `mfp-nutrition-facts__note` as a line of the panel (12 pt, 8 above).
struct FactsNote: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text).font(MfpFont.sans(12, .caption)).foregroundStyle(MfpColor.textSecondary).padding(.top, MfpSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Whose data: one chip per member, "Você" first (prototypes Diario and MetaNutricional); none in a family of one.
struct MemberChips: View {
    let context: FoodsContext
    let memberId: String
    let onPick: (String) -> Void
    var body: some View {
        let members = context.members
        if members.count > 1 {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: MfpSpace.s2) {
                    // Avatar tone by the member's place in the list, as in the health sections (prototype Diario).
                    ForEach(Array(members.enumerated()), id: \.element.memberId) { i, m in
                        MfpChip(m.memberId == context.memberId ? T.nutritionYou : m.displayName, selected: m.memberId == memberId) {
                            onPick(m.memberId)
                        } leading: {
                            MfpMiniAvatar(m.displayName, tone: i % 4 + 1)
                        }
                        .accessibilityAddTraits(m.memberId == memberId ? .isSelected : [])
                    }
                }
                .padding(.top, 2).padding(.bottom, 4)  // `.sx-members { padding: 2px 0 4px }`
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.nutritionWhoseData)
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
    let onPlanned: (Meal) -> Void

    var body: some View {
        MemberChips(context: day.context, memberId: day.memberId) { m in Task { await model.go(memberId: m) } }
        // Prototype Diario `semConexao`: the stored day, read only, under the member chips (the web's offline banner).
        if !model.isOnline { MfpBanner(T.diaryOfflineBanner, tone: .warning, glyph: MfpGlyph.wifiOff) }
        if !day.isSelf, let member = day.member {
            MfpBanner(member.dependent ? T.diaryDependentBanner(member.displayName) : T.diaryOtherAdultBanner(member.displayName))
        }
        DayNavigation(day: day, onPickDate: onPickDate) { d in Task { await model.go(date: d) } }
        switch day.diary {
        case .loading: EmptyView()
        case .failed: FoodsLoadError { Task { await model.retry() } }
        case .ready(let d):
            if day.future && d.plannedMeals.isEmpty {
                MfpBanner(T.diaryNoMenuForDay, onDismiss: nil) {
                    if navigator?.allows(.menu) != false {
                        MfpButton(T.diaryViewMenu, variant: .text, size: .small, fullWidth: false) { navigator?.go(to: .menu) }
                    }
                }
            }
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
            DiarySplit {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    DaySummary(diary: d, day: day) { onNavigate(.targets) }
                }
                // `.sx-stack`: 12 between the meals.
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    // A planned day says so above the meals, with "Ver o cardápio" (prototype Diario `futuro`).
                    if day.future && !d.plannedMeals.isEmpty {
                        MfpBanner(T.diaryPlannedBanner, glyph: FoodGlyph.calendar, onDismiss: nil) {
                            if navigator?.allows(.menu) != false {
                                MfpButton(T.diaryViewMenu, variant: .secondary, fullWidth: false) { navigator?.go(to: .menu) }
                            }
                        }
                    }
                    ForEach(Meal.allCases, id: \.self) { meal in
                        MealBlock(model: model, day: day, diary: d, meal: meal, onNavigate: onNavigate, onOpen: onOpen, onCopy: onCopy, onPlanned: onPlanned)
                    }
                    // Restriction notes of the day's items come after the meals (prototype Diario).
                    ForEach(d.entries) { e in
                        ForEach(e.warnings, id: \.self) { w in MfpBanner(DiaryFmt.warningNote(e.name, code: w, member: day.memberName), tone: .warning, glyph: MfpGlyph.warning) }
                    }
                }
            }
            // RF-ALI-DIARIO-002 C06: swiping the day changes it, as the arrows (the member chips above keep their own scroll).
            .mfpSwipePages(onPrevious: { Task { await model.go(date: day.date.adding(days: -1)) } },
                           onNext: { Task { await model.go(date: day.date.adding(days: 1)) } })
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
            MfpIconButton(T.diaryPreviousDay, glyph: "M15 18l-6-6 6-6") { go(day.date.adding(days: -1)) }
            Button(action: onPickDate) {
                VStack(spacing: 0) {
                    // Prototype Diario day header: 16 pt 700 title over a 13 pt date, as tall as the chevrons.
                    Text(title).font(MfpFont.sans(16, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                    Text(subtitle).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                }
                .frame(maxWidth: .infinity)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(title), \(subtitle)")
            .accessibilityHint(T.diaryPickAnotherDate)
            MfpIconButton(T.diaryNextDay, glyph: "M9 18l6-6-6-6") { go(day.date.adding(days: 1)) }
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
                MfpButton(T.diaryAdjustTarget, variant: .text, glyph: FoodGlyph.edit, fullWidth: false, action: onTargets)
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
                MfpButton(T.diarySetTarget, variant: .secondary, fullWidth: false, action: onTargets)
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
    let onPlanned: (Meal) -> Void

    var body: some View {
        let summary = diary.meals.first { $0.meal == meal }
        let entries = diary.entries(of: meal)
        let planned = diary.plannedMeals.filter { $0.meal == meal }
        let range = summary?.range.map { T.diaryRecommendedRange(DiaryFmt.kcal($0.minKcal), DiaryFmt.kcal($0.maxKcal)) }
        // The situation shows once the meal has records (prototype Diario: the dinner still ahead has the range only).
        let status = entries.isEmpty ? nil : summary?.status.map { MfpMealStatus(statusText($0), within: $0 == .within) }
        let items: [MfpMealLogItem] = day.future
            ? planned.flatMap(\.lines).map { MfpMealLogItem(id: $0.recipeId, name: $0.recipeName, kcal: "\(DiaryFmt.kcal($0.kcal)) kcal", meta: DiaryFmt.plannedMeta($0.portion, $0.serving)) }
            : entries.map { e in
                let meta = DiaryFmt.dayMeta(day, e)
                return MfpMealLogItem(id: e.entryId, name: e.name, kcal: "\(DiaryFmt.kcal(e.values.kcal)) kcal", meta: meta.isEmpty ? nil : meta,
                                      ingredients: DiaryFmt.entryIngredients(e)) { onOpen(e) }
            }
        let plan = DiaryFmt.offered(day, diary, meal)
        MfpMealLog(name: DiaryFmt.mealName(meal), total: DiaryFmt.kcal(summary?.totalKcal ?? 0), unit: "kcal", items: items, range: range, status: status,
                   onHead: day.future ? nil : { onNavigate(.meal(meal)) }, planned: plan.map(plannedText), hasActions: day.canLog) {
            if let plan {
                MfpButton(T.diaryAtePlanned, variant: .secondary, size: .small, fullWidth: false) { onPlanned(plan.meal) }
                    .disabled(!model.offersPlanned(meal))
            }
        } actions: {
            MfpActionRow(spacing: 4, stackedAlignment: .leading) {
                MfpButton(T.nutritionAdd, variant: .text, size: .small, glyph: MfpGlyph.add, fullWidth: false) { if model.canChange() { onNavigate(.add(meal: meal)) } }
                MfpButton(T.diaryCopyFromOtherDay, variant: .text, size: .small, glyph: FoodGlyph.copy, fullWidth: false) { onCopy(meal) }
            }
        }
    }

    private func plannedText(_ p: PlannedMeal) -> AttributedString {
        var text = AttributedString("\(T.diaryOnTheMenu): ")
        var name = AttributedString(DiaryFmt.plannedName(p))
        name.font = MfpFont.sans(14, .subheadline, .bold)
        text += name
        text += AttributedString(" · \(DiaryFmt.plannedPortion(p.portion, p.serving)) · \(DiaryFmt.kcal(p.kcal)) kcal")
        return text
    }
}

// MARK: - Sheets

/// What "Alterar registro" shows and saves for what is typed: the quantity as kept (nil when it cannot be read), the values
/// and, in a dish, its ingredients in that quantity (RF-ALI-DIARIO-008, RF-ALI-DIARIO-019 C06).
struct EntryEdit {
    let measures: [Measure], quantity: Double?, values: Macros, dish: Dish?
    /// Only what differs from what the entry has.
    let ingredientAmounts: [IngredientAmount]

    init(_ entry: DiaryEntry, food: FoodDetail?, measureId: String, quantity text: String, changed: Dish? = nil) {
        measures = food.map(DiaryFmt.recordableMeasures) ?? []
        let measure = measures.first { $0.measureId == measureId }
        let logged = entry.quantity ?? 1
        // Typed in oz or fl oz for the plain measures in US (RN-ALI-ALIMENTO-011); untouched, as logged.
        let untouched = text == Fmt.typed(FoodUnits.typedQuantity(logged, entry.measureId)) && measureId == (entry.measureId ?? "")
        let q = untouched ? logged : DiaryFmt.parseQuantity(text).flatMap { FoodUnits.storedQuantity($0, measureId) }
        quantity = q
        let start = entry.ingredients.map { Dish(portion: entry.baseAmount ?? logged, ingredients: $0) }
        let kept = changed ?? start
        let made = q.flatMap { q -> Dish? in
            guard let start else { return nil }
            let portion = untouched ? start.portion : measure.map { $0.baseAmount * q } ?? start.portion * q / logged
            return kept?.at(portion: portion)
        } ?? kept
        dish = made
        ingredientAmounts = made.flatMap { made in start.map { made.settled.changes(from: $0) } } ?? []
        if entry.kind == .quick || q == nil {
            values = entry.values
        } else if let made {
            values = made.values
        } else if let food, let measure {
            values = FoodRules.scale(food.per100, measure.baseAmount * q!)
        } else {
            values = entry.values * (q! / logged)
        }
    }
}

/// "Alterar registro" (RF-ALI-DIARIO-008; prototype Diario `editar`): the entry in a panel, with how much, the measure and
/// the meal, and the calories it will have; "Salvar" in the dock.
struct EditEntryPage: View {
    let model: DiaryModel
    let entry: DiaryEntry
    let who: String?
    let close: () -> Void
    @State private var quantity: String
    @State private var measureId: String
    @State private var meal: Meal
    @State private var picking: Picking?
    /// The ingredients as the member changed them; nil until then (RF-ALI-DIARIO-019 C06).
    @State private var changed: Dish?
    /// Quick calories (RF-ALI-DIARIO-020).
    @State private var quick: QuickCalories
    /// The entry as the page opened: the diary is read again meanwhile, and a field nobody touched must not undo a change made
    /// elsewhere (RN-ALI-DIARIO-023).
    @State private var opened: DiaryEntry
    private enum Picking: Hashable { case measure, meal }

    /// `opened`: for the tests, the entry as it was when the page opened, with the diary read again since.
    init(model: DiaryModel, entry now: DiaryEntry, opened: DiaryEntry? = nil, who: String?, close: @escaping () -> Void) {
        let entry = opened ?? now
        self.model = model; self.entry = now; self.who = who; self.close = close
        _quantity = State(initialValue: Fmt.typed(FoodUnits.typedQuantity(entry.quantity ?? 1, entry.measureId)))
        _measureId = State(initialValue: entry.measureId ?? "")
        _meal = State(initialValue: entry.meal)
        _quick = State(initialValue: QuickCalories(entry))
        _opened = State(initialValue: entry)
    }

    var body: some View {
        let hasQuantity = entry.kind != .quick
        let food = model.editFood.flatMap { entry.kind == .food && $0.foodId == entry.sourceId ? $0 : nil }
        let edit = EntryEdit(opened, food: food, measureId: measureId, quantity: quantity, changed: changed)
        let measures = edit.measures, q = edit.quantity, values = edit.values
        let measureOptions = measures.map { (id: $0.measureId, name: DiaryFmt.measureOption($0, liquid: food?.liquid ?? false)) }
        let mealOptions = Meal.allCases.map { (id: $0.rawValue, name: DiaryFmt.mealName($0)) }
        let total = BigCalories(value: DiaryFmt.kcal(values.kcal))
        // A dish page has the prototype's `sx-stack` (12 pt); a plain food keeps the page's 16, as in the web.
        FoodsPage(title: T.diaryEditEntry, large: true, onBack: close, spacing: edit.dish != nil ? MfpSpace.s3 : MfpSpace.s4, top: 7) {
            if edit.dish != nil, let diary = model.day?.diary.value {
                DaySummaryCompact(targets: diary.targets, totals: diary.totals.with(values, without: entry.values))
            }
            Panel {
                // The prototype's `h2` and `.sx-note` keep 12 pt between them (`margin-block-end` of the heading).
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    PanelHeading(entry.name)
                    Note(DiaryFmt.entryLine(entry, who: who))
                }
                // Above the quantity in a dish, whose bars come next (prototype `editarFlexivel`).
                if edit.dish != nil { total }
                if hasQuantity {
                    // 120 pt for how much and the measure beside it (prototype `.sx-qty`).
                    MfpQuantityRow { width in
                        MfpField(T.diaryQuantity, text: $quantity, error: q == nil ? FoodUnits.quantityError(quantity) : nil, kind: .decimal)
                            .frame(width: measures.isEmpty && edit.dish == nil ? nil : width)
                        if !measures.isEmpty {
                            PickerField(label: T.nutritionMeasure, value: measureId, options: measureOptions, chevron: false) { picking = .measure }
                        } else if edit.dish != nil {
                            PickerField(label: T.nutritionMeasure, value: "one", options: [(id: "one", name: DiaryFmt.measureLabel(entry.measureName, 1))], chevron: false) {}
                        }
                    }
                } else {
                    QuickFields(form: $quick, showErrors: true, macrosTop: 1)
                }
                PickerField(label: T.nutritionMeal, value: meal.rawValue, options: mealOptions, chevron: false) { picking = .meal }
                if hasQuantity {
                    VStack(alignment: .leading, spacing: MfpSpace.s3) {
                        if edit.dish == nil { total }
                        Note([T.foodsCarbsShort(Fmt.grams(values.carbsG)), T.foodsProteinShort(Fmt.grams(values.proteinG)),
                              T.foodsFatShort(Fmt.grams(values.fatG))].joined(separator: " · "))
                    }
                    .accessibilityElement(children: .combine)
                }
            }
            if let dish = edit.dish {
                let member = model.day.flatMap { $0.isSelf ? nil : $0.memberName }
                DishIngredients(dish: dish, planned: PlannedDish(entry, in: model.day?.diary.value, memberName: member)) { changed = $0 }
            }
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        } dock: {
            FoodsDock(title: T.commonSave, busy: model.busy) {
                let changes = hasQuantity ? nil : quick.changes(from: opened)
                guard hasQuantity ? q != nil : changes != nil else { return }
                Task {
                    if await model.saveEdit(opened, meal: meal, measureId: measureId.isEmpty ? nil : measureId, quantity: hasQuantity ? q : nil,
                                            ingredientAmounts: edit.ingredientAmounts, quick: changes, now: entry) { close() }
                }
            }
        }
        .mfpSheet(item: picking) { kind in
            switch kind {
            case .measure:
                PickerSheet(label: T.nutritionMeasure, value: measureId, options: measureOptions, pick: { measureId = $0 }, close: { picking = nil })
            case .meal:
                PickerSheet(label: T.nutritionMeal, value: meal.rawValue, options: mealOptions, pick: { if let m = Meal(rawValue: $0) { meal = m } }, close: { picking = nil })
            }
        }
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
                    // Prototype Diario `copiarRefeicao`: the hint inset from the rows and 24 pt above them.
                    Note(T.diaryCopyHint).padding(.horizontal, 15).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s3)
                    if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
                    if other {
                        let (dayTitle, subtitle) = DiaryFmt.dayTitle(otherDate, today: day.today)
                        PickerField(label: T.diaryDate, value: "v", options: [(id: "v", name: "\(dayTitle), \(subtitle)")]) { picking = .date }
                        PickerField(label: T.nutritionMeal, value: otherMeal.rawValue, options: mealOptions) { picking = .meal }
                        MfpButton(T.diaryCopyTo, busy: model.busy) { copy(otherDate, otherMeal) }
                    } else {
                        // 8 pt between the rows, "Escolher outra data" included.
                        VStack(spacing: MfpSpace.s2) {
                            switch model.copySources {
                            case .loading: FoodsLoading(what: T.navDiary)
                            case .failed: EmptyView()
                            case .ready(let sources):
                                ForEach(sources, id: \.date) { s in
                                    let names = s.entries.enumerated().map { $0.offset == 0 ? $0.element.name : Fmt.lower($0.element.name) }.joined(separator: ", ")
                                    let kcal = s.entries.reduce(0) { $0 + $1.values.kcal }
                                    TapRow(title: "\(DiaryFmt.shortDay(s.date, today: day.today)) · \(DiaryFmt.mealName(toMeal))",
                                           meta: "\(names) · \(DiaryFmt.kcal(kcal)) kcal") { copy(s.date, toMeal) }
                                }
                            }
                            TapRow(title: T.diaryPickAnotherDate) { other = true }
                        }
                    }
                }
                .padding(.horizontal, 20)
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

func nutrientRows(_ sums: [NutrientSum], _ totals: Macros) -> [MfpNutritionRow] {
    func row(_ s: NutrientSum, _ level: MfpNutritionLevel) -> MfpNutritionRow {
        MfpNutritionRow(id: s.id, label: level == .child ? childName(s.id) : Fmt.nutrientName(s.id), value: "\(Fmt.num(s.value)) \(Fmt.nutrientUnit(s.id))", level: level, partial: s.missing > 0)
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

/// A child row's name under its parent ("Saturada" under "Gordura"), as the prototype and the web.
func childName(_ id: String) -> String {
    switch id {
    case "saturated-fat": T.nutritionSaturated
    case "unsaturated-fat": T.nutritionUnsaturated
    default: Fmt.nutrientName(id)
    }
}

/// A detail page over the day of the diary: shows `content` once the day is there.
private struct DiaryDetailPage<Content: View>: View {
    let title: String
    var large = false
    let model: DiaryModel
    let onBack: () -> Void
    @ViewBuilder let content: (DiaryModel.Day, FoodDiary) -> Content

    var body: some View {
        FoodsPage(title: title, large: large, onBack: onBack) {
            if model.loadingDay {
                FoodsLoading(shape: .item, what: title)
            } else if let day = model.day, let diary = day.diary.value {
                content(day, diary)
            } else {
                FoodsLoadError { Task { await model.retry() } }
            }
        }
        .mfpDayTurn { Task { await model.checkToday(follow: false) } }
    }
}

/// Detalhe da refeição (RF-ALI-DIARIO-016).
struct MealDetailView: View {
    let model: DiaryModel
    let meal: Meal
    let onBack: () -> Void
    let onNavigate: (FoodsScreen) -> Void

    var body: some View {
        DiaryDetailPage(title: DiaryFmt.mealName(meal), large: true, model: model, onBack: onBack) { day, diary in
            let entries = diary.entries(of: meal)
            let summary = diary.meals.first { $0.meal == meal }
            let sum = totalOf(entries)
            let split = FoodRules.calorieSplit(sum)
            let sums = sumNutrients(entries)
            // Total and split on the left; from the expanded size the items, the nutrients and "Adicionar à refeição" on
            // the right (prototype Diario `refeicao`, `sx-split`).
            // 12 pt between the panels of a column (`sx-stack`), 16 pt between the columns.
            DiarySplit {
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    // "Café da manhã · hoje", the total, the range with the status and how much of it (prototype Diario `refeicao`).
                    Panel {
                        Note("\(DiaryFmt.mealName(meal)) · \(Fmt.lower(DiaryFmt.dayTitle(day.date, today: day.today).0))")
                        BigCalories(value: DiaryFmt.kcal(sum.kcal))
                        if summary?.range != nil || summary?.status != nil {
                            HStack {
                                if let r = summary?.range { Note(T.diaryRecommendedRange(DiaryFmt.kcal(r.minKcal), DiaryFmt.kcal(r.maxKcal))) }
                                Spacer(minLength: MfpSpace.s2)
                                if let s = summary?.status { MfpBadge(statusText(s), tone: s == .within ? .success : .neutral) }
                            }
                        }
                        if let r = summary?.range, r.maxKcal > 0 {
                            MfpProgressBar(T.diaryMealTotal, value: min(1, sum.kcal / r.maxKcal), showLabel: false)
                        }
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
                }
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    // The items as in the day's meal: name and measure, the calories on the right.
                    Panel {
                        PanelHeading(T.diaryItems)
                        MfpMealLogItems(entries.map { e in
                            let meta = DiaryFmt.entryMeta(e)
                            return MfpMealLogItem(id: e.entryId, name: e.name, kcal: "\(DiaryFmt.kcal(e.values.kcal)) kcal", meta: meta.isEmpty ? nil : meta,
                                                  ingredients: DiaryFmt.entryIngredients(e))
                        })
                    }
                    Panel {
                        PanelHeading(T.diaryMealNutrients)
                        MfpNutritionFacts(nutrientRows(sums, sum))
                        // The notes are the panel's own lines (`sx-panel` gap and the note's 8 pt), as the prototype.
                        ForEach(partialNotes(sums), id: \.self) { FactsNote($0) }
                    }
                    if day.canLog {
                        // As the prototype's `mfp-cluster`: as wide as its text, with the plus, at the column's start.
                        MfpButton(T.diaryAddToMeal, variant: .secondary, glyph: MfpGlyph.add, fullWidth: false) {
                            if model.canChange() { onNavigate(.add(meal: meal)) }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
            }
        }
    }
}

/// Nutrientes de hoje (RF-ALI-DIARIO-012).
struct NutrientsView: View {
    let model: DiaryModel
    let onBack: () -> Void

    var body: some View {
        DiaryDetailPage(title: T.diaryNutrientsToday, large: true, model: model, onBack: onBack) { _, diary in
            let sums = sumNutrients(diary.entries)
            Panel {
                PanelHeading(T.diaryNutrientsToday)
                MfpNutritionFacts(nutrientRows(sums, diary.totals))
                        // The notes are the panel's own lines (`sx-panel` gap and the note's 8 pt), as the prototype.
                        ForEach(partialNotes(sums), id: \.self) { FactsNote($0) }
            }
            // Under the panel (prototype Diario `nutrientes`).
            Note(T.diaryValuesFrozen)
        }
    }
}
