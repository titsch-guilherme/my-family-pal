import MFPDesignSystem
import MFPNavigation
import SwiftUI

// The family's weekly menu (prototype Cardapio, states semana, vazio, montarContinuar, gerar, gerando, rascunho, avisos,
// aprovar, aprovado, duplicarSemana, limparDia, descartar and semanaPassada) and today's menu (state hoje), as the Android `MenuScreens` and the web's WeekPage
// and TodayPage.

/// Where the menu leads out of Cardápio: the recipes, a new recipe, a member's targets.
public enum MenuLink: Equatable, Sendable {
    case recipes
    /// Receitas on a meal group (`breakfast`, `lunchAndDinner`, `snacks`): "Adicionar" of the guide (RF-ALI-CARDAPIO-013 C02).
    case recipesOfGroup(String)
    case recipeCreate
    case targets(memberId: String)
}

/// RN-ALI-RESTRICAO-004: the generate sheet's note names the restrictions the generator respects, per member, or says there is none
/// at the table, as on Android; nil until everyone's were read (DIV-2581).
func generateNote(_ context: MenuContext, _ restrictions: [MemberRestrictions]?) -> String? {
    guard let restrictions else { return nil }
    return T.menuGenerateBody(tableRestrictionsText(context.members, restrictions))
}

/// RF-ALI-CARDAPIO-016 C11: "Você começou a montar esta semana. 2 de 7 dias prontos."
func stoppedPlanText(_ plan: PlanDraft, today: MenuDay) -> String {
    let days = MenuRules.planDays(plan.weekStart, today: today)
    return T.menuPlanStopped(String(days.filter(plan.isReady).count), String(days.count))
}

/// "Limpar sábado, 12?" or "Descartar o cardápio de 14 a 20 dez?" and what goes away (RF-ALI-CARDAPIO-019, -020).
func removalTexts(_ removal: MenuWeekModel.Removal, _ s: MenuWeekModel.State, meals: Int) -> (title: String, body: String, action: String) {
    switch removal {
    case .day: (T.menuClearDayTitle(MFmt.dayInText(s.day)), meals == 1 ? T.menuClearDayBodyOne : T.menuClearDayBody(String(meals)), T.menuClearDay)
    case .week: (T.menuDiscardTitle(MFmt.weekRangeShort(s.weekStart)), T.menuDiscardBody, T.menuDiscard)
    }
}

/// "aprovado · 28 refeições" (a week in "Repetir qual semana?").
func pastWeekMeta(_ m: WeeklyMenu) -> String { "\(MFmt.statusName(m.status)) · \(T.menuMealsCount(String(m.meals.count)))" }

/// "Sábado, 12 (hoje)" or "Quarta, 9".
func dayLabel(_ s: MenuWeekModel.State) -> String { s.day == s.today ? T.menuDayIsToday(MFmt.dayLong(s.day)) : MFmt.dayLong(s.day) }

/// The day group heading: "Amanhã, Domingo, 13" for a relative day other than today, else the day label.
func dayGroupHeading(_ s: MenuWeekModel.State) -> String {
    if let relative = MFmt.relativeDay(s.day, today: s.today), s.day != s.today { return T.menuDayGroup(relative, MFmt.dayLong(s.day)) }
    return dayLabel(s)
}

/// "1 de 4 passos feitos" (the guide's ProgressBar).
func guideProgress(_ done: Int, _ total: Int) -> String { T.menuGuideProgress(String(done), String(total)) }

