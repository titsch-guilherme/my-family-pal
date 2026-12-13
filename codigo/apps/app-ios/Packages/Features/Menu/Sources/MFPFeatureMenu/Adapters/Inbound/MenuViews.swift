import MFPDesignSystem
import SwiftUI

// The family's weekly menu (prototype Cardapio, states semana, vazio, gerar, gerando, rascunho, avisos, aprovar, aprovado,
// duplicarSemana and semanaPassada) and today's menu (state hoje), as the Android `MenuScreens` and the web's WeekPage
// and TodayPage.

/// Where the menu leads out of Cardápio: the recipes, a new recipe, a member's targets.
public enum MenuLink: Equatable, Sendable {
    case recipes
    case recipeCreate
    case targets(memberId: String)
}

/// "Gerando o cardápio": the counts the generator works with (prototype Cardapio, `gerando`).
func generatingBody(_ s: MenuWeekModel.State, menu: WeeklyMenu?, extras: MenuWeekModel.Extras?) -> String {
    let count = Set((extras?.restrictions ?? []).flatMap { $0.restrictions + ($0.diet.map { [$0] } ?? []) }).count
    return T.menuGeneratingBody(String(extras?.recipes ?? 0), String(s.context.members.count), "7", String(MenuRules.plannedMeals(menu).count), String(count))
}

