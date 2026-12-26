import MFPCommon
import MFPDesignSystem
import SwiftUI

// Meta nutricional (prototype MetaNutricional) with "Calcular meta" (RF-ALI-MACRO-010, DEC-748) and Dieta e alergias
// (prototype Restricoes), as the web.

/// Loads the member's data for one of these screens and shows `content` once it is there.
private struct MemberPage<Value: Equatable & Sendable, Content: View, Dock: View>: View {
    let title: String
    let model: MemberDataModel<Value>
    let snackbar: MfpSnackbarCenter?
    let onBack: () -> Void
    /// "Alimentação · Lia" when the page shows another member's data (prototype Restricoes `dependente`).
    var namedOverline = false
    /// `sx-stack` (12 pt) on the forms, the screen gap (16 pt) elsewhere.
    var spacing: CGFloat = MfpSpace.s4
    @ViewBuilder let content: (MemberData<Value>) -> Content
    @ViewBuilder let dock: (MemberData<Value>) -> Dock

    private var overline: String {
        guard namedOverline, let s = model.current, !s.isSelf else { return T.navNutrition }
        return "\(T.navNutrition) · \(s.memberName)"
    }

    var body: some View {
        FoodsPage(title: title, overline: overline, large: true, onBack: onBack, spacing: spacing, snackbar: snackbar) {
            switch model.state {
            case .loading: FoodsLoading(shape: .item, what: title)
            case .failed: FoodsLoadError { Task { await model.retry() } }
            case .ready(let s): content(s)
            }
        } dock: {
            if let s = model.current { dock(s) }
        }
        .task { await model.load() }
    }
}

private struct TargetsBanner: View {
    let isSelf: Bool, dependent: Bool, name: String
    var body: some View {
        if !isSelf { MfpBanner(dependent ? T.targetsDependentBanner(name) : T.targetsOtherAdultBanner(name), tone: .info) }
    }
}

struct TargetsSplit: View {
    let t: Targets
    var body: some View {
        let s = splitOf(t)
        func g(_ v: Double?) -> String { v.map { "\(DiaryFmt.kcal($0)) g" } ?? "—" }
        let rows = [
            MfpMacroSplitRow(.carbs, label: T.nutritionCarbs, percent: s.carbs, percentText: Fmt.percent(s.carbs), amount: g(t.carbsG)),
            MfpMacroSplitRow(.protein, label: T.nutritionProtein, percent: s.protein, percentText: Fmt.percent(s.protein), amount: g(t.proteinG)),
            MfpMacroSplitRow(.fat, label: T.nutritionFat, percent: s.fat, percentText: Fmt.percent(s.fat), amount: g(t.fatG)),
        ]
        // The legend is drawn only: VoiceOver gets the grams of the target from the chart's label (DIV-1173).
        let split = T.nutritionSplitLabel(String(s.carbs), String(s.protein), String(s.fat))
        return MfpMacroSplit(rows, label: "\(split). \(rows.map { "\($0.label) \($0.amount)" }.joined(separator: ", "))")
    }
}

