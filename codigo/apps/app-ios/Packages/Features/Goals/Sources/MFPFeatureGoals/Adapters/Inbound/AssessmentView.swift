import MFPDesignSystem
import SwiftUI

/// Nova avaliação corporal e o resultado salvo (RF-SAU-PROGRESSO-007 e -008): protocolo, medidas com a faixa do
/// catálogo, sexo e data de nascimento do perfil de saúde para a equação, confirmação, gordura estimada e exclusão da avaliação.
public struct AssessmentView: View {
    @Bindable var model: AssessmentModel
    let onBack: () -> Void
    let onViewMeasures: () -> Void
    @State var confirming = false
    @State var deleting = false
    @State private var snackbar = MfpSnackbarCenter()

    /// Medidas de circunferências mostradas antes de "Mais N medidas" (as do protótipo aprovado).
    static let circumferenceFirst = 12

    public init(model: AssessmentModel, onBack: @escaping () -> Void = {}, onViewMeasures: @escaping () -> Void = {},
                confirming: Bool = false, deleting: Bool = false) {
        self.model = model; self.onBack = onBack; self.onViewMeasures = onViewMeasures
        _confirming = State(initialValue: confirming); _deleting = State(initialValue: deleting)
    }

    private var data: MemberHealth? { model.data }
    private var dependent: Bool { data?.member.kind == .dependent }
    private var catalog: MeasureCatalog { model.catalog }

    private var overline: String {
        guard let d = data, d.member.memberId != d.viewer.memberId else { return T.healthOverlineMeasurements }
        return T.healthOverlineMember(d.member.displayName)
    }

    private var title: String {
        if model.step == .result, let a = model.saved { return T.assessmentTitle(GFmt.day(a.date)) }
        return T.assessmentNew
    }

    private var protocolName: String {
        guard let pid = model.protocolId else { return T.assessmentProtocolCustom }
        switch pid {
        case MeasureCatalog.jp3Male: return T.assessmentSkinfold3Male
        case MeasureCatalog.jp3Female: return T.assessmentSkinfold3Female
        default: return catalog.protocol(pid)?.name(portuguese: T.portuguese) ?? pid
        }
    }

    public var body: some View {
        HealthPage(title: title, overline: overline, onBack: back, sectionNav: AnyView(EmptyView()), data: nil, select: { _ in },
                   form: true, step: data == nil ? nil : step, snackbar: snackbar) {
            if data == nil {
                GoalsNotRead(model: model)
            } else {
                switch model.step {
                case .chooseProtocol: protocolStep
                case .values: valuesStep
                case .profile: profileStep
                case .result: resultStep
                }
            }
        } dock: {
            if data != nil { dock }
        }
        .goalsNotice(model.session, on: snackbar)
        .task { if model.state == .loading { await model.refresh() } }
        .mfpDialog(isPresented: $confirming) { confirmDialog }
        .mfpDialog(isPresented: $deleting) { deleteDialog }
    }

    private func back() {
        switch model.step {
        case .values: model.step = .chooseProtocol
        case .profile: model.step = .values
        default: onBack()
        }
    }

    @ViewBuilder private var dock: some View {
        switch model.step {
        case .chooseProtocol:
            GoalsDock(T.commonContinue, disabled: model.choice == nil) { Task { await model.chooseProtocol() } }
        case .values:
            GoalsDock(T.assessmentSave, disabled: !model.canSave && !model.onlyMissing) {
                if model.requestSave() { confirming = true }
            }
        case .profile:
            GoalsDock(T.assessmentCalcAndSave, disabled: !model.profileValid, busy: model.busy) { Task { _ = await model.save() } }
        case .result:
            if data?.canManage ?? false {
                GoalsDock(title: T.assessmentViewMeasures, action: onViewMeasures) {
                    Button { deleting = true } label: { MfpStrokeIcon("M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", size: 20) }
                        .buttonStyle(.mfpIcon())
                        .accessibilityLabel(T.assessmentDelete)
                }
            } else {
                GoalsDock(T.assessmentViewMeasures, action: onViewMeasures)
            }
        }
    }

    // MARK: Passos

