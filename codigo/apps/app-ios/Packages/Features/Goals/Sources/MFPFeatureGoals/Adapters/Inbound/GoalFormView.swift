import MFPDesignSystem
import SwiftUI

/// Novo objetivo em 3 passos (tipo, medida, valores) e Editar objetivo (RF-SAU-OBJETIVO-002, -004, -007).
public struct GoalFormView: View {
    @Bindable var model: GoalFormModel
    let sectionNav: AnyView
    let onBack: () -> Void
    let onDone: () -> Void
    @State private var snackbar = MfpSnackbarCenter()
    @Environment(\.mfpSheetTexts) private var texts

    /// Medidas mais comuns em objetivos, mostradas antes de "Ver as 25 medidas" (as do protótipo aprovado).
    static let featured = ["circumference-waist", "circumference-abdomen", "circumference-arm-flexed-right",
                           MeasureCatalog.bodyFat, "skinfold-abdominal"]

    public init(model: GoalFormModel, sectionNav: AnyView, onBack: @escaping () -> Void = {}, onDone: @escaping () -> Void = {}) {
        self.model = model; self.sectionNav = sectionNav; self.onBack = onBack; self.onDone = onDone
    }

    private var editing: Bool { model.editing != nil }

    public var body: some View {
        HealthPage(title: editing ? T.goalsEditTitle : T.goalsNew, overline: T.navHealth, onBack: back, sectionNav: sectionNav,
                   data: model.data, select: { id in Task { await model.select(member: id) } }, form: true, spacing: 10,
                   snackbar: snackbar) {
            if model.data == nil { GoalsNotRead(model: model) } else if editing { editFields } else { steps }
        } dock: {
            if model.data != nil { GoalsDock(dockTitle, disabled: !model.canContinue, busy: model.busy) { primary() } }
        }
        .goalsNotice(model.session, on: snackbar)
        .task { if model.state == .loading { await model.refresh() } }
        .mfpDialog(isPresented: $model.askingToDiscard) {
            MfpDialog(texts.discardTitle, actions: [
                MfpDialogAction(texts.keepEditing) { model.askingToDiscard = false },
                MfpDialogAction(texts.discard, variant: .danger) { model.askingToDiscard = false; onBack() },
            ]) {}
        }
    }

    private var dockTitle: String {
        if editing { return T.commonSave }
        return model.step == .values ? T.goalsCreate : T.commonContinue
    }

    /// "Voltar" of the edition asks first when something changed (RN-SAU-OBJETIVO-012); while it is being saved it waits.
    func back() {
        if editing, model.busy { return }
        if model.changed { model.askingToDiscard = true } else if !model.back() { onBack() }
    }

    private func primary() {
        if editing || model.step == .values {
            Task { if await model.save() { onDone() } }
        } else {
            model.next()
            if model.step == .values, !model.titleEdited { model.title = suggestedTitle }
        }
    }

    var suggestedTitle: String {
        guard let target = model.targetValue else { return model.title }
        let value = GFmt.plain(target, model.unit, model.measure)
        switch model.type {
        case .bodyWeight: return T.goalsDefaultNameReach(value)
        case .bodyMeasure:
            guard let m = model.measure else { return "" }
            let increase = (model.initialValue ?? target) < target
            return increase ? T.goalsDefaultNameMeasureIncrease(GFmt.measurePhrase(m), value) : T.goalsDefaultNameMeasure(GFmt.measurePhrase(m), value)
        case .performance: return T.goalsDefaultNameReach(value)
        case nil: return ""
        }
    }

    // MARK: Passos

    @ViewBuilder private var steps: some View {
        let names = [T.goalsStepType, T.goalsStepMeasure, T.goalsStepValues]
        StepLabel(T.healthStep(model.step.rawValue, 3, names[model.step.rawValue - 1]))
        switch model.step {
        case .type: typeStep
        case .measure: measureStep
        case .values: valuesStep
        }
    }

    private func option(_ title: String, _ description: String?, selected: Bool, _ select: @escaping () -> Void) -> some View {
        MfpCheckbox(title, isOn: Binding(get: { selected }, set: { if $0 { select() } }), description: description, card: true)
    }