/// The split while it does not add up to 100% (RF-ALI-MACRO-009 C02): each macro takes its share of the ring and the
/// center shows how much the three add up to, as in the web (`UnbalancedSplit`).
struct UnbalancedSplit: View {
    let split: PercentSplit
    let sum: Int
    var body: some View {
        func row(_ kind: MfpMacroBar.Kind, _ label: String, _ v: Int) -> MfpMacroSplitRow {
            MfpMacroSplitRow(kind, label: label, percent: Int((Double(v) * 100 / Double(sum)).rounded()), percentText: Fmt.percent(v), amount: "")
        }
        return ZStack(alignment: .leading) {
            MfpMacroSplit([row(.carbs, T.nutritionCarbs, split.carbs), row(.protein, T.nutritionProtein, split.protein), row(.fat, T.nutritionFat, split.fat)],
                          label: "\(Fmt.percent(sum)). \(T.nutritionSplitLabel(String(split.carbs), String(split.protein), String(split.fat)))")
            Text(Fmt.percent(sum)).font(MfpFont.sans(15, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                .frame(width: 96, height: 96).accessibilityHidden(true)
        }
    }
}

/// RF-ALI-MACRO-003 (see), -005 (remove), -012 (stale suggestion); links to change (-001, -002, -004), to the suggested
/// target (-010) and to the history (-008). Prototype MetaNutricional `ver`, `outroAdulto`, `dependente`, `antiga`, `sem`.
struct TargetsView: View {
    let model: TargetsModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    let onNavigate: (FoodsScreen) -> Void
    @State private var removeOpen = false

    /// `removeOpen`: "Remover a meta?" open from the start (capture test of the roteiro).
    init(model: TargetsModel, snackbar: MfpSnackbarCenter, onBack: @escaping () -> Void, onNavigate: @escaping (FoodsScreen) -> Void,
         removeOpen: Bool = false) {
        self.model = model; self.snackbar = snackbar; self.onBack = onBack; self.onNavigate = onNavigate
        _removeOpen = State(initialValue: removeOpen)
    }

    var body: some View {
        let s = model.current
        // Prototype MetaNutricional `outroAdulto`: another member's target names them in the overline.
        let overline = s.flatMap { $0.isSelf ? nil : "\(T.navNutrition) · \($0.memberName)" } ?? T.navNutrition
        FoodsPage(title: T.targetsTitle, overline: overline, large: true, onBack: onBack, snackbar: snackbar) {
            switch model.state {
            case .loading: FoodsLoading()
            case .failed: FoodsLoadError { Task { await model.retry() } }
            case .ready(let s): content(s)
            }
        } dock: {
            if let s, !s.isSelf, s.data.targets != nil {
                FoodsDock(title: T.targetsChangeOf(s.memberName)) { onNavigate(.targetsEdit) }
            }
        }
        .task { await model.load() }
        // "Remover a meta?" of one member never goes on with another's (DIV-2148).
        .onChange(of: model.current?.memberId) { old, _ in if old != nil { removeOpen = false } }
        .mfpDialog(isPresented: $removeOpen) {
            MfpDialog(T.targetsRemoveTitle, actions: [  // prototype MetaNutricional `remover`: no icon
                MfpDialogAction(T.commonCancel) { removeOpen = false },
                MfpDialogAction(T.diaryRemove, variant: .danger, busy: model.busy) {
                    Task {
                        removeOpen = false
                        if await model.remove() { snackbar.show(MfpSnackbarMessage(T.targetsRemoved)) }
                    }
                },
            ], onDismiss: { removeOpen = false }) { MfpDialogBody(T.targetsRemoveBody) }
        }
        .onAppear { if let n = model.changes.take() { snackbar.show(MfpSnackbarMessage(noticeText(n))) } }
    }

    /// "Última alteração" on one's own target and on a dependent's; another adult's target leaves it out, as the
    /// prototype MetaNutricional `outroAdulto` (DIV-1722).
    static func showsLastChange(isSelf: Bool, dependent: Bool) -> Bool { isSelf || dependent }
    /// "Calcular uma meta sugerida": never for a dependent, on the own target too (RN-ALI-MACRO-004, DIV-1955).
    static func offersSuggestion(dependent: Bool) -> Bool { !dependent }

    /// RF-ALI-MACRO-013: only with a target (C03).
    private func dailyRow(_ s: MemberData<MemberTargets>) -> some View {
        TapRow(title: T.targetsDailyFoods, meta: dailyFoodsMeta(s.data.dailyFoods)) { onNavigate(.targetsDaily) }
    }

    private func dailyPanel(_ s: MemberData<MemberTargets>, _ targets: Targets) -> some View {
        Panel {
            Note(T.targetsDaily)
            if let k = targets.effectiveKcal {
                HStack(alignment: .lastTextBaseline, spacing: 4) {
                    Text(DiaryFmt.kcal(k)).font(MfpFont.serif(34, .largeTitle)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    Text("kcal").font(MfpFont.sans(14, .subheadline, .medium)).foregroundStyle(MfpColor.textSecondary)
                }
            }
            TargetsSplit(t: targets)
            let last = s.data.history.first
            if targets.origin == .suggested, let last, let goalKg = s.data.weightGoalTargetKg {
                Note(T.targetsDefinedByPercentSuggested(Fmt.shortDate(last.changedAt),
                                                        T.goalsDefaultNameReach("\(Fmt.num(FoodWeight.shown(goalKg), 1)) \(FoodWeight.unit)")))
            } else if TargetsView.showsLastChange(isSelf: s.isSelf, dependent: s.dependent), let last {
                Note(targetsLastChangeText(Fmt.shortDate(last.changedAt), who: s.who(last.changedBy, you: T.diaryYouLower)))
            }
        }
    }

    @ViewBuilder private func content(_ s: MemberData<MemberTargets>) -> some View {
        MemberChips(context: s.context, memberId: s.memberId) { m in Task { await model.pick(member: m) } }
        TargetsBanner(isSelf: s.isSelf, dependent: s.dependent, name: s.memberName)
        if let targets = s.data.targets {
            let staleKey = "\(s.context.familyId)|\(s.memberId)|\(s.data.currentWeightKg.map { String($0) } ?? "")"
            // Prototype MetaNutricional `antiga` (RF-ALI-MACRO-012): the weight moved since the suggestion; the target never
            // changes by itself. "Manter" hides the notice until the weight changes again.
            if s.data.staleSuggestion && !model.kept.contains(staleKey) {
                MfpBanner(T.targetsStaleBanner(s.data.history.first.map { Fmt.shortDate($0.changedAt) } ?? "",
                                               Fmt.num(FoodWeight.shown(s.data.suggestionWeightKg ?? 0), 1),
                                               Fmt.num(FoodWeight.shown(s.data.currentWeightKg ?? 0), 1), FoodWeight.unit),
                          tone: .warning, glyph: MfpGlyph.refresh, onDismiss: nil) {
                    MfpButton(T.targetsRecalculate, variant: .text, fullWidth: false) { onNavigate(.targetsCalculate) }
                    MfpButton(T.targetsKeep, variant: .text, fullWidth: false) { model.keep(staleKey) }
                }
            }
            // Prototype MetaNutricional `ver` (`sx-split`): the target on the left, who sees it and the actions on the right.
            if s.isSelf {
                DiarySplit {
                    dailyPanel(s, targets)
                    VStack(alignment: .leading, spacing: MfpSpace.s3) {
                        Panel {
                            PanelHeading(T.targetsWhoSees)
                            Note(T.targetsWhoSeesBody)
                        }
                        VStack(spacing: MfpSpace.s2) {
                            dailyRow(s)
                            TapRow(title: T.targetsChange) { onNavigate(.targetsEdit) }
                            // RN-ALI-MACRO-004 (DIV-1955): never for a dependent, not even on the own target.
                            if TargetsView.offersSuggestion(dependent: s.dependent) { TapRow(title: T.targetsCalculateSuggested) { onNavigate(.targetsCalculate) } }
                            TapRow(title: T.targetsHistory) { onNavigate(.targetsHistory) }
                            DangerRow(title: T.targetsRemove) { model.clearError(); removeOpen = true }
                        }
                    }
                }
            } else {
                dailyPanel(s, targets)
                dailyRow(s)
                if s.dependent {
                    // RF-ALI-MACRO-005: the responsible adult also removes a dependent's target.
                    DangerRow(title: T.targetsRemove) { model.clearError(); removeOpen = true }
                }
            }
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        } else {
            MfpEmptyState(s.isSelf ? T.targetsEmptyTitle : T.targetsChangeOf(s.memberName), message: T.targetsEmptyBody, glyph: FoodGlyph.target) {
                MfpButton(T.targetsSetInGrams) { onNavigate(.targetsEdit) }
                // RN-ALI-MACRO-004: no suggestion for a dependent.
                if !s.dependent { MfpButton(T.targetsCalculateSuggestion, variant: .outline) { onNavigate(.targetsCalculate) } }
            }
            if s.dependent { Note(T.targetsDependentNoSuggestion) }
        }
    }
}

/// A destructive action in a list ("Remover a meta"): the ListItem with its title in `danger-fg`.
struct DangerRow: View {
    let title: String
    let action: () -> Void
    var body: some View {
        Button(action: action) { MfpListItem(title, showsTrailing: false, danger: true) }.buttonStyle(.plain)
    }
}

/// RF-ALI-MACRO-001, -002, -004 (grams), -009 (calories and %), -011 (restore the goal's split).
struct TargetsEditView: View {
    let model: TargetsModel
    let onBack: () -> Void
    @State private var form: TargetsForm?
    /// The form came from the suggestion's "Ajustar": its split stays (review of PR 752).
    @State private var fromDraft = false
    @Environment(\.horizontalSizeClass) private var sizeClass
    private let percentFirst: Bool

    /// `percent`: the form starts in "Por percentual"; `form`: the form as typed (capture tests of the roteiro).
    init(model: TargetsModel, onBack: @escaping () -> Void, percent: Bool = false, form: TargetsForm? = nil) {
        self.model = model; self.onBack = onBack; percentFirst = percent
        _form = State(initialValue: form)
    }

    var body: some View {
        let s = model.current
        let title = s.map { $0.isSelf ? T.targetsEditTitle : T.targetsChangeOf($0.memberName) } ?? T.targetsEditTitle
        // The page body is 16 apart (`proto-shell__body`): the banner, then the form in one `sx-stack`, 12 apart.
        MemberPage(title: title, model: model, snackbar: nil, onBack: onBack, spacing: MfpSpace.s4) { s in
            TargetsBanner(isSelf: s.isSelf, dependent: s.dependent, name: s.memberName)
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                if let form { fields(form) }
                // RN-ALI-MACRO-004: the app never suggests a dependent's target (prototype MetaNutricional `dependente`).
                if s.dependent && !s.isSelf { Note(T.targetsDependentNoSuggestion) }
                Note(T.targetsHealthNotice)
                if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
            }
        } dock: { _ in
            FoodsDock(title: T.commonSave, busy: model.busy) {
                guard var f = form else { return }
                let input = f.input(goal: model.goalSplit)
                form = f
                if let input { Task { await model.save(input) } }
            }
            .disabled(form.map { $0.percentMode && $0.sum != 100 } ?? true)
        }
        // Watches the load, not the target: a member without one has nil before and after it (DIV-1303).
        .onChange(of: model.current != nil, initial: true) {
            if form == nil, let s = model.current {
                let draft = model.takeDraft()
                fromDraft = draft != nil
                var f = TargetsForm(draft ?? s.data.targets)
                if percentFirst { f.switchMode(toPercent: true) }
                form = f
            }
        }
        .onChange(of: model.saved) { _, saved in if saved { onBack() } }
        // The goal's split (DIV-1952); a member without a target starts from it, as the web.
        .task(id: model.current?.memberId) {
            guard let s = model.current else { return }
            await model.loadGoalSplit()
            if Self.startsFromGoal(targets: s.data.targets, fromDraft: fromDraft, form: form) { form?.restoreSplit(model.goalSplit) }
        }
    }

    /// A member without a target starts from the goal's split, unless the form came from "Ajustar" or was already changed.
    static func startsFromGoal(targets: Targets?, fromDraft: Bool, form: TargetsForm?) -> Bool {
        targets == nil && !fromDraft && form?.split == DiaryRules.defaultSplit
    }

    private func bind(_ key: WritableKeyPath<TargetsForm, String>) -> Binding<String> {
        Binding(get: { form?[keyPath: key] ?? "" }, set: { v in form?[keyPath: key] = v })
    }

    /// The three macros two by two on regular widths (`mfp-nutri-fields`, 16 apart), one under the other on the phone.
    @ViewBuilder private func macros(_ a: some View, _ b: some View, _ c: some View) -> some View {
        if sizeClass == .regular {
            VStack(spacing: MfpSpace.s4) {
                HStack(alignment: .top, spacing: MfpSpace.s4) {
                    a.frame(maxWidth: .infinity)
                    b.frame(maxWidth: .infinity)
                }
                HStack(alignment: .top, spacing: MfpSpace.s4) {
                    c.frame(maxWidth: .infinity)
                    Color.clear.frame(maxWidth: .infinity, maxHeight: 0)
                }
            }
        } else {
            // `.sx-fields`: one column, 16 apart.
            VStack(spacing: MfpSpace.s4) { a; b; c }
        }
    }

    @ViewBuilder private func fields(_ f: TargetsForm) -> some View {
        MfpSegmentedControl(T.targetsHowToSet, options: [T.targetsModeGrams, T.targetsModePercent], selected: f.percentMode ? 1 : 0) { i in
            form?.switchMode(toPercent: i == 1)
        }
        if !f.percentMode {
            macros(MfpField(T.nutritionCarbs, text: bind(\.carbs), kind: .integer, unit: "g"),
                   MfpField(T.nutritionProtein, text: bind(\.protein), kind: .integer, unit: "g"),
                   MfpField(T.nutritionFat, text: bind(\.fat), kind: .integer, unit: "g"))
            // RN-ALI-MACRO-002: the derived calories show only when the three macros are set (DIV-325).
            if f.gramsOk && ![f.carbs, f.protein, f.fat].contains(where: { $0.trimmingCharacters(in: .whitespaces).isEmpty }) {
                Note(T.targetsTotalKcal(DiaryFmt.kcal(f.gramsKcal)))
            }
            if f.tried && !f.gramsOk { MfpBanner(T.targetsGramsInvalid, tone: .danger) }
            if f.tried && f.gramsOk && !f.anyMacro { MfpBanner(T.targetsMacroRequired, tone: .danger) }
        } else {
            MfpField(T.targetsKcalPerDayField, text: bind(\.kcal), error: f.tried && !f.kcalOk ? T.targetsKcalInvalid : nil, kind: .integer, unit: "kcal")
            macros(MfpField(T.nutritionCarbs, text: bind(\.pctCarbs), kind: .integer, unit: "%"),
                   MfpField(T.nutritionProtein, text: bind(\.pctProtein), kind: .integer, unit: "%"),
                   MfpField(T.nutritionFat, text: bind(\.pctFat), kind: .integer, unit: "%"))
            if f.sum == 100 {
                let g = f.fromPercent
                Note(T.targetsSum100(String(g?.carbs ?? 0), String(g?.protein ?? 0), String(g?.fat ?? 0)))
                // Prototype MetaNutricional `percentual`: the split as a donut under the fields.
                if let g {
                    TargetsSplit(t: Targets(kcal: f.k, proteinG: Double(g.protein), carbsG: Double(g.carbs), fatG: Double(g.fat),
                                            percentMode: true, percent: f.split))
                }
            } else {
                Text(T.targetsSumNot100).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.dangerFg)
                // RF-ALI-MACRO-009 C02 (DIV-200): the ring keeps the real proportions and shows the sum in its center.
                if f.sum > 0 { UnbalancedSplit(split: f.split, sum: f.sum) }
            }
            // RN-ALI-MACRO-012 (DIV-1952): the split of the member's weight goal, "Manter peso" without one.
            if f.split != model.goalSplit {
                MfpButton(T.targetsRestoreSplit(splitText(model.goalSplit)), variant: .text, glyph: MfpGlyph.refresh) { form?.restoreSplit(model.goalSplit) }
            }
        }
    }
}

/// "Última alteração: 8 dez · Marina", or only the date when who changed it left the family (DIV-2121).
func targetsLastChangeText(_ date: String, who: String?) -> String {
    let text = T.targetsLastChange(date, who ?? "")
    return who == nil && text.hasSuffix(" · ") ? String(text.dropLast(3)) : text
}

/// RF-ALI-MACRO-008.
struct TargetsHistoryView: View {
    let model: TargetsModel
    let onBack: () -> Void