    private var step: String? {
        switch model.step {
        case .chooseProtocol: T.healthStep(1, 2, T.assessmentStepProtocol)
        case .values: T.healthStep(2, 2, protocolName)
        case .profile: T.assessmentBeforeCalc
        default: nil
        }
    }

    private func option(_ title: String, _ description: String, _ id: String) -> some View {
        MfpCheckbox(title, isOn: Binding(get: { model.choice == id }, set: { if $0 { model.choice = id } }), description: description, card: true)
    }

    @ViewBuilder private var protocolStep: some View {
        // sx-opt: as opções e a dica com 10 entre si; a dica em body-sm (14/1.45).
        VStack(alignment: .leading, spacing: 10) {
            option(T.assessmentProtocolSkinfold3, T.assessmentProtocolSkinfold3Help, MeasureCatalog.jp3Male)
            option(catalog.protocol(MeasureCatalog.jp7)?.name(portuguese: T.portuguese) ?? "", T.assessmentProtocolSkinfold7Help, MeasureCatalog.jp7)
            option(catalog.protocol(MeasureCatalog.circumferencesFull)?.name(portuguese: T.portuguese) ?? "", T.assessmentProtocolCircumferencesHelp,
                   MeasureCatalog.circumferencesFull)
            option(T.assessmentProtocolCustom, T.assessmentProtocolCustomHelp(catalog.measures.count), AssessmentModel.free)
            Text(T.assessmentSkinfoldHint).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private func field(_ id: String) -> some View {
        let m = catalog.measure(id)
        let issue = model.issue(id)
        let error: String? = {
            switch issue {
            case .outOfRange(_, let r): return T.assessmentRangeError(Int(r.lowerBound), Int(r.upperBound))
            case .invalid: return T.progressErrorPositive
            default: return model.required.contains(id) ? T.assessmentRequiredInProtocol : nil
            }
        }()
        return MfpField(m?.name(portuguese: T.portuguese) ?? id, text: Binding(get: { model.texts[id] ?? "" }, set: { model.texts[id] = $0 }),
                        help: error == nil ? m?.howTo(portuguese: T.portuguese) : nil, error: error, kind: .decimal, unit: GFmt.unit(m?.unit ?? "", m.map { .catalog($0.id) }))
    }

    @ViewBuilder private var valuesStep: some View {
        if model.choice == AssessmentModel.free {
            // proto-form-col sx-opt: aviso, medidas (sx-opt) e campos com 10 entre eles.
            VStack(alignment: .leading, spacing: 10) {
                if dependent, let d = data { MfpBanner(T.assessmentDependentBanner(d.member.displayName), tone: .info, glyph: MfpGlyph.info) }
                measureChips
                FieldsGrid { ForEach(model.measureIds, id: \.self) { field($0) } }
            }
        } else {
            valuesFields
        }
        DateFieldRow(label: T.assessmentDate, day: Binding(get: { model.date }, set: { if let d = $0 { model.date = d } }), today: model.data?.today,
                     error: model.issues.contains(.futureDate) ? T.progressErrorFutureDate : nil)
        if !model.required.isEmpty {
            MfpButton(T.assessmentSaveAsFree, variant: .text, fullWidth: false) { model.saveAsFree(); confirming = true }
        }
    }

    @ViewBuilder private var valuesFields: some View {
        if dependent, let d = data { MfpBanner(T.assessmentDependentBanner(d.member.displayName), tone: .info, glyph: MfpGlyph.info) }
        if model.protocolId == MeasureCatalog.circumferencesFull {
            let ids = model.measureIds
            let torso = ids.filter { catalog.measure($0)?.side == nil }
            let limbs = ids.filter { catalog.measure($0)?.side != nil }
            let shownLimbs = model.showMore ? limbs : Array(limbs.prefix(max(0, Self.circumferenceFirst - torso.count)))
            let rest = limbs.dropFirst(shownLimbs.count)
            // proto-form-col sx-opt: grupos, campos e "Mais N medidas" com 10 entre eles.
            VStack(alignment: .leading, spacing: 10) {
                GroupLabel(T.assessmentGroupTorso)
                FieldsGrid { ForEach(torso, id: \.self) { field($0) } }
                GroupLabel(T.assessmentGroupLimbs)
                FieldsGrid { ForEach(shownLimbs, id: \.self) { field($0) } }
                if !rest.isEmpty {
                    MfpButton(T.assessmentMoreMeasures(rest.count, rest.compactMap { catalog.measure($0)?.name(portuguese: T.portuguese).lowercased(with: GFmt.locale) }.joined(separator: ", ")),
                              variant: .text) { model.showMore = true }
                }
            }
        } else {
            FieldsGrid { ForEach(model.measureIds, id: \.self) { field($0) } }
        }
    }

    /// Medidas da avaliação livre: chips das mais usadas (ou de todas, com "Ver as N medidas").
    static let featuredMeasures = [MeasureCatalog.bodyWeight, "circumference-waist", "circumference-hips", "circumference-arm-relaxed-right",
                                   "circumference-thigh-right", "circumference-calf-right"]
    @State private var allMeasures = false

    private var measureChips: some View {
        let all = catalog.measures.map(\.id)
        let shown = allMeasures ? all : Self.featuredMeasures.filter { id in all.contains(id) }
        return VStack(alignment: .leading, spacing: 10) {
            Text(T.assessmentMeasuresLabel).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
            MfpCluster(spacing: MfpSpace.s2) {
                ForEach(shown, id: \.self) { id in
                    let on = model.freeMeasures.contains(id)
                    MfpChip(GFmt.longName(.catalog(id)), selected: on) {
                        if on { model.freeMeasures.removeAll { $0 == id } } else { model.freeMeasures.append(id) }
                    }
                }
            }
            if !allMeasures {
                // mfp-button--text --sm, no início da linha (align-self: flex-start).
                MfpButton(T.goalsViewAllMeasures(catalog.measures.count), variant: .text, size: .small, fullWidth: false) { allMeasures = true }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.assessmentMeasuresLabel)
    }

    @ViewBuilder private var profileStep: some View {
        // proto-form-col sx-opt: banner, sex and date of birth 10 apart; 8 under the sex label.
        VStack(alignment: .leading, spacing: 10) {
            MfpBanner(T.assessmentProfileBanner, tone: .info, glyph: MfpGlyph.info)
            VStack(alignment: .leading, spacing: 8) {
                Text(T.assessmentSex).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                MfpSectionNav(label: T.assessmentSex, sections: [(T.assessmentMale, model.sex == .male), (T.assessmentFemale, model.sex == .female)]) { i in
                    model.sex = i == 0 ? .male : .female
                }
            }
            // Date of birth with the design system DatePicker field (no calendar glyph, as in the approved screen).
            DateFieldRow(label: T.assessmentBirthDate, day: $model.birthDate, today: nil, error: profileError, showsIcon: false,
                         latest: model.data?.today, initial: model.data.map { Day($0.today.year - 30, $0.today.month, 1) })
        }
    }

    private var profileError: String? {
        switch model.profileIssue {
        case .underage: T.assessmentErrorUnder18
        case .futureBirthDate: T.progressErrorFutureDate
        case nil: nil
        }
    }

    private func entryTitle(_ e: ProgressEntry) -> String {
        if e.source == .estimatedFromSkinfolds { return GFmt.measureName(e.measure) }
        return GFmt.longName(e.measure)
    }

    private func entryMeta(_ e: ProgressEntry) -> String {
        if e.source == .estimatedFromSkinfolds { return T.progressEstimatedFromSkinfolds }
        let kind = e.measure.measureId.flatMap { catalog.measure($0)?.group } == .skinfold ? T.assessmentKindSkinfold
            : catalog.groupName(.circumference, portuguese: T.portuguese).lowercased(with: GFmt.locale)
        if let d = data, let g = d.activeGoals(for: e.measure).first { return T.healthJoinDot(kind, T.progressCountsForLower(g.title)) }
        return kind
    }

    @ViewBuilder private var resultStep: some View {
        if let a = model.saved {
            if let fat = a.estimatedBodyFat {
                let sites = a.protocolId.flatMap { catalog.protocol($0)?.measures.count } ?? 3
                VStack(alignment: .leading, spacing: 0) {
                    Text(T.assessmentResultLabel(GFmt.measureName(.bodyFat).replacingOccurrences(of: " (%)", with: "")).uppercased(with: GFmt.locale))
                        .font(MfpFont.sans(12, .caption, .bold)).tracking(0.72)
                    Text(GFmt.entry(fat, .bodyFat, "%")).font(MfpFont.serif(40, .largeTitle)).monospacedDigit()
                    Text(T.assessmentResultNote(sites)).font(MfpFont.bodySm).fixedSize(horizontal: false, vertical: true)
                        .padding(.top, 4)
                }
                .foregroundStyle(MfpModule.saude.foreground)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(20)
                .background(MfpModule.saude.background, in: .rect(cornerRadius: MfpRadius.xl))
                // O resultado fica sob a linha do passo (vazia neste estado) e a 9 pt do título dos registros.
                .padding(.top, 14).padding(.bottom, -7)
            }
            VStack(alignment: .leading, spacing: 10) {
                Text(T.assessmentRecordedOn(GFmt.day(a.date))).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                DividedList(items: model.savedEntries) { e in
                    ValueRow(title: entryTitle(e), meta: entryMeta(e), value: GFmt.entry(e.value, e.measure, e.unit), action: nil)
                }
            }
        }
    }

    // MARK: Diálogos

    private var valuesSummary: String {
        let parts = model.measureIds.compactMap { id -> String? in
            guard let v = model.values[id], let m = catalog.measure(id) else { return nil }
            return "\(m.name(portuguese: T.portuguese).lowercased(with: GFmt.locale)) \(GFmt.entry(v, .catalog(id), m.unit))"
        }
        guard let last = parts.last else { return "" }
        return parts.count == 1 ? last : T.healthJoinAnd(parts.dropLast().joined(separator: ", "), last)
    }

    private var confirmDialog: some View {
        let skin = model.protocolId.flatMap { catalog.protocol($0) }?.isSkinfold == true
        let name = model.protocolId.flatMap { catalog.protocol($0) }.map { $0.isSkinfold ? T.assessmentSkinfoldShort($0.measures.count) : $0.name(portuguese: T.portuguese) }
            ?? T.assessmentProtocolCustomName
        let estimates = skin && !dependent
        return MfpDialog(T.assessmentConfirmTitle(GFmt.day(model.date)), actions: [
            MfpDialogAction(T.assessmentReview) { confirming = false },
            MfpDialogAction(T.commonSave, variant: .primary, busy: model.busy) {
                Task { _ = await model.save(); confirming = false }
            },
        ], onDismiss: { confirming = false }) {
            MfpDialogBody(estimates ? T.assessmentConfirmBody(name, valuesSummary) : T.assessmentConfirmBodyNoEstimate(name, valuesSummary))
        }
    }

    private var deleteDialog: some View {
        let entries = model.savedEntries
        let skin = entries.filter { $0.measure.measureId.flatMap { catalog.measure($0)?.group } == .skinfold }.count
        let est = entries.contains { $0.source == .estimatedFromSkinfolds }
        let list = est ? T.assessmentDeleteItemsSkinfold(skin) : T.assessmentDeleteItemsMeasures(entries.count)
        return MfpDialog(T.assessmentDeleteTitle(model.saved.map { GFmt.day($0.date) } ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { deleting = false },
            MfpDialogAction(T.commonDelete, variant: .danger, busy: model.busy) { Task { let done = await model.deleteSaved(); deleting = false; if done { onBack() } } },
        ], onDismiss: { deleting = false }) {
            MfpDialogBody(T.assessmentDeleteBody(entries.count, list))
        }
    }
}

/// `sx-fields`: uma coluna; duas a partir de 600 pt, com 16 pt entre os campos.
struct FieldsGrid<Content: View>: View {
    @ViewBuilder let content: () -> Content
    @Environment(\.horizontalSizeClass) private var sizeClass
    @MfpLargeTextOnPhone private var largeText
    var body: some View {
        if sizeClass == .regular, !largeText {
            LazyVGrid(columns: [GridItem(.flexible(), spacing: MfpSpace.s4, alignment: .top), GridItem(.flexible(), alignment: .top)],
                      alignment: .leading, spacing: MfpSpace.s4) { content() }
        } else {
            VStack(alignment: .leading, spacing: MfpSpace.s4) { content() }
        }
    }
}