/// The guide's steps with their counts and actions: "Calcular" opens the target of the first adult without one,
/// "Adicionar" opens Receitas on the step's meal group (RF-ALI-CARDAPIO-013 C02). Without `onLink`, no action.
func guideSteps(_ s: MenuWeekModel.State, _ guide: MenuGuide, onLink: ((MenuLink) -> Void)?) -> [MfpSetupGuideStep] {
    let nameOf = { (id: String) in s.context.members.first { $0.memberId == id }?.displayName ?? "" }
    return guide.steps.map { step in
        if step.step == .targets {
            let member = step.memberId ?? s.context.memberId
            return MfpSetupGuideStep(step.step.rawValue, title: T.menuGuideStepTargets, meta: T.menuGuideAdults(String(step.count), String(step.required)),
                                     done: step.done, actionTitle: onLink == nil ? nil : T.menuGuideCalculate,
                                     actionLabel: T.menuGuideCalculateFor(nameOf(member))) { onLink?(.targets(memberId: member)) }
        }
        let (title, label, group): (String, String, String) = switch step.step {
        case .breakfast: (T.menuGuideStepBreakfast, T.menuGuideAddBreakfast, "breakfast")
        case .lunchDinner: (T.menuGuideStepLunchDinner, T.menuGuideAddLunchDinner, "lunchAndDinner")
        default: (T.menuGuideStepSnack, T.menuGuideAddSnack, "snacks")
        }
        return MfpSetupGuideStep(step.step.rawValue, title: title, meta: T.menuGuideRecipes(String(step.count), String(step.required)),
                                 done: step.done, actionTitle: onLink == nil ? nil : T.menuGuideAdd, actionLabel: label) { onLink?(.recipesOfGroup(group)) }
    }
}

/// The message of an action; approving the menu fills the shopping list, and "Ver lista" opens it (RF-ALI-COMPRAS-002 C01).
@MainActor func showMenuNotice(_ notice: MenuNotice, _ snackbar: MfpSnackbarCenter, onList: @escaping () -> Void) {
    if case .approved = notice {
        snackbar.show(MfpSnackbarMessage(noticeText(notice), actionLabel: T.shoppingViewList), action: onList)
    } else {
        snackbar.show(MfpSnackbarMessage(noticeText(notice)))
    }
}

struct MenuWeekView: View {
    @Bindable var model: MenuWeekModel
    let sectionNav: AnyView?
    let snackbar: MfpSnackbarCenter
    let onAdjust: (Slot) -> Void
    let onLink: ((MenuLink) -> Void)?
    /// "Montar passo a passo" of the week; `resume` goes to the first day still to choose.
    var onPlan: (_ weekStart: MenuDay, _ resume: Bool) -> Void = { _, _ in }
    var onList: () -> Void = {}

    var body: some View {
        let s = model.state.value
        let menu = model.menu
        MenuPage(title: T.navMenuSection, onMore: s.flatMap { $0.context.canEdit && menu != nil && !$0.past ? { model.sheet = .more } : nil },
                 onList: onList, sectionNav: sectionNav, snackbar: snackbar) {
            if let s { week(s, menu) }
            if case .failed = model.state { MenuLoadError { Task { await model.retry() } } }
            // One loading for the family and the week, so the skeleton neither restarts nor is announced twice.
            if model.loadingWeek { MenuLoading(shape: .week) }
        }
        // The sheets go over the whole window, tab bar and rail included, like the dialogs (Sheet README, item 1).
        .mfpSheet(item: model.sheet) { kind in if let s = model.state.value { sheet(kind, s, model.menu) } }
        .mfpDialog(isPresented: $model.approveOpen) { approveDialog }
        .mfpDialog(isPresented: Binding(get: { model.removing != nil }, set: { if !$0 { model.removing = nil } })) { removalDialog }
        .mfpDialog(isPresented: Binding(get: { model.replace != nil }, set: { if !$0 { model.cancelReplace() } })) { replaceDialog }
        .task { await model.load() }
        .mfpDayTurn(held: model.holdsDay) { Task { await model.checkToday() } }
    }

    private func show(_ notice: MenuNotice?) { if let notice { showMenuNotice(notice, snackbar, onList: onList) } }

