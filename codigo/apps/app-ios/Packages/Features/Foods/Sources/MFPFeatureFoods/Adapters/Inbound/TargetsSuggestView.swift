import MFPCommon
import MFPDesignSystem
import SwiftUI

// Calcular meta (RF-ALI-MACRO-010, DEC-744, DEC-748): prototype MetaNutricional `sugerida`, as the web's
// TargetsSuggestPage. The account is the service's; the screen asks only what the health area does not know (C03), and
// never offers a suggestion for a dependent (RN-ALI-MACRO-004).

struct TargetsSuggestView: View {
    @Bindable var model: TargetsSuggestModel
    let onBack: () -> Void
    let onNavigate: (FoodsScreen) -> Void
    @State private var picking: Picking?

    enum Picking: Identifiable { case pace, level, sex, birth; var id: Self { self } }

    var body: some View {
        FoodsPage(title: T.targetsCalculateTitle, overline: T.navNutrition, large: true, onBack: onBack, spacing: MfpSpace.s3) {
            switch model.state {
            case .loading: FoodsLoading()
            case .failed: FoodsLoadError { Task { await model.load() } }
            case .ready(let s):
                if s.dependent { MfpEmptyState(T.targetsDependentNoSuggestion, glyph: FoodGlyph.target) } else { form(s) }
            }
        } dock: {
            if let s = model.state.value, !s.dependent {
                FoodsDock(title: T.targetsUseThis, busy: model.busy) {
                    Task { await model.use { kg in T.goalsDefaultNameReach("\(weight(kg)) \(FoodWeight.unit)") } }
                }
                .disabled(model.suggested == nil)
            }
        }
        .task { if model.state.value == nil { await model.load() } }
        .onChange(of: model.params) { _, _ in model.paramsChanged() }
        .onChange(of: model.saved) { _, saved in if saved { onBack() } }
        .mfpSheet(item: picking) { p in sheet(p) }
    }

    private func weight(_ kg: Double) -> String { Fmt.num(FoodWeight.shown(kg), 1) }
    private func perWeek(_ pct: Double) -> String? { model.weightKg.map { Fmt.num(FoodWeight.shown(pct / 100 * $0), 2) } }
    private func goalOf(_ g: WeightGoal) -> NutritionGoalName? { NutritionNames.goals.first { $0.id == g.catalogId } }
    private func levelName(_ l: ActivityLevel) -> String { NutritionNames.activityLevels.first { $0.id == l.catalogId }?.name() ?? l.rawValue }
    private func paceName(_ v: Double) -> String {
        perWeek(v).map { T.targetsPaceOption(Fmt.num(v, 2), $0, FoodWeight.unit) } ?? T.targetsPaceOfWeight(Fmt.num(v, 2))
    }
    private var paceOptions: [(id: String, name: String)] { (goalOf(model.g)?.paces ?? []).map { (String($0), paceName($0)) } }
    private var levelOptions: [(id: String, name: String)] { ActivityLevel.allCases.map { ($0.rawValue, levelName($0)) } }
    private var sexOptions: [(id: String, name: String)] { [("", "—"), ("female", T.assessmentFemale), ("male", T.assessmentMale)] }

