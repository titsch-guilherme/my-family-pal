import MFPDesignSystem
import SwiftUI

// "Montar passo a passo" (prototype Cardapio, states montarInicio to montarSubstituir), as the web's PlanPage and PlanDay:
// the week and the meals to plan, a step for each day and the summary that creates the draft. RF-ALI-CARDAPIO-016, -017, -021.

/// "Metas de Guilherme e Marina. Sem leite para Guilherme e dieta vegetariana para Marina."; nil without anything to say.
func consideredText(_ s: MenuPlanModel.State) -> String? {
    let withTarget = s.context.members.filter { s.targets[$0.memberId] != nil }.map(\.displayName)
    let restricted = s.restrictions.contains { $0.diet != nil || !$0.excludedAllergens.isEmpty }
    let respected = tableRestrictionsText(s.context.members, s.restrictions)
    let parts = (withTarget.isEmpty ? [] : [T.menuPlanTargetsOf(listText(withTarget))])
        + (restricted ? ["\(respected.prefix(1).uppercased(with: MFmt.locale))\(respected.dropFirst())."] : [])
    return parts.isEmpty ? nil : parts.joined(separator: " ")
}

/// The bar of the days: what each step says and the line under them.
@MainActor func planSteps(_ s: MenuPlanModel.State, _ plan: PlanDraft) -> (steps: [(MfpStepProgress.Step, String)], caption: String) {
    let days = s.days
    let steps = days.map { d -> (MfpStepProgress.Step, String) in
        let name = MFmt.dayLong(d)
        if s.step == .day(d) { return (.current, T.menuPlanCurrentDay(name)) }
        return plan.isReady(d) ? (.done, T.menuPlanReadyDay(name)) : (.pending, name)
    }
    guard case .day(let d) = s.step, let i = days.firstIndex(of: d) else { return (steps, T.menuPlanWeekSummary) }
    return (steps, T.menuPlanDayCount(String(i + 1), String(days.count)))
}

/// "Copiar de segunda", or "Copiar de domingo, 13" when it comes from a menu that exists.
func copyTitle(_ source: CopySource) -> String {
    T.menuPlanCopyFrom(source.fromMenu ? MFmt.dayInText(source.date) : MFmt.weekdayInText(source.date))
}

/// The calculation that failed; the choices are kept on the device.
func planErrorText(_ e: ActionError) -> String { e.code == "network" ? T.menuPlanOffline : commandErrorText(e) }

/// "1 refeição sem escolha."
func missingText(_ count: Int) -> String { count == 1 ? T.menuPlanMissingOne : T.menuPlanMissing(String(count)) }

