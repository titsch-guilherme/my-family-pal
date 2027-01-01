import MFPDesignSystem
import SwiftUI

/// Seção Medidas (RF-SAU-PROGRESSO-002): o último valor de cada medida por grupo e a entrada da avaliação corporal.
public struct MeasuresView: View {
    @MfpLargeTextOnPhone private var largeText
    @Bindable var model: MeasuresModel
    let sectionNav: AnyView
    let onOpen: (MeasureKey) -> Void
    let onAssessment: () -> Void
    let onRecord: () -> Void
    @State private var snackbar = MfpSnackbarCenter()
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(model: MeasuresModel, sectionNav: AnyView, onOpen: @escaping (MeasureKey) -> Void = { _ in },
                onAssessment: @escaping () -> Void = {}, onRecord: @escaping () -> Void = {}) {
        self.model = model; self.sectionNav = sectionNav; self.onOpen = onOpen; self.onAssessment = onAssessment; self.onRecord = onRecord
        _snackbar = State(initialValue: goalsArrivalNotice(model.session))
    }

    private var data: MemberHealth? { model.data }
    private var own: Bool { data.map { $0.member.memberId == $0.viewer.memberId } ?? true }

    public var body: some View {
        GeometryReader { geo in
            HealthPage(title: T.navMeasurements, overline: data.map { $0.member.kind == .dependent ? T.healthOverlineMember($0.member.displayName) : T.navHealth } ?? T.navHealth,
                       sectionNav: sectionNav, data: data, select: { id in Task { await model.select(member: id) } },
                       snackbar: sizeClass == .regular ? snackbar : nil) {
                if let d = data { content(d, wide: geo.size.width >= 840 && !largeText) } else { GoalsNotRead(model: model) }
            } dock: {
                if data?.canManage ?? false { GoalsDock(T.progressRecordAnyMeasure) { onRecord() } }
            }
        }
        // As in Objetivos: over the tab bar on the phone, over the dock beside the navigation.
        .overlay { if sizeClass != .regular { Color.clear.mfpSnackbar(snackbar) } }
        .goalsNotice(model.session, on: snackbar)
        .task { if model.state == .loading || model.showsAnotherMember { await model.refresh() } }
    }

    private struct Group: Identifiable { let id: String; let title: String; let items: [MeasureSummary] }

    private func groups(_ d: MemberHealth) -> [Group] {
        let catalog = model.useCases.catalog
        let all = model.summaries.filter { $0.measure.measureId != nil }
        func of(_ gs: [Measure.Group]) -> [MeasureSummary] {
            all.filter { s in s.measure.measureId.flatMap { catalog.measure($0)?.group }.map { gs.contains($0) } ?? false }
        }
        return [
            Group(id: "composition", title: T.progressGroupWeightComposition, items: of([.bodyWeight, .bodyComposition])),
            Group(id: "circumference", title: catalog.groupName(.circumference, portuguese: T.portuguese), items: of([.circumference])),
            Group(id: "skinfold", title: catalog.groupName(.skinfold, portuguese: T.portuguese), items: of([.skinfold])),
        ].filter { !$0.items.isEmpty }
    }

    private func meta(_ s: MeasureSummary, _ d: MemberHealth) -> String {
        var parts = [GFmt.day(s.latest.date)]
        if let g = s.goalTitle { parts.append(T.progressGoalRef(lowerFirst(g))) }
        if s.latest.source == .estimatedFromSkinfolds { parts.append(T.progressFromSkinfolds) }
        if s.latest.source == .assessment, let a = d.assessments.first(where: { $0.assessmentId == s.latest.assessmentId }),
           let pid = a.protocolId, let p = model.useCases.catalog.protocol(pid), p.isSkinfold {
            parts.append(T.assessmentSkinfoldShort(p.measures.count))
        }
        return parts.joined(separator: " · ")
    }

    private func value(_ s: MeasureSummary) -> String {
        let v = GFmt.entry(s.latest.value, s.measure, s.latest.unit)
        return s.latest.source == .estimatedFromSkinfolds ? T.progressEstimatedValue(v) : v
    }