    var body: some View {
        MemberPage(title: T.targetsHistoryTitle, model: model, snackbar: nil, onBack: onBack) { s in
            // 8 pt between the rows, as the prototype `historico`.
            VStack(spacing: MfpSpace.s2) {
                ForEach(Array(s.data.history.enumerated()), id: \.offset) { i, h in
                    let t = h.targets
                    // The first target, set in grams, reads as the prototype: "Meta criada: 250 g C…" (as on Android).
                    let first = i == s.data.history.count - 1 && !t.percentMode
                    let title: String = {
                        if t.carbsG == nil && t.proteinG == nil && t.fatG == nil { return T.targetsRemovedEntry }
                        if !first, let total = t.effectiveKcal { return "\(DiaryFmt.kcal(total)) kcal · \(splitText(splitOf(t)))" }
                        return T.targetsCreated(t.carbsG.map(wholeText) ?? "—", t.proteinG.map(wholeText) ?? "—", t.fatG.map(wholeText) ?? "—")
                    }()
                    let meta = [Fmt.shortDate(h.changedAt), s.who(h.changedBy, you: T.diaryYouLower), t.origin == .suggested ? T.targetsSuggestedByGoal : nil]
                        .compactMap { $0 }.joined(separator: " · ")
                    MfpListItem(title, meta: meta)
                }
            }
        } dock: { _ in EmptyView() }
    }
}

// MARK: - Restrictions

private struct RestrictionsBanner: View {
    let isSelf: Bool, dependent: Bool, name: String
    var body: some View {
        if !isSelf && dependent { MfpBanner(T.restrictionsDependentBanner(name), tone: .info) }
    }
}

/// RF-ALI-RESTRICAO-001 to -003: the member's diet and allergies, each with its "Alterar".
struct RestrictionsView: View {
    let model: RestrictionsModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    let onNavigate: (FoodsScreen) -> Void