    @ViewBuilder private func form(_ s: TargetsSuggestModel.Ready) -> some View {
        let p = s.prefill
        let result = model.result
        let missing = result?.missingProfile ?? []
        let askProfile = !model.informed && (missing.contains { $0 != .weight } || !model.heightText.isEmpty || !model.sex.isEmpty || !model.birthDate.isEmpty)
        Note(T.targetsSuggestionIntro)
        GroupHeading(T.targetsGoal)
        // 12 pt between the option cards, as the prototype `.sx-stack`.
        VStack(spacing: MfpSpace.s3) {
            ForEach(WeightGoal.allCases, id: \.self) { g in
                let item = goalOf(g)
                MfpCheckbox(item?.name() ?? g.rawValue, isOn: Binding(get: { model.g == g }, set: { if $0 { model.goal = g; model.pace = nil } }),
                            description: item?.description(), radio: true)
            }
        }
        // RF-ALI-MACRO-010 C03 (DIV-232): with the weight goal of the health area, its target is on the screen.
        if model.g != .maintain, p.hasWeightGoal, let t = p.targetWeightKg {
            Note(T.targetsFromWeightGoal(s.goalTitle ?? T.goalsDefaultNameReach("\(weight(t)) \(FoodWeight.unit)")))
        }
        // RN-ALI-MACRO-014: the weight and the target come from the health area; asked only when it has none.
        if p.currentWeightKg == nil {
            MfpField(T.targetsCurrentWeightField(FoodWeight.unit), text: $model.weightText, help: T.targetsCurrentWeightHint, kind: .decimal, unit: FoodWeight.unit)
        }
        if model.g != .maintain, !p.hasWeightGoal {
            MfpField(T.targetsTargetWeightField(FoodWeight.unit), text: $model.targetText, help: T.targetsTargetWeightHint, kind: .decimal, unit: FoodWeight.unit)
        }
        if let problem = result?.problem {
            let w = weight(model.weightKg ?? 0)
            MfpBanner(problem == .targetNotBelow ? T.targetsTargetNotBelow(w, FoodWeight.unit) : T.targetsTargetNotAbove(w, FoodWeight.unit), tone: .warning)
        }
        if model.g != .maintain, let pace = model.paceInUse {
            PickerField(label: T.targetsPacePerWeek, value: String(pace), options: paceOptions, chevron: false) { picking = .pace }
            Note(T.targetsRecommendedPace(Fmt.num(model.recommended, 2)))
        }
        GroupHeading(T.targetsRestingEnergy)
        VStack(spacing: MfpSpace.s3) {
            MfpCheckbox(T.targetsFromProfile, isOn: Binding(get: { !model.informed }, set: { if $0 { model.resting = false } }),
                        description: T.targetsFromProfileHint, radio: true)
            MfpCheckbox(T.targetsEnterResting, isOn: Binding(get: { model.informed }, set: { if $0 { model.resting = true } }),
                        description: T.targetsEnterRestingHint, radio: true)
        }
        if model.informed {
            MfpField(T.targetsRestingKcalField, text: Binding(
                get: { model.restingText.isEmpty && model.resting == nil ? p.restingKcal.map { DiaryFmt.kcal($0) } ?? "" : model.restingText },
                set: { model.resting = true; model.restingText = $0 }), kind: .integer, unit: "kcal")
        }
        // RN-ALI-MACRO-015: height, sex and birth date asked only for the account, saying what for (C08).
        if askProfile {
            Note(T.targetsProfileForCalculation)
            if missing.contains(.height) || !model.heightText.isEmpty {
                MfpField(T.targetsHeightField, text: $model.heightText, kind: .integer, unit: "cm")
            }
            if missing.contains(.sex) || !model.sex.isEmpty {
                PickerField(label: T.assessmentSex, value: model.sex, options: sexOptions) { picking = .sex }
            }
            if missing.contains(.birthDate) || !model.birthDate.isEmpty {
                PickerField(label: T.assessmentBirthDate, value: model.birthDate,
                            options: [(model.birthDate, DiaryDay(iso: model.birthDate).map { $0.date.formatted(.dateTime.day().month(.wide).year().locale(Fmt.locale)) } ?? "")]) { picking = .birth }
            }
            if !missing.isEmpty { Note(T.targetsMissingProfile) }
        }
        PickerField(label: T.targetsActivityLevel, value: model.lv.rawValue, options: levelOptions, chevron: false) { picking = .level }
        if let suggested = model.suggested {
            Panel {
                if let e = estimate(result?.explanation, suggested) { Note(e) }
                Note(T.targetsSuggested)
                HStack(alignment: .lastTextBaseline, spacing: 4) {
                    Text(DiaryFmt.kcal(suggested.kcal ?? 0)).font(MfpFont.serif(34, .largeTitle)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    Text(T.targetsKcalPerDay).font(MfpFont.sans(14, .subheadline, .medium)).foregroundStyle(MfpColor.textSecondary)
                }
                TargetsSplit(t: suggested)
                if result?.explanation?.floorApplied == true { Note(T.targetsFloorApplied(DiaryFmt.kcal(suggested.kcal ?? 0))) }
                MfpButton(T.targetsAdjust, variant: .text) { model.adjust(); onNavigate(.targetsEdit) }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.targetsSuggested)
        }
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
    }

    private func estimate(_ x: SuggestionExplanation?, _ suggested: Targets) -> String? {
        guard let x else { return nil }
        let total = DiaryFmt.kcal(x.maintenanceKcal ?? ((x.bmrKcal * x.factor) / 10).rounded() * 10)
        let base = (total, DiaryFmt.kcal(x.bmrKcal), Fmt.num(x.factor, 2), Fmt.lower(levelName(model.lv)))
        guard model.g != .maintain, let p = model.paceInUse, let w = model.weightKg else {
            return T.targetsEstimateMaintain(base.0, base.1, base.2, base.3)
        }
        let adjust = DiaryFmt.kcal(abs(x.adjustmentKcal))
        let per = perWeek(p) ?? ""
        return model.g == .lose
            ? T.targetsEstimate(base.0, base.1, base.2, base.3, adjust, Fmt.num(p, 2), weight(w), per, FoodWeight.unit)
            : T.targetsEstimateGain(base.0, base.1, base.2, base.3, adjust, Fmt.num(p, 2), weight(w), per, FoodWeight.unit)
    }

    @ViewBuilder private func sheet(_ p: Picking) -> some View {
        switch p {
        case .pace:
            PickerSheet(label: T.targetsPacePerWeek, value: String(model.paceInUse ?? 0), options: paceOptions,
                        pick: { model.pace = Double($0) }, close: { picking = nil })
        case .level:
            PickerSheet(label: T.targetsActivityLevel, value: model.lv.rawValue, options: levelOptions,
                        pick: { model.level = ActivityLevel(rawValue: $0) }, close: { picking = nil })
        case .sex:
            PickerSheet(label: T.assessmentSex, value: model.sex, options: sexOptions, pick: { model.sex = $0 }, close: { picking = nil })
        case .birth:
            BirthDateSheet(value: model.birthDate, today: model.useCases.today(), pick: { model.birthDate = $0 }, close: { picking = nil })
        }
    }
}

/// The birth date of the account (RN-ALI-MACRO-015): the system's calendar, up to today.
private struct BirthDateSheet: View {
    let value: String
    let today: DiaryDay
    let pick: (String) -> Void
    let close: () -> Void
    @State private var selected = Date()

    var body: some View {
        MfpContainedSheet(T.assessmentBirthDate, closeLabel: T.commonClose, onDismiss: close) {
            VStack(spacing: MfpSpace.s3) {
                DatePicker(T.assessmentBirthDate, selection: $selected, in: ...today.date, displayedComponents: .date)
                    .datePickerStyle(.graphical).labelsHidden()
                    .environment(\.timeZone, TimeZone(identifier: "UTC")!)
                    .environment(\.locale, Fmt.locale)
                MfpButton(T.addFoodChooseOne) { pick(DiaryDay(selected, timeZone: TimeZone(identifier: "UTC")!).iso); close() }
            }
            .padding(.horizontal, MfpSpace.s4)
        }
        .onAppear { if let d = DiaryDay(iso: value) { selected = d.date } }
    }
}