    @ViewBuilder private func content(_ d: MemberHealth, wide: Bool) -> some View {
        let gs = groups(d)
        SplitColumns(wide: wide) {
            if gs.isEmpty {
                Text(T.goalsMeasurementsEmpty).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
            }
            ForEach(gs) { g in
                GroupLabel(g.title)
                DividedList(items: g.items) { s in
                    ValueRow(title: GFmt.measureName(s.measure), meta: meta(s, d), value: value(s)) { onOpen(s.measure) }
                }
            }
        } right: {
            assessmentCard(d)
        }
    }

    private func assessmentCard(_ d: MemberHealth) -> some View {
        let last = d.assessments.max { $0.date < $1.date }
        let body: String = {
            guard let a = last else { return T.progressAssessmentBodyFirst }
            let p = a.protocolId.flatMap { model.useCases.catalog.protocol($0) }
            let name = p.map { $0.isSkinfold ? T.assessmentSkinfoldShort($0.measures.count) : $0.name(portuguese: T.portuguese) } ?? T.assessmentProtocolCustomName
            return T.progressAssessmentBody(GFmt.day(a.date), name)
        }()
        return MfpCard {
            VStack(alignment: .leading, spacing: 0) {
                Text(T.progressAssessmentTitle).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                Text(body).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).padding(.top, 6)
                    .fixedSize(horizontal: false, vertical: true)
                if d.canManage {
                    MfpButton(T.assessmentNew, variant: .outline, size: .small, fullWidth: false) { onAssessment() }.padding(.top, 12)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

func lowerFirst(_ s: String) -> String { s.prefix(1).lowercased(with: GFmt.locale) + s.dropFirst() }

/// Progresso de um objetivo ou de uma medida (RF-SAU-OBJETIVO-003, RF-SAU-PROGRESSO-001 a -006): andamento, gráfico ou
/// tabela, registros, folhas de registrar e corrigir, exclusão.
public struct ProgressDetailView: View {
    @MfpLargeTextOnPhone private var largeText
    @Bindable var model: ProgressModel
    let sectionNav: AnyView
    let onBack: () -> Void
    let onMore: (Goal) -> Void
    let onCreateGoal: (MeasureKey) -> Void
    let onGoalAction: (GoalAction, Goal) -> Void
    @State private var snackbar = MfpSnackbarCenter()
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(model: ProgressModel, sectionNav: AnyView, onBack: @escaping () -> Void = {}, onMore: @escaping (Goal) -> Void = { _ in },
                onCreateGoal: @escaping (MeasureKey) -> Void = { _ in }) {
        self.init(model: model, sectionNav: sectionNav, onBack: onBack, onMore: onMore, onCreateGoal: onCreateGoal, onGoalAction: { _, _ in })
    }

    init(model: ProgressModel, sectionNav: AnyView, onBack: @escaping () -> Void, onMore: @escaping (Goal) -> Void,
         onCreateGoal: @escaping (MeasureKey) -> Void, onGoalAction: @escaping (GoalAction, Goal) -> Void) {
        _snackbar = State(initialValue: goalsArrivalNotice(model.session))
        self.model = model; self.sectionNav = sectionNav; self.onBack = onBack; self.onMore = onMore; self.onCreateGoal = onCreateGoal
        self.onGoalAction = onGoalAction
    }

    private var data: MemberHealth? { model.data }
    private var measure: MeasureKey { model.measure ?? .bodyWeight }
    private var measureName: String { GFmt.measureName(measure) }

    private var title: String { model.goal?.title ?? measureName }
    private var overline: String {
        guard let d = data else { return T.navHealth }
        if d.member.kind == .dependent { return T.healthOverlineMember(d.member.displayName) }
        if let g = model.goal { return T.progressGoalOverline(GFmt.typeLabel(g).lowercased(with: GFmt.locale)) }
        return T.navHealth
    }

    private var recordTitle: String {
        measure.measureId == nil ? T.progressRecord : T.progressRecordMeasure(measureName.lowercased(with: GFmt.locale))
    }

    public var body: some View {
        GeometryReader { geo in
            HealthPage(title: title, overline: overline, onBack: onBack,
                       onMore: model.goal.flatMap { g in
                           guard data?.canManage == true else { return nil }
                           // A folha de ações abre sobre o próprio detalhe, para adulto e dependente (DIV-212).
                           return { model.actionsFor = g }
                       },
                       sectionNav: sectionNav, data: data, select: { id in Task { await model.select(member: id) } },
                       largeTitle: data?.member.kind != .dependent, snackbar: snackbar) {
                if let d = data { content(d, wide: geo.size.width >= 840 && !largeText) } else { GoalsNotRead(model: model) }
            } dock: {
                // Com uma folha ou diálogo aberto a tela não mostra o dock (como no protótipo).
                if data?.canManage ?? false, model.deleting == nil, model.form == nil, model.actionsFor == nil, model.reachedPrompt == nil {
                    GoalsDock(recordTitle) { model.openNew() }
                }
            }
        }
        .mfpSheet(isPresented: model.form != nil) { formSheet }
        .task { if model.state == .loading { await model.refresh() } }
        .goalsNotice(model.session, on: snackbar)
        // With the entry open, the question goes over its sheet (see `formSheet`).
        .mfpDialog(item: Binding(get: { model.form == nil ? model.deleting : nil }, set: { model.deleting = $0 })) { e in deleteDialog(e) }
        .mfpSheet(item: model.actionsFor) { g in
            GoalActionsSheet(goal: g, onClose: { model.actionsFor = nil }) { action in model.actionsFor = nil; onGoalAction(action, g) }
        }
        .mfpDialog(item: $model.reachedPrompt) { g in
            // O mesmo aviso da lista (RF-SAU-OBJETIVO-005 C01), logo depois de salvar o valor que atingiu o alvo.
            MfpDialog(T.goalsReachedTitle(GFmt.plain(g.targetValue, g.unit, g.measure)), actions: [
                MfpDialogAction(T.commonNotNow) { model.skipReachedPrompt() },
                MfpDialogAction(T.goalsCompleteGoal, variant: .primary) { model.skipReachedPrompt(); onGoalAction(.complete, g) },
            ], onDismiss: { model.skipReachedPrompt() }) {
                MfpDialogBody(T.goalsReachedBody(g.title))
            }
        }
    }

    // MARK: Conteúdo

    @ViewBuilder private func content(_ d: MemberHealth, wide: Bool) -> some View {
        if d.isGuardian && d.member.kind == .dependent {
            MfpBanner(T.progressGuardianBanner(d.member.displayName), tone: .info, glyph: MfpGlyph.info)
        } else if d.isOwnDependent {
            MfpBanner(T.progressOwnDependentBanner, tone: .info, glyph: MfpGlyph.info)
        }
        if model.suggestsGoal && d.canManage {
            MfpBanner(T.progressSuggestGoal, tone: .info, glyph: "M4 20V10M10 20V4M16 20v-7M22 20H2", onDismiss: nil) {
                // Itens flex do banner: cada botão ocupa a largura que a linha lhe dá (encolhida na proporção, como no CSS).
                MfpButton(T.progressCreateMeasureGoal(measureName.lowercased(with: GFmt.locale)), variant: .outline, size: .small) {
                    onCreateGoal(measure)
                }
                MfpButton(T.commonNotNow, variant: .text, size: .small) { model.suggestionDismissed = true }
            }
        }
        if model.emptyMeasure {
            Text(T.goalsMeasurementsEmpty).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
        } else {
            series(d, wide: wide)
        }
    }

    private func series(_ d: MemberHealth, wide: Bool) -> some View {
        SplitColumns(wide: wide) {
            stats(d)
            if let g = model.goal, model.history.count > 1 || model.showTable {
                if !model.showTable { goalProgress(g) }
            } else if model.goal == nil, let id = measure.measureId, let howTo = model.useCases.catalog.measure(id)?.howTo(portuguese: T.portuguese) {
                Text(T.progressHowToMeasure(lowerFirst(howTo))).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            if model.goal != nil && model.history.count > 1 { periodPicker }
            if model.showTable {
                MfpButton(T.progressViewChart, variant: .text, size: .small, fullWidth: false) { model.showTable = false }
                table
            } else {
                chart(d)
                if model.chartPoints.count > 1 {
                    MfpButton(T.progressViewTable, variant: .text, size: .small, fullWidth: false) { model.showTable = true }
                } else {
                    Text(T.progressMoreValuesHint).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                }
            }
        } right: {
            if !model.showTable { entries(d) }
        }
    }

    @ViewBuilder private func stats(_ d: MemberHealth) -> some View {
        let unit = model.unit
        if let g = model.goal {
            MfpStatGroup([
                .init(T.progressCurrent, value: GFmt.entry(g.currentValue, g.measure, unit)),
                .init(T.goalsTarget, value: GFmt.plain(g.targetValue, unit, g.measure)),
                .init(T.progressRemaining, value: GFmt.plain(g.remaining, unit, g.measure)),
                .init(T.goalsDeadline, value: g.deadline.map(GFmt.day) ?? T.goalsNoDeadline,
                      meta: g.deadline.flatMap { Self.daysLeft(GoalRules.daysLeft($0, today: d.today)) }),
            ])
        } else if let cur = model.current {
            let first = model.history.last
            MfpStatGroup([
                .init(T.progressCurrent, value: GFmt.entry(cur.value, measure, unit)),
                .init(T.progressSince(first.map { GFmt.day($0.date) } ?? ""),
                      value: signed(cur.value - (first?.value ?? cur.value), unit)),
            ])
        }
    }

    /// "faltam 113 dias" under the deadline (RF-SAU-OBJETIVO-003 C03); nothing once it has come, as on Android.
    static func daysLeft(_ days: Int) -> String? { days < 1 ? nil : days == 1 ? T.goalsDaysLeftOne : T.goalsDaysLeft(days) }

    private func signed(_ v: Double, _ unit: String) -> String {
        let n = GFmt.number(GoalsFormat.shown(abs(v), unit, measure), min: measure.measureId == nil ? 0 : 1)
        return GFmt.withUnit((v < 0 ? "\u{2212}" : v > 0 ? "+" : "") + n, GFmt.unit(unit, measure))
    }

    private func goalProgress(_ g: Goal) -> some View {
        let start = model.initialEntry
        return GoalProgress(label: T.goalsProgressLabel(g.title, "\(g.percentComplete)%"), percent: g.percentComplete,
                            left: T.goalsPercentDone("\(g.percentComplete)%"),
                            right: T.progressStartedAt(GFmt.entry(g.initialValue, g.measure, g.unit), start.map { GFmt.day($0.date) } ?? ""),
                            large: true)
    }

    private var periodPicker: some View {
        let periods = ChartPeriod.allCases
        let labels = [T.progressPeriod2m, T.progressPeriod6m, T.progressPeriod1y, T.progressPeriodAll]
        return MfpSectionNav(label: T.progressPeriod, sections: periods.enumerated().map { (labels[$0.offset], $0.element == model.period) }) { i in
            model.period = periods[i]
        }
    }

    private func periodLabel(_ points: [ProgressEntry]) -> String {
        if points.count <= 1 || model.goal == nil { return T.progressSince(points.first.map { GFmt.day($0.date) } ?? "") }
        switch model.period {
        case .twoMonths: return T.progressLastMonths(2)
        case .sixMonths: return T.progressLastMonths(6)
        case .oneYear: return T.progressLastMonths(12)
        case .all: return T.progressSince(points.first.map { GFmt.day($0.date) } ?? "")
        }
    }

    /// Faixa e rótulos do eixo y: inteiros em volta dos valores e do alvo; com mais de 10 de amplitude, dezenas.
    static func axis(_ values: [Double], target: Double?) -> (ClosedRange<Double>, [Double]) {
        let all = values + (target.map { [$0] } ?? [])
        guard let lo0 = all.min(), let hi0 = all.max() else { return (0...1, []) }
        if values.count == 1 && target == nil {
            let v = values[0], step = max(0.6, (v * 0.007 * 10).rounded() / 10)
            return ((v - step)...(v + step), [v + step, v, v - step])
        }
        var lo = lo0.rounded(.down) - 1, hi = hi0.rounded(.up) + (target == nil ? 1 : 0)
        if hi - lo > 10 { lo = (lo0 / 10).rounded(.down) * 10; hi = (hi0 / 10).rounded(.up) * 10 }
        let step = (hi - lo) / 3
        return (lo...hi, (0...3).map { hi - Double($0) * step })
    }

    /// Eixo de tempo: x proporcional ao instante de cada registro (o dia mais a hora em que foi feito, para o registro
    /// do mesmo dia ficar logo depois do outro). Sem intervalo (um dia só), espaça por índice.
    static func timePositions(_ points: [ProgressEntry]) -> [Double]? {
        let times = points.map { e -> Double in
            let day = e.date.date.timeIntervalSince1970 - 12 * 3600  // meia-noite UTC do dia
            let ofDay = e.createdAt.timeIntervalSince1970.truncatingRemainder(dividingBy: 86_400)
            return day + (ofDay < 0 ? ofDay + 86_400 : ofDay)
        }
        guard let lo = times.min(), let hi = times.max(), hi - lo > 86_400 else { return nil }
        return times.map { ($0 - lo) / (hi - lo) }
    }

    private func xLabels(_ points: [ProgressEntry]) -> [String] {
        let n = points.count
        guard n > 1 else { return points.map { GFmt.day($0.date) } }
        let step = max(1, (n + 1) / 3)
        var idx = Array(stride(from: 0, to: n - 1, by: step))
        idx.append(n - 1)
        return idx.map { GFmt.day(points[$0].date) }
    }

    @ViewBuilder private func chart(_ d: MemberHealth) -> some View {
        let points = model.chartPoints
        let unit = model.unit
        // The chart draws the values in the unit of whoever uses the app (RN-SAU-PROGRESSO-012), so the ticks are round in it.
        let values = points.map { GoalsFormat.shown($0.value, unit, measure) }
        let target = points.count > 1 ? model.goal.map { GoalsFormat.shown($0.targetValue, unit, measure) } : nil
        let (range, ys) = Self.axis(values, target: target)
        let digits = measure.measureId == nil ? 0 : 1
        let label: String = {
            guard let f = points.first, let l = points.last else { return measureName }
            if points.count == 1 { return T.progressChartLabelSingle(measureName, GFmt.entry(f.value, measure, unit), GFmt.day(f.date)) }
            let a = GFmt.entry(f.value, measure, unit), b = GFmt.entry(l.value, measure, unit)
            return target.map { T.progressChartLabel(measureName, a, GFmt.day(f.date), b, GFmt.day(l.date), GFmt.withUnit(GFmt.number($0), GFmt.unit(unit, measure))) }
                ?? T.progressChartLabelNoTarget(measureName, a, GFmt.day(f.date), b, GFmt.day(l.date))
        }()
        MfpProgressChart(title: measureName, trailing: periodLabel(points), values: values, positions: Self.timePositions(points),
                         xLabels: xLabels(points),
                         yLabels: ys.map { GFmt.fixed($0, digits) }, yRange: range, target: target,
                         targetLabel: target.map { T.progressTargetLine(GFmt.withUnit(GFmt.entryNumber($0, measure), GFmt.unit(unit, measure))) }, label: label,
                         focus: model.focus, focusValue: model.focus.flatMap { points.indices.contains($0) ? GFmt.entry(points[$0].value, measure, unit) : nil },
                         focusCaption: model.focus.flatMap { points.indices.contains($0) ? GFmt.day(points[$0].date) : nil })
    }

    private var table: some View {
        let rows = model.chartPoints.reversed()
        return VStack(spacing: 0) {
            HStack {
                Text(T.progressDate)
                Spacer()
                Text(T.progressValue)
            }
            .font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
            .padding(.vertical, 6)  // th: 6 0
            ForEach(Array(rows), id: \.entryId) { e in
                MfpListDivider()
                HStack {
                    Text(GFmt.day(e.date))
                    Spacer()
                    Text(GFmt.entry(e.value, measure, e.unit)).monospacedDigit()
                }
                .font(MfpFont.bodySm).foregroundStyle(MfpColor.textPrimary)
                .padding(.vertical, 8)  // td: 8 0, 14/1.3
            }
        }
    }

    func entryMeta(_ e: ProgressEntry, _ d: MemberHealth) -> String {
        var parts = [e.date == d.today ? T.progressToday(GFmt.day(e.date)) : GFmt.day(e.date)]
        if model.isStart(e) {
            parts.append(model.history.count > 1 ? T.progressGoalStart : T.progressStartValueLower)
        } else if e.createdBy != d.member.memberId, let author = d.authorName(e.createdBy) {
            parts.append(e.createdBy == d.viewer.memberId ? T.progressRecordedByYou : T.progressRecordedBy(author))
        }
        if let n = e.note, !n.isEmpty { parts.append(T.healthNoteRef(n)) }
        return parts.joined(separator: " · ")
    }

    @ViewBuilder private func entries(_ d: MemberHealth) -> some View {
        let listed = model.showAllEntries ? model.history : model.listed
        Text(T.progressEntries).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
        DividedList(items: listed) { e in
            ValueRow(title: GFmt.entry(e.value, measure, e.unit), meta: entryMeta(e, d), action: d.canEditEntries ? { model.openEdit(e) } : nil)
        }
        if !model.showAllEntries && model.history.count > listed.count {
            MfpButton(T.progressViewAllEntries(model.history.count), variant: .text) { model.showAllEntries = true }
        }
    }

    // MARK: Folha de registro

    @ViewBuilder var formSheet: some View {
        if let f = model.form {
            let entry = f.entry
            let initial = entry.map(model.isStart) == true
            let title = entry.map { initial ? T.progressStartEntryTitle(GFmt.day($0.date)) : T.progressEntryTitle(GFmt.day($0.date)) } ?? recordTitle
            MfpContainedSheet(title, closeLabel: T.commonClose, busy: model.busy, onDismiss: { model.form = nil }) {
                VStack(alignment: .leading, spacing: 10) {  // sx-opt: 10 entre os campos
                    if let e = entry {
                        if initial {
                            Text(T.progressStartEntryBody(model.goal?.title ?? "")).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                                .mfpLineHeight(1.5, size: 14)  // mfp-text-body-sm: 14/1.5
                                .fixedSize(horizontal: false, vertical: true)
                        } else if let data, let author = data.authorName(e.createdBy) {
                            Text(T.progressEntryMeta(e.createdBy == data.viewer.memberId ? T.healthYouLower : author,
                                                     GFmt.day(e.date), GFmt.time(e.createdAt)))
                                .font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                        }
                    }
                    MfpField(measureName, text: Binding(get: { model.form?.valueText ?? "" }, set: { model.form?.valueText = $0 }),
                             help: entry == nil ? model.goal.map { T.progressCountsFor($0.title) } : nil,
                             error: model.valueInvalid ? T.progressErrorPositive : nil, kind: .decimal, unit: GFmt.unit(model.form?.entry?.unit ?? model.unit, model.form?.entry?.measure ?? model.measure))
                    DateFieldRow(label: T.progressDate, day: Binding(get: { model.form?.date }, set: { if let d = $0 { model.form?.date = d } }),
                                 today: model.data?.today,
                                 error: model.dateInFuture ? T.progressErrorFutureDate : nil)
                        .mfpSheetChoice("date", model.form?.date)
                    if !initial {
                        MfpField(T.healthNote, text: Binding(get: { model.form?.note ?? "" }, set: { model.form?.note = $0 }),
                                 placeholder: entry == nil ? T.progressNotePlaceholder : nil, optionalLabel: T.commonOptional,
                                 maxLength: ProgressRules.noteMaxLength)
                    }
                    if model.actionError != nil { MfpFieldMessage(T.commonNetwork, error: true) }
                }
                .padding(.horizontal, MfpSpace.s5)
                // gap 16 do mfp-sheet (8 já vêm do cabeçalho) + `sx-opt` com padding-top: 4.
                .padding(.top, MfpSpace.s2 + 4)
            } actions: {
                HStack(spacing: MfpSpace.s3) {
                    if let e = entry, ProgressRules.canDelete(e) {
                        Button { model.deleting = e } label: { MfpStrokeIcon("M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", size: 20) }
                            .buttonStyle(.mfpIconOutline)
                            .accessibilityLabel(T.progressDeleteEntry)
                            .disabled(model.busy)  // not in the middle of saving it (RN-APP-TELA-006)
                    }
                    // `sx-dock` na folha: largura toda no celular; a partir de 600 pt, no fim com no mínimo 280 pt.
                    if sizeClass == .regular { Spacer(minLength: 0) }
                    MfpButton(entry == nil ? T.progressSaveEntry : T.commonSave, busy: model.busy, large: true) { Task { _ = await model.saveForm() } }
                        .frame(width: sizeClass == .regular ? 280 : nil)
                        .disabled(!model.canSave)
                }
                .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s8)  // a ação fica 32 abaixo do último campo
            }
            .mfpDialog(item: $model.deleting) { e in deleteDialog(e) }
        }
    }

    func deleteDialog(_ e: ProgressEntry) -> some View {
        MfpDialog(T.progressDeleteTitle(GFmt.day(e.date)), actions: [
            MfpDialogAction(T.commonCancel) { model.deleting = nil },
            MfpDialogAction(T.commonDelete, variant: .danger) { model.deleting = nil; Task { _ = await model.delete(e) } },
        ], onDismiss: { model.deleting = nil }) {
            MfpDialogBody(T.progressDeleteBody(GFmt.entry(e.value, measure, e.unit)))
        }
    }
}
