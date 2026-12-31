import MFPDesignSystem
import SwiftUI

/// Detalhe do exercício (RF-SAU-EXERCICIO-002, -004) e histórico com 1RM estimado e recordes (RF-SAU-EXERCICIO-005, -006).
public struct ExerciseView: View {
    @MfpLargeTextOnPhone private var largeText
    @Bindable var model: ExerciseModel
    let history: Bool
    let addLabel: String?
    let onBack: () -> Void
    let onHistory: () -> Void
    let onAdd: () -> Void
    let onChanged: (Exercise) -> Void
    let onCreated: (Exercise) -> Void
    let onDeleted: () -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass
    @Environment(\.openURL) private var openURL
    @State private var snackbar = MfpSnackbarCenter()

    public init(model: ExerciseModel, history: Bool, addLabel: String? = nil, onBack: @escaping () -> Void,
                onHistory: @escaping () -> Void = {}, onAdd: @escaping () -> Void = {}, onChanged: @escaping (Exercise) -> Void = { _ in },
                onCreated: @escaping (Exercise) -> Void = { _ in }, onDeleted: @escaping () -> Void = {}) {
        self.model = model; self.history = history; self.addLabel = addLabel; self.onBack = onBack
        self.onHistory = onHistory; self.onAdd = onAdd
        self.onChanged = onChanged; self.onCreated = onCreated; self.onDeleted = onDeleted
    }

    public var body: some View {
        GeometryReader { geo in
            VStack(spacing: 0) {
                if !history, let kind = model.form {
                    form(kind)
                } else if let c = model.state.value {
                    MfpTopBar(c.exercise.name(Fmt.language), overline: history ? T.exercisesHistoryOverline(owner(c)) : T.healthOverlineWorkouts,
                              large: true, backLabel: T.commonBack, onBack: onBack) {
                        if !history { actions }
                    }
                    .healthPageTop(sizeClass)
                    ScrollView {
                        VStack(alignment: .leading, spacing: MfpSpace.s4) {
                            if history { historyBody(c) } else { detail(c, wide: geo.size.width >= 840 && !largeText) }
                        }
                        .frame(maxWidth: HealthPage.content, alignment: .leading)
                        .padding(.horizontal, HealthPage.margin(sizeClass))
                        .padding(.top, MfpSpace.s2)
                        .padding(.bottom, 96)
                        .frame(maxWidth: .infinity)
                    }
                    .safeAreaInset(edge: .bottom, spacing: 0) {
                        if !history, let addLabel { MfpActionDock { MfpButton(addLabel, large: true, action: onAdd) } }
                    }
                } else {
                    notRead
                }
            }
            .background(MfpColor.bgApp)
            .overlay(alignment: .bottom) { Color.clear.mfpSnackbar(snackbar).padding(.bottom, addLabel == nil && model.form == nil ? 0 : 88).allowsHitTesting(snackbar.current != nil) }
            .mfpSheet(isPresented: model.editingVideo) { ExerciseVideoSheet(model: model) }
        }
        .mfpDialog(isPresented: Binding(get: { model.deleting != nil }, set: { if !$0 { model.deleting = nil } })) { deleteDialog }
        .task { await model.refresh() }
    }

    private func fail(_ text: String) { snackbar.show(MfpSnackbarMessage(text, error: true)) }

    // MARK: Editar, duplicar e excluir (RF-SAU-EXERCICIO-004)

    /// Only in the family's own exercises, for who may change them (C03).
    @ViewBuilder private var actions: some View {
        if model.canEdit {
            Button { model.open(.edit) } label: { MfpStrokeIcon(HealthGlyph.edit) }
                .buttonStyle(.mfpIcon())
                .accessibilityLabel(T.commonEdit)
        }
        if model.canDelete {
            Button { Task { if !(await model.askDelete()) { fail(T.workoutsError) } } } label: { MfpStrokeIcon(HealthGlyph.trash) }
                .buttonStyle(.mfpIcon())
                .accessibilityLabel(T.commonDelete)
        }
    }

    @ViewBuilder private func form(_ kind: ExerciseModel.FormKind) -> some View {
        MfpTopBar(kind == .edit ? T.exercisesEditTitle : T.exercisesCreateTitle, overline: T.healthOverlineWorkouts, large: true,
                  backLabel: T.commonBack, onBack: { model.closeForm() })
            .healthPageTop(sizeClass)
        ScrollView {
            VStack(spacing: 0) {
                ExerciseForm(draft: $model.draft)
                    .padding(.horizontal, HealthPage.margin(sizeClass))
                    .padding(.top, MfpSpace.s2)
                    .padding(.bottom, 96)
                MfpAction(.scrolls) { saveForm(kind) }
            }
        }
        .mfpScrollsWithKeyboard()
        .safeAreaInset(edge: .bottom, spacing: 0) { MfpAction(.fixed) { saveForm(kind) } }
    }