/// RN-ALI-RESTRICAO-004: the generate sheet's note names the restrictions the generator respects.
func generateNote(_ extras: MenuWeekModel.Extras?) -> String? {
    var names: [String] = []
    for r in extras?.restrictions ?? [] {
        for n in (r.diet.map { [MFmt.dietName($0)] } ?? []) + r.excludedAllergens.map(MFmt.allergenName) where !names.contains(n) { names.append(n) }
    }
    return names.isEmpty ? nil : T.menuGenerateBody(names.joined(separator: ", "))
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

struct MenuWeekView: View {
    @Bindable var model: MenuWeekModel
    let sectionNav: AnyView?
    let snackbar: MfpSnackbarCenter
    let onAdjust: (MenuMeal) -> Void
    let onLink: ((MenuLink) -> Void)?

    var body: some View {
        let s = model.state.value
        let menu = model.menu
        MenuPage(title: T.navMenuSection, onMore: s.flatMap { $0.context.canEdit && menu != nil && !$0.past ? { model.sheet = .more } : nil },
                 sectionNav: sectionNav, snackbar: snackbar) {
            switch model.state {
            case .loading: MenuLoading()
            case .failed: MenuLoadError { Task { await model.retry() } }
            case .ready(let s): week(s, menu)
            }
        }
        .overlay { if let s { sheets(s, menu) } }
        .mfpDialog(isPresented: $model.approveOpen) { approveDialog }
        .mfpDialog(isPresented: Binding(get: { model.replace != nil }, set: { if !$0 { model.cancelReplace() } })) { replaceDialog }
        .task { await model.load() }
    }

    private func show(_ notice: MenuNotice?) { if let notice { snackbar.show(MfpSnackbarMessage(noticeText(notice))) } }

    @ViewBuilder private func week(_ s: MenuWeekModel.State, _ menu: WeeklyMenu?) -> some View {
        header(s, menu)
        if let e = model.error, !s.generating {
            if e.code == "no-recipes" {
                // RF-ALI-CARDAPIO-002 C03: without recipes the menu cannot be generated; the banner leads to "Nova receita".
                MfpBanner(T.menuNoRecipesBody, title: T.menuNoRecipesTitle, tone: .warning) {
                    if let onLink { MfpButton(T.menuNewRecipe, variant: .text, fullWidth: false) { onLink(.recipeCreate) } }
                }
            } else if model.replace == nil {
                MfpBanner(commandErrorText(e), tone: .danger)
            }
        }
        if s.past, menu != nil {
            MfpBanner(T.menuPastWeekBanner, tone: .info) {
                if s.context.canEdit {
                    MfpButton(T.menuRepeatThisWeek, variant: .secondary, fullWidth: false) {
                        Task { show(await model.repeatWeek(source: s.weekStart, target: s.repeatTarget, replaceExisting: false)) }
                    }
                }
            }
        }
        if menu?.status == .draft, !s.generating {
            MfpBanner(T.menuDraftBanner, tone: .info) {
                if s.canEdit { MfpButton(T.menuApprove, variant: .secondary, fullWidth: false) { model.clearError(); model.approveOpen = true } }
            }
        }
        if !s.generating, let menu, !s.past, s.context.canEdit {
            ForEach(warningViews(menu.warnings, context: s.context)) { v in warningBanner(v, s) }
        }
        if s.generating {
            Panel {
                PanelHeading(T.menuGeneratingTitle)
                Note(generatingBody(s, menu: menu, extras: model.extras))
                MfpProgressBar(T.menuGenerating)
            }
        } else {
            switch s.menu {
            case .loading: MenuLoading()
            case .failed: MenuLoadError { Task { await model.retryWeek() } }
            case .ready(nil):
                MfpEmptyState(s.past ? T.menuEmpty : T.menuEmptyTitle, message: s.past ? nil : T.menuEmptyBody, systemImage: "calendar", module: .alimentacao) {
                    if s.canEdit {
                        MfpButton(T.menuGenerate, fullWidth: false) { model.clearError(); model.sheet = .generate }
                        MfpButton(T.menuRepeatWeek, variant: .outline, fullWidth: false) { Task { await model.openRepeatWeek() } }
                    }
                }
            case .ready(.some(let menu)): body(s, menu)
            }
        }
    }

    private func header(_ s: MenuWeekModel.State, _ menu: WeeklyMenu?) -> some View {
        HStack {
            MfpIconButton(T.menuPreviousWeek, glyph: MenuGlyph.chevronLeft) { Task { await model.goWeek(s.weekStart.adding(weeks: -1)) } }
            VStack(spacing: 0) {
                Text(MFmt.weekTitle(s.weekStart, today: s.today)).font(MfpFont.sans(17, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                Text(MFmt.weekLine(s.weekStart, menu: menu)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            .frame(maxWidth: .infinity)
            .accessibilityElement(children: .combine)
            MfpIconButton(T.menuNextWeek, glyph: MenuGlyph.chevronRight) { Task { await model.goWeek(s.weekStart.adding(weeks: 1)) } }
        }
    }

    private func warningBanner(_ v: WarningView, _ s: MenuWeekModel.State) -> some View {
        MfpBanner(v.body, title: v.title, tone: .warning) {
            if let onLink {
                HStack(spacing: 4) {
                    if v.recipes { MfpButton(T.menuViewRecipes, variant: .text, fullWidth: false) { onLink(.recipes) } }
                    if let id = v.targetOf { MfpButton(T.menuViewTargetOf(s.context.name(id)), variant: .text, fullWidth: false) { onLink(.targets(memberId: id)) } }
                    if v.setTargets { MfpButton(T.menuSetTargets, variant: .text, fullWidth: false) { onLink(.targets(memberId: s.context.memberId)) } }
                }
            }
        }
    }

    @ViewBuilder private func body(_ s: MenuWeekModel.State, _ menu: WeeklyMenu) -> some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: MfpSpace.s2) {
                ForEach(MenuRules.weekDays(s.weekStart), id: \.self) { d in MfpChip(MFmt.dayChip(d), selected: d == s.day) { model.selectDay(d) } }
            }
        }
        .accessibilityLabel(T.menuDay)
        CoveragePanel(rows: coverageRows(s.context, menu.coverage, date: s.day), title: s.day == s.today ? T.menuCoverageToday : dayLabel(s))
        let meals = MenuRules.mealsOf(menu, s.day)
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            GroupHeading(dayGroupHeading(s))
            if meals.isEmpty { Note(T.menuNoMealsDay) }
            ForEach(meals, id: \.meal) { m in FamilyMealCard(meal: m, context: s.context, onAdjust: s.canEdit ? { onAdjust(m) } : nil) }
        }
    }

    // MARK: Sheets and dialogs

    @ViewBuilder private func sheets(_ s: MenuWeekModel.State, _ menu: WeeklyMenu?) -> some View {
        switch model.sheet {
        case .generate: GenerateSheet(model: model, state: s, menu: menu, snackbar: snackbar)
        case .repeatWeek:
            MfpContainedSheet(T.menuRepeatWhichWeek, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                VStack(spacing: 0) {
                    switch model.pastWeeks {
                    case .loading: MenuLoading()
                    case .failed: Note(T.commonLoadError).padding(.horizontal, MfpSpace.s4)
                    case .ready(let weeks):
                        if weeks.isEmpty { Note(T.menuNoPastWeeks).padding(.horizontal, MfpSpace.s4) }
                        ForEach(weeks, id: \.menuId) { w in
                            MfpSheetRow(glyph: MenuGlyph.calendar, title: MFmt.weekRangeShort(w.weekStart), meta: pastWeekMeta(w)) {
                                Task { show(await model.repeatWeek(source: w.weekStart, target: s.weekStart, replaceExisting: false)) }
                            }
                        }
                    }
                }
                .padding(.bottom, MfpSpace.s4)
            }
        case .more:
            MfpContainedSheet(T.nutritionMoreActions, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                VStack(spacing: 0) {
                    SheetAction(glyph: MenuGlyph.swap, title: T.menuGenerate) { model.clearError(); model.sheet = .generate }
                    SheetAction(glyph: MenuGlyph.copy, title: T.menuRepeatWeek) { Task { await model.openRepeatWeek() } }
                }
                .padding(.bottom, MfpSpace.s4)
            }
        case nil: EmptyView()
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
    let snackbar: MfpSnackbarCenter
    @State private var lateSnack: Bool
    @State private var replaceIt = false

    init(model: MenuWeekModel, state: MenuWeekModel.State, menu: WeeklyMenu?, snackbar: MfpSnackbarCenter) {
        self.model = model; self.state = state; self.menu = menu; self.snackbar = snackbar
        _lateSnack = State(initialValue: menu?.includeLateSnack ?? false)
    }

    var body: some View {
        MfpContainedSheet("\(T.menuGenerate) · \(MFmt.weekRangeShort(state.weekStart))", closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                if let note = generateNote(model.extras) { Note(note) }
                MfpCheckbox(T.menuIncludeLateSnack, isOn: $lateSnack)
                if let menu {
                    let draft = menu.status == .draft
                    MfpCheckbox(draft ? T.menuReplaceDraft : T.menuReplaceApproved, isOn: $replaceIt,
                                description: draft ? T.menuReplaceDraftHint : T.menuReplaceApprovedHint)
                }
                MfpButton(T.menuGenerateAction) {
                    let replace = menu != nil && replaceIt, late = lateSnack
                    Task {
                        if let n = await model.generate(replaceExisting: replace, includeLateSnack: late) { snackbar.show(MfpSnackbarMessage(noticeText(n))) }
                    }
                }
                .disabled(menu != nil && !replaceIt)
            }
            .padding(.horizontal, MfpSpace.s4)
            .padding(.bottom, MfpSpace.s4)
        }
        .task { await model.loadExtras() }
    }
}

// MARK: - Today

/// "Hoje, sábado 12".
func todayHeading(_ when: String, _ day: MenuDay) -> String { "\(when), \(MFmt.weekdayInText(day)) \(day.day)" }

struct MenuTodayView: View {
    let model: MenuTodayModel
    let onBack: () -> Void
    let onOpenWeek: () -> Void

    var body: some View {
        MenuPage(title: T.nutritionToday, onBack: onBack) {
            switch model.state {
            case .loading: MenuLoading()
            case .failed: MenuLoadError { Task { await model.load() } }
            case .ready(let t):
                let days = [(t.today, T.nutritionToday), (t.tomorrow, T.nutritionTomorrow)]
                if days.allSatisfy({ $0.0.meals.isEmpty }) {
                    MfpEmptyState(T.menuNoMenuToday, systemImage: "calendar", module: .alimentacao) {
                        MfpButton(T.menuOpenWeek, fullWidth: false, action: onOpenWeek)
                    }
                } else {
                    // RF-ALI-CARDAPIO-011 C02: a draft menu shows with its seal.
                    if t.draft { MfpBadge(T.menuStatusDraft, tone: .warning) }
                    ForEach(days, id: \.0.date) { day, when in
                        VStack(alignment: .leading, spacing: MfpSpace.s3) {
                            GroupHeading(todayHeading(when, day.date))
                            if day.meals.isEmpty { Note(T.menuNoMealsDay) }
                            ForEach(day.meals, id: \.meal) { FamilyMealCard(meal: $0, context: t.context) }
                        }
                    }
                }
            }
        }
        .task { await model.load() }
    }
}