    var body: some View {
        // Prototype Restricoes, `ver` and `dependente`: member chips, one panel per kind with "Alterar" under it.
        MemberPage(title: T.restrictionsTitle, model: model, snackbar: snackbar, onBack: onBack, namedOverline: true) { s in
            MemberChips(context: s.context, memberId: s.memberId) { m in Task { await model.pick(member: m) } }
            RestrictionsBanner(isSelf: s.isSelf, dependent: s.dependent, name: s.memberName)
            if showHealthNotice { MfpBanner(T.restrictionsHealthNotice, tone: .info) }
            let r = s.data
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                Panel {
                    PanelHeading(T.restrictionsDiet)
                    // `sx-note` has a 19.5 pt line in the prototype: 2 pt more under the single line than `Note`.
                    Note(r.diet.map(Fmt.dietName) ?? T.restrictionsNoDiet).padding(.bottom, 2)
                    change(T.restrictionsDiet) { onNavigate(.restrictionsDiet) }
                }
                Panel {
                    PanelHeading(T.restrictionsAllergiesAndIntolerances)
                    if r.restrictions.isEmpty { Note("—") } else {
                        MfpCluster(spacing: MfpSpace.s2) { ForEach(r.restrictions, id: \.self) { MfpBadge(Fmt.restrictionName($0), tone: .warning) } }
                    }
                    change(T.restrictionsAllergiesAndIntolerances) { onNavigate(.restrictionsAllergies) }
                }
                if s.isSelf || !s.dependent { Note(T.restrictionsExplain) }
            }
        } dock: { _ in EmptyView() }
        .onAppear {
            if let n = model.changes.take() { snackbar.show(MfpSnackbarMessage(noticeText(n))) }
            Self.healthSeen = true
        }
    }