    @ViewBuilder private func week(_ s: MenuWeekModel.State, _ menu: WeeklyMenu?) -> some View {
        // The banners name `onDismiss: nil` so the trailing closure goes to `actions`: without it, it became the banner's
        // close button and the actions did not show.
        header(s, menu)
        if let e = model.error, !s.generating {
            if e.code == "no-recipes" {
                // RF-ALI-CARDAPIO-002 C03: without recipes the menu cannot be generated; the banner leads to "Nova receita".
                MfpBanner(T.menuNoRecipesBody, title: T.menuNoRecipesTitle, tone: .warning, onDismiss: nil) {
                    if let onLink { MfpButton(T.menuNewRecipe, variant: .text, fullWidth: false) { onLink(.recipeCreate) } }
                }
            } else if model.replace == nil {
                MfpBanner(commandErrorText(e), tone: .danger, onDismiss: nil) {
                    // What was asked for is kept: trying again does not go through the sheet.
                    if s.generation?.phase == .failed, s.generation?.weekStart == s.weekStart {
                        MfpButton(T.commonRetry, variant: .text, fullWidth: false) { Task { show(await model.generateAgain()) } }
                    }
                }
            }
        }
        if let plan = s.stoppedPlan, !s.generating {
            MfpBanner(stoppedPlanText(plan, today: s.today), tone: .info, onDismiss: nil) {
                MfpCluster(spacing: MfpSpace.s2) {
                    MfpButton(T.menuPlanContinue, variant: .secondary, fullWidth: false) { onPlan(plan.weekStart, true) }
                    MfpButton(T.menuDiscard, variant: .text, fullWidth: false) { Task { await model.discardPlan() } }
                }
            }
        }
        if s.past, menu != nil {
            MfpBanner(T.menuPastWeekBanner, tone: .info, glyph: MenuGlyph.clock, onDismiss: nil) {
                if s.context.canEdit {
                    MfpButton(T.menuRepeatThisWeek, variant: .text, fullWidth: false) {
                        Task { show(await model.repeatWeek(source: s.weekStart, target: s.repeatTarget, replaceExisting: false)) }
                    }
                }
            }
        }
        if menu?.status == .draft, !s.generating {
            MfpBanner(T.menuDraftBanner, tone: .info, onDismiss: nil) {
                if s.canEdit { MfpButton(T.menuApprove, variant: .secondary, fullWidth: false) { model.clearError(); model.approveOpen = true } }
            }
        }
        if !s.generating, let menu, !s.past {
            // RN-ALI-CARDAPIO-015: two or more warnings fold into one (BannerStack), each with "Fechar aviso".
            MfpBannerStack(warningViews(menu.warnings, context: s.context),
                           more: { $0 == 1 ? T.menuOneMoreWarning : T.menuMoreWarnings(String($0)) }, less: T.menuFewerWarnings,
                           expanded: model.warningsOpen) { v in
                warningBanner(v, s)
            }
        }
        if s.generating {
            GeneratingPanel(ready: s.generation?.phase == .ready) { show(model.finishGeneration()) }
        } else {
            Group {
            switch s.menu {
            case .loading: EmptyView()
            case .failed: MenuLoadError { Task { await model.retryWeek() } }
            case .ready(nil) where s.canEdit && s.guide?.visible == true:
                if let guide = s.guide { setupGuide(s, guide) }
            case .ready(nil):
                MfpEmptyState(s.past ? T.menuEmpty : T.menuEmptyTitle, message: s.canEdit ? T.menuPlanEmptyBody : nil, systemImage: "calendar", module: .alimentacao) {
                    if s.canEdit {
                        MfpButton(T.menuPlanStart) { onPlan(s.weekStart, false) }
                        MfpButton(T.menuGenerate, variant: .outline) { model.clearError(); model.sheet = .generate }
                        MfpButton(T.menuRepeatWeek, variant: .text) { Task { await model.openRepeatWeek() } }
                    }
                }
            case .ready(.some(let menu)): body(s, menu)
            }
            }
            // RF-ALI-CARDAPIO-008 C03: swiping the week changes it, as the arrows of the header.
            .mfpSwipePages(onPrevious: { Task { await model.goWeek(s.weekStart.adding(weeks: -1)) } },
                           onNext: { Task { await model.goWeek(s.weekStart.adding(weeks: 1)) } })
        }
    }