struct MenuPlanView: View {
    @Bindable var model: MenuPlanModel
    /// Back to the menu, on the week that was being planned.
    let onBack: () -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        MenuPage(title: T.menuPlanTitle, overline: MFmt.weekRange(model.weekStart), onBack: { if model.waiting != nil || !model.back() { onBack() } }, spacing: MfpSpace.s3) {
            switch model.state {
            case .loading: MenuLoading(shape: .day)
            case .failed: MenuLoadError { Task { await model.retry() } }
            case .ready(nil): EmptyView()
            case .ready(.some(let s)): step(s)
            }
        } dock: {
            if let s = model.content, model.waiting == nil { dock(s) }
        }
        .id(model.content?.step)  // each step starts at the top
        .mfpSheet(item: model.repeatConflicts.isEmpty ? model.sheet : nil) { kind in if let s = model.content, let d = model.day { sheet(kind, s, d) } }
        .mfpDialog(isPresented: Binding(get: { !model.repeatConflicts.isEmpty }, set: { if !$0 { model.cancelRepeat() } })) { conflictDialog }
        .mfpDialog(isPresented: $model.replacing) { replaceDialog }
        .task {
            await model.load()
            if model.state == .ready(nil) { onBack() }  // C13: only the adults plan, and not a week that is over
        }
        // Each change of the plan asks the service again; the question before is dropped.
        .task(id: model.questions) { await model.loadPreviews() }
    }

    @ViewBuilder private func step(_ s: MenuPlanModel.State) -> some View {
        if let waiting = model.waiting {
            GeneratingPanel(ready: waiting == .ready) { model.finishCompleting() }
        } else if let plan = s.plan, s.step != .start {
            let progress = planSteps(s, plan)
            MfpStepProgress(steps: progress.steps, label: progress.caption,
                            summary: .init(label: T.menuPlanWeekSummary, current: s.step == .summary, enabled: true)) { model.go(index: $0) }
                .accessibilityElement(children: .contain)
                .accessibilityLabel(T.menuPlanDaysOfWeek)
            if case .day(let d) = s.step { dayStep(s, plan, d) } else { summary(s, plan) }
        } else {
            start(s)
        }
    }

    private func dock(_ s: MenuPlanModel.State) -> some View {
        MfpActionDock {
            Group {
                switch s.step {
                case .start: MfpButton(T.menuPlanBegin, large: true) { Task { await model.begin() } }.disabled(s.meals.isEmpty)
                case .day(let d):
                    MfpButton(d == s.days.last ? T.menuPlanToSummary : T.diaryNextDay, large: true) { model.next() }.disabled(model.previewError != nil)
                case .summary:
                    MfpButton(T.menuPlanCreate, busy: model.busy, large: true) { Task { if await model.create() { onBack() } } }.disabled(!model.canCreate)
                }
            }
            .frame(minWidth: sizeClass == .regular ? 280 : nil)
        }
    }

    // MARK: The first step

    @ViewBuilder private func start(_ s: MenuPlanModel.State) -> some View {
        let before = s.weekStart.adding(weeks: -1)
        HStack {
            MfpIconButton(T.menuPreviousWeek, glyph: MenuGlyph.chevronLeft) { Task { await model.goWeek(before) } }.disabled(!model.canGoWeek(before))
            VStack(spacing: 0) {
                Text(MFmt.weekTitle(s.weekStart, today: s.today)).font(MfpFont.sans(16, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                Text(MFmt.weekRange(s.weekStart)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            .frame(maxWidth: .infinity)
            .accessibilityElement(children: .combine)
            MfpIconButton(T.menuNextWeek, glyph: MenuGlyph.chevronRight) { Task { await model.goWeek(s.weekStart.adding(weeks: 1)) } }
        }
        Note(T.menuPlanIntro)
        Panel(label: T.menuPlanMealsToPlan) {
            // sx-fieldset: the legend 4 above the choices, which are 8 apart.
            VStack(alignment: .leading, spacing: MfpSpace.s1) {
                PanelHeading(T.menuPlanMealsToPlan)
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    ForEach(Meal.allCases, id: \.self) { m in
                        MfpCheckbox(MFmt.mealName(m), isOn: Binding(get: { s.meals.contains(m) }, set: { _ in model.toggle(m) }))
                    }
                }
            }
        }
        if let text = consideredText(s) {
            Panel(label: T.menuPlanConsidered) {
                PanelHeading(T.menuPlanConsidered)
                Note(text)
            }
        }
    }

    // MARK: A day

    @ViewBuilder private func dayStep(_ s: MenuPlanModel.State, _ plan: PlanDraft, _ day: MenuDay) -> some View {
        // With accessibility text the action goes under the day, which would break inside the word beside it.
        let header = typeSize.isAccessibilitySize ? AnyLayout(VStackLayout(alignment: .leading, spacing: MfpSpace.s1)) : AnyLayout(HStackLayout(spacing: MfpSpace.s3))
        header {
            DishTitle(MFmt.dayLong(day)).frame(maxWidth: .infinity, alignment: .leading)
            MfpButton(T.menuPlanComplete, variant: .text, size: .small, fullWidth: false) { Task { await model.complete() } }
                .layoutPriority(1)  // one line; the day wraps first
        }
        completeFailed
        if let e = model.previewError { retryBanner(planErrorText(e)) { Task { await model.loadPreviews() } } }
        MenuViewport { viewport in
            let coverage = VStack(alignment: .leading, spacing: MfpSpace.s3) {
                if let c = model.preview?.coverage, !c.isEmpty { PlanCoverage(context: s.context, coverage: c, complete: model.isDayCalculated) }
                if !plan.isReady(day) { Note(T.menuPlanPartial) }
            }
            let meals = VStack(alignment: .leading, spacing: MfpSpace.s3) { ForEach(plan.meals, id: \.self) { slot(s, plan, day, $0) } }
            if viewport >= menuSplitWidth {
                HStack(alignment: .top, spacing: MfpSpace.s4) {
                    coverage.frame(width: menuCoverageWidth(viewport))
                    meals
                }
            } else {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    coverage
                    meals
                }
            }
        }
        .padding(.top, MfpSpace.s1)  // the day's title is 16 above, not 12
    }

    @ViewBuilder private var completeFailed: some View {
        if let e = model.completeError { retryBanner(planErrorText(e)) { Task { await model.complete() } } }
    }

    private func retryBanner(_ text: String, _ retry: @escaping () -> Void) -> some View {
        MfpBanner(text, tone: .danger, onDismiss: nil) { MfpButton(T.commonRetry, variant: .text, fullWidth: false, action: retry) }
    }

    @ViewBuilder private func slot(_ s: MenuPlanModel.State, _ plan: PlanDraft, _ day: MenuDay, _ meal: Meal) -> some View {
        if let choice = plan.choice(day, meal) {
            if choice.content != nil {
                done(s, meal, choice)
            } else {
                Button { Task { await model.swap(meal) } } label: { MfpListItem(MFmt.mealName(meal), meta: T.menuPlanSkipped, showsTrailing: false) }.buttonStyle(.plain)
            }
        } else if meal == model.openMeal {
            open(meal)
        } else {
            Button { model.open(meal) } label: { MfpListItem(MFmt.mealName(meal), meta: T.menuPlanToChoose, showsTrailing: false) }.buttonStyle(.plain)
        }
    }

    /// What each one eats of a dish or of an item.
    private func people(_ s: MenuPlanModel.State, _ amountOf: @escaping (String) -> String) -> some View {
        MfpCluster(spacing: 14, lineSpacing: 6) {
            ForEach(s.context.members, id: \.memberId) { m in
                HStack(spacing: 6) {
                    MfpMiniAvatar(m.displayName, tone: toneOf(s.context, m.memberId))
                    Text(amountOf(m.memberId)).font(MfpFont.sans(13, .footnote, .medium)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("\(MFmt.memberName(s.context, m.memberId, me: s.context.memberId)): \(amountOf(m.memberId))")
            }
        }
    }

    /// One of the several items of a meal (prototype Cardapio, `montarVarios`): each one is taken out on its own.
    private func itemRow(_ s: MenuPlanModel.State, _ meal: Meal, _ item: PickedItem) -> some View {
        let planned = model.plannedItem(meal, item.itemId), name = item.name ?? planned?.name ?? ""
        return HStack(alignment: .top, spacing: MfpSpace.s2) {
            VStack(alignment: .leading, spacing: 6) {
                Text(name).font(MfpFont.sans(15, .body, .semibold)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.3, size: 15)
                if let planned { people(s) { MFmt.plannedItem(planned, $0) } }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            MfpIconButton(T.menuRemoveItemNamed(MFmt.nameInText(name)), glyph: MfpGlyph.close) { Task { await model.remove(item.itemId, meal) } }
                .padding(.top, -6).padding(.trailing, -10)
        }
        .padding(.top, MfpSpace.s2 + 1).padding(.bottom, MfpSpace.s2)
        .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
    }

    /// A chosen meal: the dish, or its items, and what each one eats.
    private func done(_ s: MenuPlanModel.State, _ meal: Meal, _ choice: MealChoice) -> some View {
        let planned = model.planned(meal)
        // The same food in two measures is one item for who eats it.
        let items = choice.items.reduce(into: [PickedItem]()) { all, i in if !all.contains(where: { $0.itemId == i.itemId }) { all.append(i) } }
        let several = items.count > 1, only = several ? nil : items.first.flatMap { model.plannedItem(meal, $0.itemId) }
        return VStack(alignment: .leading, spacing: MfpSpace.s2) {
            HStack(spacing: MfpSpace.s3) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(MFmt.mealName(meal).uppercased(with: MFmt.locale)).font(MfpFont.sans(12, .caption, .bold)).tracking(0.72).foregroundStyle(MfpColor.textSecondary)
                        .mfpLineHeight(1.3, size: 12)
                    Text(several ? T.menuItemCount(String(items.count)) : planned?.recipeName ?? model.title(choice)).font(MfpFont.sans(17, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                        .mfpLineHeight(1.3, size: 17).padding(.bottom, 4)
                        .accessibilityAddTraits(.isHeader)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                MfpStrokeIcon(MenuGlyph.check, size: 16).foregroundStyle(MfpColor.successFg)
                    .frame(width: 28, height: 28).background(MfpColor.successBg, in: .circle)
                    .accessibilityHidden(true)
            }
            if let planned { people(s) { MFmt.plannedAmount(planned, $0) } } else if let only { people(s) { MFmt.plannedItem(only, $0) } }
            if several { VStack(spacing: 0) { ForEach(items, id: \.itemId) { itemRow(s, meal, $0) } } }
            if items.count >= MenuRules.mealItemsMax { Note(T.menuMealFull) }
            MfpCluster(spacing: 4) {
                if !several {
                    MfpButton(T.diarySwap, variant: .text, size: .small, fullWidth: false) { Task { await model.swap(meal) } }
                        .accessibilityLabel(T.menuPlanSwapNamed(MFmt.mealInText(meal)))
                }
                MfpButton(T.menuAddItem, variant: .text, size: .small, fullWidth: false) { model.openSearch(meal) }
                    .accessibilityLabel(T.menuAddItemTo(MFmt.mealInText(meal)))
                    .disabled(!model.canAdd(meal))
                if s.days.count > 1 {
                    MfpButton(T.menuRepeatOtherDays, variant: .text, size: .small, fullWidth: false) { model.openRepeat(meal) }
                        .accessibilityLabel(T.menuPlanRepeatNamed(MFmt.mealInText(meal)))
                }
            }
            .padding(.leading, -12)
        }
        // 14/16/6 inside the border of 1.
        .padding(.horizontal, MfpSpace.s4 + 1).padding(.top, 15).padding(.bottom, 7)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
        .accessibilityElement(children: .contain)
    }

    /// The meal being chosen: the day before, the search, three suggestions, or nothing.
    private func open(_ meal: Meal) -> some View {
        Panel(label: MFmt.mealName(meal)) {
            PanelHeading(MFmt.mealName(meal))
            if let source = model.copySource {
                MfpButton(copyTitle(source), variant: .outline, size: .small, glyph: MenuGlyph.copy, fullWidth: false) { Task { await model.openCopy() } }.glyphSize(18)
            }
            MfpButton(T.addFoodSearchPlaceholder, variant: .outline, size: .small, glyph: MenuGlyph.search, fullWidth: false) { model.openSearch(meal) }.glyphSize(18)
            if let suggestions = model.suggestions {
                Note(suggestions.isEmpty ? T.menuPlanNoSuggestions : T.menuPlanSuggestions)
                VStack(spacing: MfpSpace.s2) {
                    ForEach(Array(suggestions.enumerated()), id: \.element.recipeId) { i, r in
                        Button { Task { await model.choose(meal, r.recipeId) } } label: {
                            MfpListItem(r.name, meta: MFmt.macrosLine(r.perServing), trailing: { MfpStrokeIcon(MenuGlyph.plus, size: 22, lineWidth: 1.83).foregroundStyle(MfpColor.textSecondary) })
                                .seal(i == 0 ? T.menuPlanBest : nil)
                        }
                        .buttonStyle(.plain)
                    }
                }
            } else if model.previewError == nil {
                MenuLoading(shape: .list, what: MFmt.mealName(meal))
            }
            MfpButton(T.menuPlanSkip, variant: .text, size: .small, fullWidth: false) { Task { await model.choose(meal, nil) } }
                .padding(.leading, -12)
        }
    }

    // MARK: The summary

    @ViewBuilder private func summary(_ s: MenuPlanModel.State, _ plan: PlanDraft) -> some View {
        let missing = plan.missing(s.days)
        VStack(alignment: .leading, spacing: 0) {
            DishTitle(T.menuPlanWeekTitle)
            Note(T.menuPlanWeekHint(MFmt.weekRange(s.weekStart)))
        }
        completeFailed
        if let e = model.error, e.code != "menu-exists" { MfpBanner(commandErrorText(e), tone: .danger) }
        if missing > 0 {
            MfpBanner(missingText(missing), tone: .warning, glyph: MenuGlyph.warning, onDismiss: nil) {
                MfpButton(T.menuPlanComplete, variant: .secondary, fullWidth: false) { Task { await model.complete() } }
            }
        }
        if model.previewError != nil { retryBanner(T.menuPlanOffline) { Task { await model.loadPreviews() } } }
        // mfp-nutri-grid: one column on the phone, two from 600 and three from 1200 of window (1000 of page), 12 apart.
        MenuViewport { viewport in
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(minimum: 0), spacing: MfpSpace.s3, alignment: .top), count: viewport >= 1000 ? 3 : viewport >= 520 ? 2 : 1), spacing: MfpSpace.s3) {
                ForEach(s.days, id: \.self) { d in dayCard(s, plan, d) }
            }
        }
        if s.days.contains(where: { !model.coverage($0).isEmpty }) { Note(T.menuPlanLegend) }
    }

    private func dayCard(_ s: MenuPlanModel.State, _ plan: PlanDraft, _ day: MenuDay) -> some View {
        let coverage = model.coverage(day)
        return Button { model.go(.day(day)) } label: {
            VStack(alignment: .leading, spacing: 2) {
                Text(MFmt.dayLong(day)).font(MfpFont.sans(15, .body, .bold)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.3, size: 15)
                ForEach(plan.meals, id: \.self) { m in
                    Text(model.choiceText(day, m)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                }
                if !coverage.isEmpty {
                    MfpCluster(spacing: MfpSpace.s4) {
                        ForEach(s.context.members, id: \.memberId) { m in
                            if let c = coverage.first(where: { $0.memberId == m.memberId }) { MemberShare(context: s.context, member: m, coverage: c) }
                        }
                    }
                    .padding(.top, 6)
                }
            }
            .multilineTextAlignment(.leading)
            .padding(.horizontal, MfpSpace.s4 + 1).padding(.vertical, MfpSpace.s3 + 1)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
        .accessibilityHint(T.menuPlanChangeDay(MFmt.dayInText(day)))
    }

    // MARK: Sheets and dialogs

    @ViewBuilder private func sheet(_ kind: MenuPlanModel.Sheet, _ s: MenuPlanModel.State, _ day: MenuDay) -> some View {
        switch kind {
        case .copy:
            if let meal = model.openMeal, let source = model.copySource { copySheet(s, day, meal, source) }
        case .repeatMeal(let meal):
            MfpContainedSheet(T.menuPlanRepeatTitle(MFmt.mealInText(meal), MFmt.weekdayInText(day)), closeLabel: T.commonClose, onDismiss: { model.cancelRepeat() }) {
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    Note(T.menuPlanRepeatBody(s.plan?.choice(day, meal).map(model.title) ?? ""))
                    ForEach(s.days.filter { $0 != day }, id: \.self) { d in
                        MfpCheckbox(MFmt.dayLong(d), isOn: Binding(get: { model.repeatDays.contains(d) }, set: { _ in model.toggleRepeatDay(d) }))
                    }
                    MfpButton(repeatButtonText(model.repeatDays.count)) { Task { await model.repeatMeal() } }.disabled(model.repeatDays.isEmpty)
                }
                .mfpSheetChoice("days", model.repeatDays)
                .padding(.horizontal, MfpSpace.s5 + MfpSpace.s4).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s4)
            }
        }
    }

    private func copySheet(_ s: MenuPlanModel.State, _ day: MenuDay, _ meal: Meal, _ source: CopySource) -> some View {
        MfpContainedSheet(copyTitle(source), closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                if source.fromMenu {
                    Text(source.date < s.weekStart ? T.menuPlanFromLastWeek : T.menuPlanFromThisWeek)
                        .font(MfpFont.sans(13, .footnote, .bold)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                }
                Note(T.menuPlanCopyFor(MFmt.mealInText(meal), MFmt.weekdayInText(day)))
                let unread = source.meals.contains { !model.canCopy($0) }
                if unread, case .failed = model.copyWarnings { retryBanner(T.commonLoadError) { Task { await model.loadCopyWarnings() } } }
                VStack(spacing: MfpSpace.s2) {
                    ForEach(source.meals, id: \.meal) { m in
                        Button { Task { await model.choose(meal, content: m.content) } } label: {
                            // Bringing the dinner to the lunch is the point here: only a restriction is worth a warning.
                            MfpListItem(model.title(m), meta: MFmt.mealName(m.meal), showsTrailing: false)
                                .notice(MFmt.restrictionNotice(model.warnings(copying: m), s.context.members, s.restrictions))
                        }
                        .buttonStyle(.plain)
                        .disabled(!model.canCopy(m))
                    }
                }
                MfpButton(T.menuPlanCopyDay, variant: .outline) { Task { await model.copyDay() } }.disabled(unread)
                Note(T.menuPlanCopyDayHint)
            }
            .padding(.horizontal, MfpSpace.s5 + MfpSpace.s4).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s4)
        }
    }

    private var conflictDialog: some View {
        let meal: Meal? = if case .repeatMeal(let m) = model.sheet { m } else { nil }
        return MfpDialog(T.menuPlanChangeTitle, actions: [
            MfpDialogAction(T.menuPlanKeepChosen) { Task { await model.repeatMeal(replacing: false) } },
            MfpDialogAction(T.diarySwap, variant: .primary) { Task { await model.repeatMeal(replacing: true) } },
        ], onDismiss: { model.cancelRepeat() }) {
            MfpDialogBody(T.menuPlanChangeBody(meal.map(MFmt.mealInText) ?? "", listText(model.repeatConflicts.map(MFmt.weekdayInText))))
        }
    }

    private var replaceDialog: some View {
        MfpDialog(T.menuPlanReplaceTitle, actions: [
            MfpDialogAction(T.commonCancel) { model.replacing = false },
            MfpDialogAction(T.menuReplace, variant: .primary, busy: model.busy) { Task { if await model.create(replaceExisting: true) { onBack() } } },
        ], onDismiss: { model.replacing = false }) {
            MfpDialogBody(T.menuPlanReplaceBody(MFmt.weekRangeShort(model.weekStart)))
        }
    }
}

extension MenuPlanModel {
    /// The dish chosen, or its items by name.
    func title(_ choice: MealChoice) -> String {
        choice.recipeId.map { dish($0)?.name ?? "" } ?? MFmt.plateName(choice.items.map { $0.name ?? "" })
    }

    /// What was chosen for a meal in the card of its day, "Sem planejar" or "Sem escolha".
    func choiceText(_ day: MenuDay, _ meal: Meal) -> String {
        guard let choice = plan?.choice(day, meal) else { return T.menuPlanNoChoice }
        return choice.content == nil ? T.menuPlanSkipped : title(choice)
    }
}

/// How much of each target the day covers; the macros only when the day is complete.
struct PlanCoverage: View {
    let context: MenuContext, coverage: [Coverage], complete: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            ForEach(context.members, id: \.memberId) { m in
                if let c = coverage.first(where: { $0.memberId == m.memberId }) { row(m, c) }
            }
        }
        .padding(MfpSpace.s3 + 1)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background {
            RoundedRectangle(cornerRadius: MfpRadius.lg).fill(MfpColor.bgSurface).shadow(color: .black.opacity(0.12), radius: 4, y: 3)  // as DayImpact
        }
        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.menuPlanDayCoverage)
    }

    @ViewBuilder private func seal(_ c: Coverage, _ percent: String) -> some View {
        if complete, c.isTargetMet { MfpBadge(T.menuTargetMet, tone: .success).padding(.vertical, -3) }
        if c.hasKcalTarget { Text(T.menuCoveragePercent(percent)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13) }
    }

    private func row(_ m: Member, _ c: Coverage) -> some View {
        let name = MFmt.memberName(context, m.memberId, me: context.memberId), percent = MFmt.pct(c.kcal)
        return VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: MfpSpace.s3) {
                Text(name).font(MfpFont.sans(14, .subheadline, .semibold)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.3, size: 14)
                    .frame(maxWidth: .infinity, alignment: .leading)
                // sx-seal: the badge and the percent stay whole; what does not fit goes to the next line.
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: MfpSpace.s2) { seal(c, percent) }.fixedSize()
                    VStack(alignment: .trailing, spacing: MfpSpace.s1) { seal(c, percent) }
                }
                .padding(.bottom, 2)
                .layoutPriority(1)
            }
            if c.hasKcalTarget { MfpProgressBar(T.menuMemberCoverage(name, percent), value: min(max(c.kcal / 100, 0), 1), showLabel: false).thinner() }
            if complete { CoverageMacros(macros: macroCoverage(c), dots: false) }
        }
    }
}