    /// The health notice shows on the first opening only, as the web (`useFirstOpening`); captures pass it.
    @MainActor static var healthSeen = false
    @State private var firstOpening = !RestrictionsView.healthSeen
    var healthNotice: Bool?
    private var showHealthNotice: Bool { healthNotice ?? firstOpening }

    private func change(_ what: String, _ action: @escaping () -> Void) -> some View {
        MfpButton(T.restrictionsChange, variant: .text, glyph: FoodGlyph.edit, fullWidth: false, action: action)
            .accessibilityLabel("\(T.restrictionsChange): \(what)")
            .frame(maxWidth: .infinity)
    }
}

/// RF-ALI-RESTRICAO-001: the diet, one of the catalog or none.
struct DietView: View {
    let model: RestrictionsModel
    let onBack: () -> Void
    @State private var choice: String??

    /// `choice`: the diet as picked (capture test of the roteiro, prototype Restricoes `dieta`).
    init(model: RestrictionsModel, onBack: @escaping () -> Void, choice: String?? = nil) {
        self.model = model; self.onBack = onBack; _choice = State(initialValue: choice)
    }

    private func value(_ r: DietaryRestrictions) -> String? { choice ?? r.diet }

    var body: some View {
        let hints = ["vegetarian": T.restrictionsVegetarianHint, "vegan": T.restrictionsVeganHint, "pescatarian": T.restrictionsPescatarianHint]
        MemberPage(title: T.restrictionsDiet, model: model, snackbar: nil, onBack: onBack) { s in
            RestrictionsBanner(isSelf: s.isSelf, dependent: s.dependent, name: s.memberName)
            let options: [(id: String?, name: String)] = [(nil, T.restrictionsNoDiet)] + NutritionNames.diets.map { (Optional($0.id), Fmt.dietName($0.id)) }
            // 12 pt between the option cards, as the prototype `.sx-stack`.
            VStack(spacing: MfpSpace.s3) {
                ForEach(options, id: \.name) { o in
                    MfpCheckbox(o.name, isOn: Binding(get: { value(s.data) == o.id }, set: { if $0 { choice = .some(o.id) } }),
                                description: o.id.flatMap { hints[$0] }, radio: true)
                }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.restrictionsDiet)
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        } dock: { s in
            FoodsDock(title: T.commonSave, busy: model.busy) { Task { await model.save(diet: value(s.data), restrictions: s.data.restrictions) } }
                .disabled(value(s.data) == s.data.diet)
        }
        .onChange(of: model.saved) { _, saved in if saved { onBack() } }
    }
}

