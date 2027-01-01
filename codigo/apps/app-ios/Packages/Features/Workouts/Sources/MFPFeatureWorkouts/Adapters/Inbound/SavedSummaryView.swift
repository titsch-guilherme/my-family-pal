import MFPDesignSystem
import SwiftUI

/// ResumoTreino de um treino já salvo (`jaSalvo`, `jaSalvoMarcado`, `jaSalvoAtualizado`, `jaSalvoLivre`), como o assistente
/// o abre (RF-SAU-EXECUCAO-017): os mesmos números, só para ler, e o cartão "Levar para o treino".
public struct SavedSummaryView: View {
    @MfpLargeTextOnPhone private var largeText
    @Bindable var model: SavedSummaryModel
    let onBack: () -> Void
    @State private var snackbar: MfpSnackbarCenter
    @Environment(\.mfpLeadingNavigationWidth) private var leadingInset
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(model: SavedSummaryModel, onBack: @escaping () -> Void) {
        self.model = model; self.onBack = onBack
        // Como no SummaryView, o aviso que já existe nasce na tela.
        let center = MfpSnackbarCenter()
        if let n = model.notice { center.show(Self.message(n)) }
        _snackbar = State(initialValue: center)
    }

    public var body: some View {
        GeometryReader { geo in
            VStack(spacing: 0) {
                MfpTopBar("", overline: overline, backLabel: T.commonBack, onBack: onBack).healthPageTop(sizeClass)
                switch model.state {
                case .loading:
                    MfpFirstLoad { MfpSkeletonList(label: T.commonLoading) }
                        .padding(.horizontal, HealthPage.margin(sizeClass)).frame(maxHeight: .infinity, alignment: .top)
                case .failed:
                    HealthEmptyState(T.workoutsError, glyph: HealthGlyph.wifiOff) {
                        MfpButton(T.commonRetry, fullWidth: false) { Task { await model.load() } }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                case .ready(let c):
                    ScrollView {
                        VStack(spacing: 0) {
                            VStack(alignment: .leading, spacing: MfpSpace.s4) { content(c, wide: geo.size.width >= 840 && !largeText) }
                                .frame(maxWidth: HealthPage.content, alignment: .leading)
                                .padding(.horizontal, HealthPage.margin(sizeClass))
                                .padding(.top, MfpSpace.s2)
                                .padding(.bottom, model.offered ? 96 : MfpSpace.s6)
                                .frame(maxWidth: .infinity)
                            MfpAction(.scrolls) { if model.offered { dock } }
                        }
                    }
                    .mfpScrollsWithKeyboard()
                    .safeAreaInset(edge: .bottom, spacing: 0) {
                        // A real (zero-height) view even without the button, so the notice has a place at the bottom.
                        VStack(spacing: 0) { MfpAction(.fixed) { if model.offered { dock } } }
                            .frame(maxWidth: .infinity)
                            .overlay(alignment: .top) { notice }
                    }
                }
            }
            .background(MfpColor.bgApp)
        }
        .onChange(of: model.notice) { _, notice in if let notice { snackbar.show(Self.message(notice)) } }
        .task { if model.state.value == nil { await model.load() } }
    }

    /// 24 pt above the button, whatever its height, or above the bottom without it; centered in the whole window, as in SummaryView.
    private var notice: some View {
        Color.clear.frame(height: 0).frame(maxWidth: .infinity)
            .mfpSnackbar(snackbar, inset: 24 - MfpSpace.s3)
            .offset(x: sizeClass == .regular ? -leadingInset / 2 : 0)
            .allowsHitTesting(snackbar.current != nil)
    }

    private static func message(_ n: SavedSummaryModel.Notice) -> MfpSnackbarMessage {
        switch n {
        case .updated: MfpSnackbarMessage(T.summaryWorkoutUpdated)
        case .workoutChanged: MfpSnackbarMessage(T.summaryWorkoutChanged, error: true)
        case .failed: MfpSnackbarMessage(T.workoutsError, error: true)
        }
    }

    private var overline: String {
        guard let s = model.state.value?.saved else { return "" }
        return T.healthJoinDot(s.workoutName ?? T.workoutsFreeWorkout, Fmt.weekdayDayMonth(s.performedAt))
    }

    @ViewBuilder private func content(_ c: SavedSummaryModel.Content, wide: Bool) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            MfpParagraph(T.summaryTitle, .serif, size: 30, style: .largeTitle, lineHeight: 1.1).accessibilityAddTraits(.isHeader)
            if !c.viewerName.isEmpty {
                Text(SummaryNumbers.praise(c.viewerName, records: c.saved.summary.records))
                    .font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 14)
            }
        }
        SummaryNumbers(summary: c.saved.summary, wide: wide, regular: sizeClass == .regular)
        if let note = c.saved.note { noteCard(note) }
        if model.offered { options(c.saved) }
    }

    /// "Nota do treino", as it was written (RN-SAU-EXECUCAO-018).
    private func noteCard(_ note: String) -> some View {
        MfpCard {
            Text(T.summaryNoteLabel).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            Text(note).font(MfpFont.sans(16, .body)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.5, size: 16)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private func options(_ s: SavedSession) -> some View {
        MfpCard {
            Text(T.summaryBringToWorkout).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            VStack(alignment: .leading, spacing: 10) {
                if model.offersNewWorkout {
                    MfpCheckbox(T.summarySaveAsNew, isOn: $model.saveAsNew, description: T.summarySaveAsNewHelp)
                    if model.saveAsNew { MfpField(T.workoutsWorkoutName, text: $model.newWorkoutName, maxLength: 60) }
                } else {
                    if model.offersUpdate { MfpCheckbox(T.summaryUpdateWorkout, isOn: $model.updateWorkout, description: s.changes.flatMap { Self.lines($0, workoutName: s.workoutName) }) }
                    if model.offersLoads { MfpCheckbox(T.summaryUseTodayWeights, isOn: $model.useTodayLoads) }
                }
            }
            .padding(.top, 4)
        }
        .disabled(model.busy)
    }

    /// One line for each change (RN-SAU-EXECUCAO-006).
    static func lines(_ c: SavedChanges, workoutName: String?) -> String? {
        let all = c.swaps.map { T.summaryUpdateWorkoutHelp($0.from, $0.to, workoutName ?? "") }
            + c.added.map { T.summaryChangeAdded($0, workoutName ?? "") }
            + c.sets.map { T.healthJoinDot($0.exercise, Fmt.sets($0.count)) }
            + c.rests.map { T.healthJoinDot($0.exercise, T.sessionRestChip(Fmt.clock($0.seconds))) }
            + c.supersets.map { T.healthJoinDot(T.workoutsSuperset, Fmt.list($0)) }
            + c.undone.map { T.summaryChangeSupersetUndone(Fmt.list($0)) }
            + (c.reordered ? [T.summaryChangeOrder] : [])
        return all.isEmpty ? nil : all.joined(separator: "\n")
    }

    private var dock: some View {
        let regular = sizeClass == .regular
        return HStack(spacing: 10) {
            if regular { Spacer(minLength: 0) }
            MfpButton(model.offersNewWorkout ? T.summarySaveNewAction : T.summaryUpdateAction, busy: model.busy, large: true) { Task { await model.take() } }
                .disabled(!model.canTake && !model.busy)
                .frame(minWidth: regular ? 280 : nil, maxWidth: regular ? 280 : .infinity)
        }
        .padding(.horizontal, regular ? MfpSpace.s6 : MfpSpace.s4)
        .padding(.vertical, MfpSpace.s3)
        .background(LinearGradient(stops: [.init(color: MfpColor.bgApp.opacity(0), location: 0), .init(color: MfpColor.bgApp, location: 0.28)],
                                   startPoint: .top, endPoint: .bottom))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.summaryBringToWorkout)
    }
}