    private func saveForm(_ kind: ExerciseModel.FormKind) -> some View {
        MfpActionDock {
            MfpButton(kind == .duplicate && addLabel != nil ? T.exercisesSaveAndAdd : T.commonSave, busy: model.busy, large: true) { save() }
        }
    }

    private func save() {
        Task {
            switch await model.save() {
            case .edited(let e): onChanged(e)
            case .copied(let e): onCreated(e)
            case .failed: fail(T.commonNetwork)
            case .incomplete, .ignored: break
            }
        }
    }

    @ViewBuilder var deleteDialog: some View {
        if let count = model.deleting, let e = model.state.value?.exercise {
            MfpDialog(T.exercisesDeleteTitle(e.name(Fmt.language)), danger: true, actions: [
                MfpDialogAction(T.commonCancel) { model.deleting = nil },
                MfpDialogAction(T.commonDelete, variant: .danger) {
                    Task {
                        let result = await model.delete()
                        if result == .deleted { onDeleted() } else if let notice = model.notice(result) { fail(notice) }
                    }
                },
            ], onDismiss: { model.deleting = nil }) {
                MfpDialogBody(count == 0 ? T.exercisesDeleteBodyUnused : count == 1 ? T.exercisesDeleteBodyOne(count) : T.exercisesDeleteBody(count))
            }
        }
    }

    private func owner(_ c: ExerciseModel.Content) -> String {
        c.member.map { $0.id == c.viewer.memberId ? T.healthYouLower : $0.name } ?? T.healthYouLower
    }

    /// Without the exercise yet: the way back stays, with the skeleton while it loads or the error and "Tentar de novo".
    @ViewBuilder private var notRead: some View {
        MfpTopBar(T.exercisesTitle, overline: T.healthOverlineWorkouts, large: true, backLabel: T.commonBack, onBack: onBack)
            .healthPageTop(sizeClass)
        Group {
            if case .failed(let error) = model.state {
                HealthEmptyState(T.workoutsError, glyph: HealthGlyph.wifiOff) {
                    // Who may not see this history would get the same answer again.
                    if error.kind != .forbidden {
                        MfpButton(T.commonRetry, fullWidth: false) { Task { await model.retry() } }
                    }
                }
            } else {
                MfpFirstLoad { MfpSkeletonList(label: T.commonLoading) }
            }
        }
        .padding(.horizontal, HealthPage.margin(sizeClass))
        Spacer()
    }

    // MARK: Detalhe

    @ViewBuilder private func detail(_ c: ExerciseModel.Content, wide: Bool) -> some View {
        if wide {
            HStack(alignment: .top, spacing: MfpSpace.s4) {
                VStack(alignment: .leading, spacing: MfpSpace.s4) { left(c) }.frame(maxWidth: .infinity)
                VStack(alignment: .leading, spacing: MfpSpace.s4) { right(c) }.frame(maxWidth: .infinity)
            }
        } else {
            left(c)
            right(c)
        }
    }