/// RF-ALI-RESTRICAO-002, -003: allergies and intolerances of the catalog.
struct AllergiesView: View {
    let model: RestrictionsModel
    let onBack: () -> Void
    @State private var picked: [String]?

    private func value(_ r: DietaryRestrictions) -> [String] { picked ?? r.restrictions }

    var body: some View {
        MemberPage(title: T.restrictionsAllergiesAndIntolerances, model: model, snackbar: nil, onBack: onBack) { s in
            RestrictionsBanner(isSelf: s.isSelf, dependent: s.dependent, name: s.memberName)
            let v = value(s.data)
            // Prototype Restricoes `alergias`: the two fieldsets 12 pt apart, the legend 14 pt above its checkboxes.
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                ForEach([("allergy", T.restrictionsAllergies), ("intolerance", T.restrictionsIntolerances)], id: \.0) { kind, legend in
                    VStack(alignment: .leading, spacing: 14) {
                        GroupHeading(legend)
                        // Plain checkboxes, one per line.
                        VStack(alignment: .leading, spacing: MfpSpace.s3) {
                            ForEach(NutritionNames.restrictions.filter { $0.kind == kind }, id: \.id) { r in
                                let label = kind == "allergy" ? Fmt.allergenName(r.allergens.first ?? "") : Fmt.restrictionName(r.id)
                                MfpCheckbox(label, isOn: Binding(get: { v.contains(r.id) }, set: { on in picked = on ? v + [r.id] : v.filter { $0 != r.id } }))
                            }
                        }
                    }
                }
            }
            // The explanation lives on the restrictions page only, as the prototype and the web.
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        } dock: { s in
            FoodsDock(title: T.commonSave, busy: model.busy) { Task { await model.save(diet: s.data.diet, restrictions: value(s.data)) } }
                .disabled(Set(value(s.data)) == Set(s.data.restrictions))
        }
        .onChange(of: model.saved) { _, saved in if saved { onBack() } }
    }
}