    /// The menu's first-use guide (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014; prototype Cardapio, `guia`): the steps that
    /// make the first menu consistent, each with its count; "Gerar cardápio" stays available with steps to do (C04).
    private func setupGuide(_ s: MenuWeekModel.State, _ guide: MenuGuide) -> some View {
        MfpSetupGuide(overline: T.menuGuideOverline, title: T.menuGuideTitle, body: T.menuGuideBody, steps: guideSteps(s, guide, onLink: onLink),
                      progressText: guideProgress, doneText: T.menuGuideDoneStep,
                      dismissTitle: T.menuGuideDismiss, onDismiss: { if !model.busy { Task { await model.dismissGuide() } } }) {
            MfpButton(T.menuPlanStart) { onPlan(s.weekStart, false) }
            MfpButton(T.menuGenerate, variant: .outline) { model.clearError(); model.sheet = .generate }.disabled(model.busy)
        }
    }

    private func header(_ s: MenuWeekModel.State, _ menu: WeeklyMenu?) -> some View {
        HStack {
            MfpIconButton(T.menuPreviousWeek, glyph: MenuGlyph.chevronLeft) { Task { await model.goWeek(s.weekStart.adding(weeks: -1)) } }
            VStack(spacing: 0) {
                Text(MFmt.weekTitle(s.weekStart, today: s.today)).font(MfpFont.sans(16, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                Text(MFmt.weekLine(s.weekStart, menu: menu)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            .frame(maxWidth: .infinity)
            .accessibilityElement(children: .combine)
            MfpIconButton(T.menuNextWeek, glyph: MenuGlyph.chevronRight) { Task { await model.goWeek(s.weekStart.adding(weeks: 1)) } }
        }
    }

    private func warningBanner(_ v: WarningView, _ s: MenuWeekModel.State) -> some View {
        MfpBanner(v.body, title: v.title, tone: .warning, glyph: MenuGlyph.warning,
                  onDismiss: { Task { await model.dismissWarning(codes: v.codes) } }, dismissLabel: T.menuCloseWarning) {
            if let onLink {
                // The actions wrap, 8 apart (prototype Cardapio, `avisos`): side by side from medium, one under the other
                // when they do not fit.
                MfpCluster(spacing: MfpSpace.s2) {
                    if v.recipes { MfpButton(T.menuViewRecipes, variant: .text, fullWidth: false) { onLink(.recipes) } }
                    if let id = v.targetOf { MfpButton(T.menuViewTargetOf(s.context.name(id)), variant: .text, fullWidth: false) { onLink(.targets(memberId: id)) } }
                    if v.generate { MfpButton(T.menuGenerate, variant: .text, fullWidth: false) { model.clearError(); model.sheet = .generate } }
                    if v.setTargets { MfpButton(T.menuSetTargets, variant: .text, fullWidth: false) { onLink(.targets(memberId: s.context.memberId)) } }
                }
            }
        }
        .tightBody()
    }

    @ViewBuilder private func body(_ s: MenuWeekModel.State, _ menu: WeeklyMenu) -> some View {
        let meals = MenuRules.mealsOf(menu, s.day)
        MfpCluster(spacing: MfpSpace.s2) {
            ForEach(MenuRules.weekDays(s.weekStart), id: \.self) { d in MfpChip(MFmt.dayChip(d), selected: d == s.day, check: false) { model.selectDay(d) } }
        }
        .accessibilityElement(children: .contain) // without it the label replaces the chips (DIV-1308)
        .accessibilityLabel(T.menuDay)
        if s.past {
            // A past week is for consulting what was served: the day chips and the meals, without the coverage or adjusting
            // (prototype Cardapio, `semanaPassada`, r11 / DEC-337), as the web.
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                if meals.isEmpty { Note(T.menuNoMealsDay) }
                ForEach(meals, id: \.meal) { m in FamilyMealCard(meal: m, context: s.context) }
            }
        } else {
            MenuViewport { viewport in split(s, menu, meals, viewport: viewport) }
        }
    }

    /// `mfp-nutri-split`: from 840 of window (760 of page beside the rail) the coverage (2fr, at least 300) sits on the
    /// left of the meals (3fr), 16 apart; below, one column.
    @ViewBuilder private func split(_ s: MenuWeekModel.State, _ menu: WeeklyMenu, _ meals: [MenuMeal], viewport: CGFloat) -> some View {
        let coverage = CoveragePanel(rows: coverageRows(s.context, menu.coverage, date: s.day), title: s.day == s.today ? T.menuCoverageToday : dayLabel(s))
        let dayMeals = VStack(alignment: .leading, spacing: MfpSpace.s3) {
            GroupHeading(dayGroupHeading(s))
            if meals.isEmpty, !s.canEdit { Note(T.menuNoMealsDay) }
            ForEach(meals, id: \.meal) { m in FamilyMealCard(meal: m, context: s.context, onAdjust: s.canEdit ? { onAdjust(Slot(m.date, m.meal)) } : nil) }
            // RN-ALI-CARDAPIO-024: a meal without a dish can be chosen again, whatever emptied it.
            let empty = s.canEdit ? MenuRules.emptyMeals(menu, s.day) : []
            if !empty.isEmpty {
                VStack(spacing: MfpSpace.s2) {  // mfp-list
                    ForEach(empty, id: \.self) { m in
                        MfpListItem(MFmt.mealName(m), meta: T.menuNoMeal, trailing: {
                            MfpButton(T.menuChooseMeal, variant: .text, fullWidth: false) { onAdjust(Slot(s.day, m)) }
                                .accessibilityLabel(T.menuChooseMealNamed(MFmt.mealInText(m)))
                        })
                    }
                }
            }
        }
        if viewport >= menuSplitWidth {
            HStack(alignment: .top, spacing: MfpSpace.s4) {
                coverage.frame(width: menuCoverageWidth(viewport))
                dayMeals
            }
        } else {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                coverage
                dayMeals
            }
        }
    }

    // MARK: Sheets and dialogs

    @ViewBuilder private func sheet(_ kind: MenuWeekModel.Sheet, _ s: MenuWeekModel.State, _ menu: WeeklyMenu?) -> some View {
        switch kind {
        case .generate: GenerateSheet(model: model, state: s, menu: menu, onNotice: show) { model.sheet = nil; onPlan(s.weekStart, false) }
        case .repeatWeek:
            MfpContainedSheet(T.menuRepeatWhichWeek, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                // mfp-list, 8 apart: the four weeks before the one on screen, the current week included, so next week
                // repeats this one (DIV-206, as the web and the prototype Cardapio `duplicarSemana`).
                VStack(spacing: MfpSpace.s2) {
                    switch model.pastWeeks {
                    case .loading: MenuLoading(shape: .list)
                    case .failed: Note(T.commonLoadError).padding(.horizontal, MfpSpace.s4)
                    case .ready(let weeks):
                        if weeks.isEmpty { Note(T.menuNoPastWeeks).padding(.horizontal, MfpSpace.s4) }
                        ForEach(weeks, id: \.menuId) { w in
                            Button { Task { show(await model.repeatWeek(source: w.weekStart, target: s.weekStart, replaceExisting: false)) } } label: {
                                MfpListItem(MFmt.weekRangeShort(w.weekStart), meta: pastWeekMeta(w))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .padding(.horizontal, MfpSpace.s5)  // mfp-list straight in the sheet (prototype Cardapio, `duplicarSemana`)
                .padding(.top, MfpSpace.s2)  // 16 under the header, which keeps 8; the sheet's own 24 below
            }
        case .more:
            MfpContainedSheet(T.nutritionMoreActions, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                VStack(spacing: MfpSpace.s2) {  // mfp-list, 8 apart (prototype Cardapio, `maisAcoes`)
                    SheetAction(title: T.menuGenerate) { model.clearError(); model.sheet = .generate }
                    SheetAction(title: T.menuRepeatWeek) { Task { await model.openRepeatWeek() } }
                    let meals = MenuRules.mealsOf(menu, s.day).count
                    if meals > 0 {
                        SheetAction(title: T.menuClearNamedDay(MFmt.dayInText(s.day)),
                                    meta: meals == 1 ? T.menuClearDayHintOne : T.menuClearDayHint(String(meals))) { remove(.day) }
                    }
                    SheetAction(title: T.menuDiscardMenu, meta: T.menuDiscardMenuHint(MFmt.weekRangeShort(s.weekStart)), danger: true) { remove(.week) }
                }
                .padding(.horizontal, MfpSpace.s5)
                .padding(.top, MfpSpace.s2)  // 16 under the header, which keeps 8; the sheet's own 24 below
            }
        }
    }

    private func remove(_ what: MenuWeekModel.Removal) {
        model.clearError()
        model.sheet = nil
        model.removing = what
    }

    @ViewBuilder private var removalDialog: some View {
        if let what = model.removing, let s = model.state.value {
            let texts = removalTexts(what, s, meals: MenuRules.mealsOf(model.menu, s.day).count)
            MfpDialog(texts.title, actions: [
                MfpDialogAction(T.commonCancel) { model.removing = nil },
                MfpDialogAction(texts.action, variant: .danger, busy: model.busy) { Task { show(what == .day ? await model.clearDay() : await model.discard()) } },
            ], onDismiss: { model.removing = nil }) {
                MfpDialogBody(texts.body)
            }
        }
    }

    private var approveDialog: some View {
        let range = model.state.value.map { MFmt.weekRangeShort($0.weekStart) } ?? ""
        return MfpDialog(T.menuApproveTitle(range), actions: [
            MfpDialogAction(T.commonCancel) { model.approveOpen = false },
            MfpDialogAction(T.menuApprove, variant: .primary, busy: model.busy) { Task { show(await model.approve()) } },
        ], onDismiss: { model.approveOpen = false }) {
            MfpDialogBody(T.menuApproveBody)
        }
    }

    private var replaceDialog: some View {
        let s = model.state.value
        return MfpDialog(T.menuReplaceWeekTitle(s.map { MFmt.weekRangeShort($0.repeatTarget) } ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.cancelReplace() },
            MfpDialogAction(T.menuReplace, variant: .primary, busy: model.busy) {
                guard let s, let source = model.replace else { return }
                Task { show(await model.repeatWeek(source: source, target: s.repeatTarget, replaceExisting: true)) }
            },
        ], onDismiss: { model.cancelReplace() }) {
            MfpDialogBody(T.menuReplaceWeekBody)
        }
    }
}

/// "Gerar cardápio · 14 a 20 dez": the late snack and, with a menu, the replace confirmation (RF-ALI-CARDAPIO-002, -006).
struct GenerateSheet: View {
    let model: MenuWeekModel
    let state: MenuWeekModel.State
    let menu: WeeklyMenu?
    let onNotice: (MenuNotice?) -> Void
    let onPlan: () -> Void
    @State private var lateSnack: Bool
    // Approved prototype r11 (DEC-337): "Substituir" starts checked; the warning plus Gerar is the simple confirmation.
    @State private var replaceIt = true

    init(model: MenuWeekModel, state: MenuWeekModel.State, menu: WeeklyMenu?, onNotice: @escaping (MenuNotice?) -> Void, onPlan: @escaping () -> Void) {
        self.model = model; self.state = state; self.menu = menu; self.onNotice = onNotice; self.onPlan = onPlan
        _lateSnack = State(initialValue: menu?.includeLateSnack ?? false)
    }

    var body: some View {
        MfpContainedSheet("\(T.menuGenerate) · \(MFmt.weekRangeShort(state.weekStart))", closeLabel: T.commonClose, busy: model.busy, onDismiss: { model.sheet = nil }) {
            // mfp-sheet: 20 at the sides; the options block adds its own 16 (prototype Cardapio, `gerar`).
            // mfp-sheet: 16 between header, note and options (the header keeps 8 of them).
            if let note = generateNote(state.context, model.restrictions) {
                Note(note).padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s4)
            }
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                MfpCheckbox(T.menuIncludeLateSnack, isOn: $lateSnack)
                if let menu {
                    let draft = menu.status == .draft
                    MfpCheckbox(draft ? T.menuReplaceDraft : T.menuReplaceApproved, isOn: $replaceIt,
                                description: draft ? T.menuReplaceDraftHint : T.menuReplaceApprovedHint)
                }
                MfpButton(T.menuGenerateAction) {
                    let replace = menu != nil && replaceIt, late = lateSnack
                    Task { onNotice(await model.generate(replaceExisting: replace, includeLateSnack: late)) }
                }
                .disabled(menu != nil && !replaceIt)
                MfpButton(T.menuPlanStart, variant: .text, action: onPlan)
            }
            .padding(.horizontal, MfpSpace.s5 + MfpSpace.s4)
            .padding(.bottom, MfpSpace.s4)
        }
        .mfpSheetChoice("lateSnack", lateSnack)
        .mfpSheetChoice("replace", replaceIt)
        .task { await model.loadRestrictions() }
    }
}

// MARK: - Today

/// "Hoje, sábado 12".
func todayHeading(_ when: String, _ day: MenuDay) -> String { "\(when), \(MFmt.weekdayInText(day)) \(day.day)" }

struct MenuTodayView: View {
    let model: MenuTodayModel
    let onBack: () -> Void
    let onOpenWeek: () -> Void
    var onAdjust: (MenuMeal) -> Void = { _ in }

    var body: some View {
        MenuPage(title: T.nutritionToday, onBack: onBack) {
            switch model.state {
            case .loading: MenuLoading(shape: .day)
            case .failed: MenuLoadError { Task { await model.load() } }
            case .ready(let t):
                let days = [(t.today, T.nutritionToday), (t.tomorrow, T.nutritionTomorrow)]
                if !t.tomorrowUnread, days.allSatisfy({ $0.0.meals.isEmpty }) {
                    MfpEmptyState(T.menuNoMenuToday, systemImage: "calendar", module: .alimentacao) {
                        MfpButton(T.menuOpenWeek, fullWidth: false, action: onOpenWeek)
                    }
                } else {
                    // RF-ALI-CARDAPIO-011 C02: a draft menu shows with its seal.
                    if t.draft { MfpBadge(T.menuStatusDraft, tone: .warning) }
                    // The group label and the cards are items of the page (prototype Cardapio, `hoje`); an adult adjusts a meal.
                    ForEach(days, id: \.0.date) { day, when in
                        GroupHeading(todayHeading(when, day.date))
                        if t.tomorrowUnread, day.date == t.tomorrow.date {
                            MfpBanner(T.commonLoadError, tone: .danger) {
                                MfpButton(T.commonRetry, variant: .text, busy: model.readingTomorrow, size: .small, fullWidth: false) { Task { await model.retryTomorrow() } }
                            }
                        } else if day.meals.isEmpty { Note(T.menuNoMealsDay) }
                        ForEach(day.meals, id: \.meal) { m in FamilyMealCard(meal: m, context: t.context, onAdjust: t.context.canEdit ? { onAdjust(m) } : nil) }
                    }
                }
            }
        }
        .task { await model.load() }
        .mfpDayTurn { Task { await model.checkToday() } }
    }
}