    @ViewBuilder private func left(_ c: ExerciseModel.Content) -> some View {
        let e = c.exercise
        LibraryView.art(e, size: 96, icon: 96, fg: MfpColor.moduleSaudeFg, bg: .clear, lineWidth: 6)  // traço 1,5 no viewBox de 24, como o <svg> de 96 do protótipo
            .frame(maxWidth: .infinity, minHeight: 180)
            .background(MfpColor.moduleSaudeBg, in: .rect(cornerRadius: 28))
            .accessibilityElement()
            .accessibilityLabel(T.exercisesIllustrationLabel)
        if let video = c.video {
            ExerciseVideoCard(family: video, busy: model.videoBusy, onWatch: { openURL($0) }, onEdit: { model.editVideo() }, onRemove: {
                Task { if !(await model.removeVideo()) { snackbar.show(MfpSnackbarMessage(T.exercisesVideoFailed, error: true)) } }
            })
        }
        Grid(alignment: .leading, horizontalSpacing: MfpSpace.s4, verticalSpacing: 6) {
            fact(T.exercisesEquipment, e.equipment == .dumbbellPair ? T.exercisesEquipmentPerDumbbell(MuscleNames.name(e.equipment)) : MuscleNames.name(e.equipment))
            fact(T.exercisesLogType, LogChoice(e).name)
            fact(T.exercisesOrigin, e.isFamily ? T.exercisesOriginFamily : T.exercisesOriginLibrary)
        }
        .font(MfpFont.sans(14, .subheadline))
        if !e.isFamily {
            VStack(alignment: .leading, spacing: 6) {
                MfpButton(T.exercisesDuplicate, variant: .outline) { model.open(.duplicate) }
                Text(T.exercisesDuplicateHelp).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.45, size: 14)
            }
        }
        if let last = c.history.max(by: { $0.date < $1.date }) {
            MfpCard {
                // Como o protótipo: título, 6 pt, linha, 2 pt, 1RM, 10 pt, botão (corpo pequeno em 1.45).
                VStack(alignment: .leading, spacing: 0) {
                    Text(T.exercisesLastTime).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                    Text(T.healthJoinDot(Fmt.dayMonth(last.date), lastSets(last, e))).font(MfpFont.sans(14, .subheadline))
                        .foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.45, size: 14)
                        .padding(.top, 6)
                    if let orm = last.bestOneRepMax {
                        Text(T.exercisesEstimated1rm(Fmt.kg(orm))).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                            .mfpLineHeight(1.45, size: 14)
                            .padding(.top, 2)
                    }
                    MfpButton(T.exercisesViewHistoryRecords, variant: .outline, size: .small, fullWidth: false, action: onHistory)
                        .padding(.top, 10)
                }
            }
        }
    }

    private func lastSets(_ h: ExerciseHistoryEntry, _ e: Exercise) -> String {
        let loads = Set(h.sets.compactMap(\.loadKg))
        guard loads.count == 1, let load = loads.first else { return Fmt.setsInline(h.sets) }
        let reps = Fmt.list(h.sets.map { $0.reps.map(String.init) ?? "–" })
        let text = T.healthSetWeightReps(Fmt.kg(load), reps)
        return e.equipment == .dumbbellPair ? T.healthPerDumbbellValue(text) : text
    }

    @ViewBuilder private func fact(_ term: String, _ value: String) -> some View {
        // .bl-facts: 14/1.45, vão de 6 entre as linhas.
        let name = Text(term).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
        let text = Text(value).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.45, size: 14)
        // Out of a row it takes the whole width: the value goes under its term.
        if largeText { VStack(alignment: .leading, spacing: 0) { name; text } } else { GridRow { name; text } }
    }

    @ViewBuilder private func right(_ c: ExerciseModel.Content) -> some View {
        let e = c.exercise
        if e.hasMuscles {
            MfpCard {
                Text(T.exercisesMuscles).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                WorkoutMuscles.map(primary: e.primary, secondary: e.secondary).padding(.top, 4)
                MfpMuscleLegend(primary: e.primary.isEmpty ? nil : T.exercisesPrimaryList(WorkoutMuscles.names(e.primary)),
                                secondary: e.secondary.isEmpty ? nil : T.exercisesSecondaryList(WorkoutMuscles.names(e.secondary)))
            }
        }
        let steps = e.steps(Fmt.language)
        if !steps.isEmpty {
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                Text(T.exercisesHowTo).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                VStack(alignment: .leading, spacing: 6) {
                    ForEach(Array(steps.enumerated()), id: \.offset) { i, step in
                        HStack(alignment: .firstTextBaseline, spacing: 6) {
                            Text("\(i + 1).").frame(width: largeText ? nil : 14, alignment: .trailing)
                            Text(step).fixedSize(horizontal: false, vertical: true)
                        }
                        .font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.5, size: 15)
                    }
                }
            }
        }
        MfpBanner(T.exercisesDisclaimer, tone: .info, glyph: HealthGlyph.info)
    }

    // MARK: Histórico

    @ViewBuilder private func historyBody(_ c: ExerciseModel.Content) -> some View {
        let metrics: [(ExerciseModel.Metric, String)] = [(.oneRepMax, T.exercisesMetric1rm), (.heaviest, T.exercisesMetricHeaviest), (.volume, T.exercisesMetricVolume)]
        MfpSectionNav(label: T.exercisesChartMetricLabel, sections: metrics.map { ($0.1, model.metric == $0.0) }) { model.metric = metrics[$0].0 }
        chart(c, metricName: metrics.first { $0.0 == model.metric }?.1 ?? "")
        if !c.records.isEmpty {
            Text(T.exercisesRecords).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: MfpSpace.s2), count: largeText ? 1 : 2), spacing: MfpSpace.s2) {
                ForEach(RecordKind.allCases, id: \.self) { kind in
                    if let r = c.records.first(where: { $0.kind == kind }) { record(r, c.exercise) }
                }
            }
        }
        Text(T.exercisesSessions).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
        VStack(spacing: 0) {
            // Todas as sessões do exercício, da mais recente para a mais antiga (o protótipo r11 lista as seis).
            ForEach(Array(c.history.enumerated()), id: \.element.id) { i, h in
                VStack(alignment: .leading, spacing: 2) {
                    Text(T.healthJoinDot(Fmt.dayMonth(h.date), h.workoutName)).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(MfpColor.textPrimary)
                        .lineLimit(largeText ? nil : 1).mfpLineHeight(1.3, size: 16)
                    Text(sessionMeta(h, c.exercise)).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary)
                        .mfpLineHeight(1.4, size: 13)
                        .fixedSize(horizontal: false, vertical: true)
                }
                // `mfp-list--divided`: itens de 64 pt com 10/14 de respiro.
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.vertical, 10).padding(.horizontal, 14)
                .frame(minHeight: 64)
                .overlay(alignment: .bottom) { if i < c.history.count - 1 { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) } }
            }
        }
        .mfpDividedList()
    }

    private func sessionMeta(_ h: ExerciseHistoryEntry, _ e: Exercise) -> String {
        // A unidade por halter vai na sessão mais recente, antes da nota (r09).
        var text = Fmt.setsInline(h.sets)
        if i(h) == 0, e.equipment == .dumbbellPair { text += " " + T.exercisesUnitPerDumbbell(Fmt.loadUnit) }
        // Na linha separada por pontos, a nota entra sem o ponto final (protótipo r11).
        if let note = h.note?.trimmingCharacters(in: CharacterSet(charactersIn: ". ")), !note.isEmpty {
            text = T.healthJoinDot(text, T.healthNoteRef(note))
        }
        return text
    }

    private func i(_ h: ExerciseHistoryEntry) -> Int { model.state.value?.history.firstIndex { $0.id == h.id } ?? 0 }

    private func record(_ r: PersonalRecord, _ e: Exercise) -> some View {
        let (title, value, detail): (String, String, String) = switch r.kind {
        case .heaviest: (T.exercisesMetricHeaviest, Fmt.kg(r.value), e.equipment == .dumbbellPair ? T.healthPerDumbbell : "")
        case .oneRepMax: (T.exercisesMetric1rm, Fmt.kg(r.value),
                          r.set.map { T.healthSetWeightReps(Fmt.kg($0.loadKg ?? 0), "\($0.reps ?? 0)") } ?? "")
        case .mostReps: (T.exercisesRecordMostReps, Fmt.number(r.value), r.set?.loadKg.map { T.exercisesRecordWithWeight(Fmt.kg($0)) } ?? "")
        case .bestVolume: (T.exercisesRecordVolume, "\(Fmt.integer(Fmt.shownLoad(r.value))) \(Fmt.loadUnit)", T.exercisesRecordInSession)
        }
        // .bl-rec: dt 500 12/1.3; dd 600 18/1.2 com 2 em cima; small 12/1.3 logo abaixo.
        return VStack(alignment: .leading, spacing: 0) {
            Text(title).font(MfpFont.sans(12, .caption, .medium)).frame(height: largeText ? nil : 12 * 1.3)
            // A altura natural da serifa passa de 1,2; a linha fica presa em 18 × 1,2 = 21,6, como o dd do protótipo.
            Text(value).font(MfpFont.serif(18, .headline)).frame(height: largeText ? nil : 18 * 1.2).padding(.top, 2)
            Text(detail.isEmpty ? Fmt.shortDate(r.date) : T.healthJoinDot(detail, Fmt.shortDate(r.date))).font(MfpFont.sans(12, .caption))
                .frame(height: largeText ? nil : 12 * 1.3)
        }
        .foregroundStyle(MfpColor.accentFg)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 10).padding(.horizontal, 12)
        .background(MfpColor.accentBg, in: .rect(cornerRadius: MfpRadius.md))
    }

    private func chart(_ c: ExerciseModel.Content, metricName: String) -> some View {
        let values = model.points(c)
        let dates = c.history.reversed().map(\.date)
        let recordIndex = values.indices.max { values[$0] < values[$1] }
        // Faixa do eixo como no protótipo: a linha ocupa de 52 a 130 dos 160 pt da área.
        let lo = values.min() ?? 0, hi = values.max() ?? 1, span = max(hi - lo, 1)
        let label = values.isEmpty ? metricName : T.exercisesChartLabel(metricName, Fmt.kg(values.first ?? 0), Fmt.shortDate(dates.first ?? .now),
                                                                       Fmt.kg(values.last ?? 0), Fmt.shortDate(dates.last ?? .now))
        return MfpProgressChart(values: values, xLabels: axisDates(dates).map(Fmt.shortDate), yLabels: [],
                                yRange: (lo - span * 30 / 78)...(hi + span * 52 / 78), highlight: recordIndex, height: 160, label: label,
                                // Grade tracejada nas alturas do protótipo (40 e 90 de 160).
                                style: .history, grid: [hi + span * 12 / 78, lo + span * 40 / 78])
    }

    private func axisDates(_ dates: [Date]) -> [Date] {
        // Até 6 sessões, uma data por ponto (r09); mais que isso, 6 datas espalhadas.
        guard dates.count > 6 else { return dates }
        let step = Double(dates.count - 1) / 5
        return (0...5).map { dates[Int((Double($0) * step).rounded())] }
    }
}