    @ViewBuilder private var typeStep: some View {
        VStack(spacing: 10) {
            option(T.goalsTypeBodyWeight, T.goalsTypeBodyWeightHelp(GFmt.plain(78, "kg", .catalog(MeasureCatalog.bodyWeight))), selected: model.type == .bodyWeight) { model.type = .bodyWeight }
            option(T.goalsTypeMeasurement, T.goalsTypeMeasurementHelp, selected: model.type == .bodyMeasure) { model.type = .bodyMeasure }
            option(T.goalsTypePerformance, T.goalsTypePerformanceHelp, selected: model.type == .performance) { model.type = .performance }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.goalsTypeLabel)
    }

    private func description(_ m: Measure) -> String {
        guard let e = model.latest(.catalog(m.id)) else { return T.goalsNoEntries }
        let value = GFmt.entry(e.value, .catalog(m.id), e.unit)
        return e.source == .estimatedFromSkinfolds ? T.goalsLastEstimated(value, GFmt.day(e.date)) : T.goalsLastEntry(value, GFmt.day(e.date))
    }

    @ViewBuilder private var measureStep: some View {
        if model.type == .performance {
            MfpField(T.goalsPerformanceName, text: $model.performanceName, maxLength: GoalRules.performanceNameMaxLength)
            MfpField(T.goalsPerformanceUnit, text: $model.performanceUnit, maxLength: 16)
        } else {
            MfpSearchField(T.goalsSearchMeasure, text: $model.measureQuery, placeholder: T.goalsSearchMeasure)
            let all = model.searchableMeasures
            let shown = model.showAllMeasures || !model.measureQuery.isEmpty ? all : all.filter { Self.featured.contains($0.id) }
            let circ = shown.filter { $0.group == .circumference }
            let other = shown.filter { $0.group != .circumference }
            if !circ.isEmpty {
                GroupLabel(model.catalog.groupName(.circumference, portuguese: T.portuguese))
                VStack(spacing: 10) { ForEach(circ) { m in measureOption(m) } }
            }
            if !other.isEmpty {
                GroupLabel(T.goalsGroupCompositionSkinfolds)
                VStack(spacing: 10) { ForEach(other) { m in measureOption(m) } }
            }
            if !model.showAllMeasures && model.measureQuery.isEmpty {
                MfpButton(T.goalsViewAllMeasures(model.catalog.measures.count), variant: .text) { model.showAllMeasures = true }
            }
        }
    }

    private func measureOption(_ m: Measure) -> some View {
        option(GFmt.longName(.catalog(m.id)), description(m), selected: model.measureId == m.id) { model.measureId = m.id }
    }

    @ViewBuilder private var valuesStep: some View {
        let latest = model.measure.flatMap { model.latest($0) }
        MfpField(T.goalsStartValue, text: $model.initialText, help: latest.map { T.goalsStartValueHelp(GFmt.day($0.date)) },
                 kind: .decimal, unit: GFmt.unit(model.unit, model.measure))
        targetField
        deadlineField
        nameField
        if model.previousEntries > 0, let m = model.measure {
            Text(T.goalsPreviousEntries(model.previousEntries, GFmt.measureName(m).lowercased(with: GFmt.locale)))
                .font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private var targetHelp: String? {
        guard let i = model.initialValue, let t = model.targetValue, i != t else { return nil }
        let diff = GFmt.plain(abs(i - t), model.unit, model.measure)
        return t < i ? T.goalsReduceBy(diff) : T.goalsIncreaseBy(diff)
    }

    private var targetField: some View {
        MfpField(T.goalsTarget, text: $model.targetText, help: editing ? nil : targetHelp,
                 error: model.targetRefused ? T.goalsErrorTargetEqualsStart : nil, kind: .decimal, unit: GFmt.unit(model.unit, model.measure))
            .onChange(of: model.targetText) { _, _ in if !model.titleEdited { model.title = suggestedTitle } }
    }

    private var deadlineField: some View {
        DateFieldRow(label: T.goalsDeadline, optional: true, day: $model.deadline, today: model.data?.today,
                     error: model.deadlinePast ? T.goalsErrorDeadlinePast : nil)
    }

    private var nameField: some View {
        MfpField(T.goalsName, text: Binding(get: { model.title }, set: { model.title = $0; model.titleEdited = true }),
                 maxLength: GoalRules.titleMaxLength)
    }

    @ViewBuilder private var editFields: some View {
        if let g = model.editing {
            MfpField(T.goalsStartValue, text: .constant(GFmt.entry(g.initialValue, g.measure, g.unit)), help: T.goalsStartValueLockedHelp,
                     readOnly: true)
                .disabled(true)
            targetField
            deadlineField
            nameField
        }
    }
}
