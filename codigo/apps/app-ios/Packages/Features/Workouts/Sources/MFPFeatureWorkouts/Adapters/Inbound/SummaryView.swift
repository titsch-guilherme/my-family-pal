import MFPDesignSystem
import SwiftUI

/// ResumoTreino (RF-SAU-EXECUCAO-007, -008, -009): números do treino, recordes, mapa muscular, séries por exercício,
/// nota e as escolhas antes de salvar; concluir com séries faltando, descartar e salvar sem rede.
public struct SummaryView: View {
    @MfpLargeTextOnPhone private var largeText
    @Bindable var model: SummaryModel
    let onSaved: () -> Void
    let onDiscarded: () -> Void
    @State private var snackbar: MfpSnackbarCenter
    @Environment(\.mfpLeadingNavigationWidth) private var leadingInset
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(model: SummaryModel, onSaved: @escaping () -> Void, onDiscarded: @escaping () -> Void) {
        self.model = model; self.onSaved = onSaved; self.onDiscarded = onDiscarded
        // "Treino salvo" já nasce na tela (mudar estado no primeiro layout desmonta a medida da tela).
        let center = MfpSnackbarCenter()
        if case .saved(let n, let name)? = model.flow.flash, let n, let name {
            center.show(MfpSnackbarMessage(T.summarySaved(T.workoutsDayWithName(n, name))))
        }
        _snackbar = State(initialValue: center)
    }

    public var body: some View {
        GeometryReader { geo in
            if let s = model.flow.session, let sum = model.summary {
                VStack(spacing: 0) {
                    MfpTopBar("", overline: T.healthJoinDot(s.workoutName, Fmt.weekdayDayMonth(s.startedAt)), backLabel: T.summaryBackToWorkout,
                              onBack: { model.backToWorkout() })
                        .healthPageTop(sizeClass)
                    ScrollView {
                        VStack(spacing: 0) {
                            VStack(alignment: .leading, spacing: MfpSpace.s4) { content(s, sum, wide: geo.size.width >= 840 && !largeText, regular: sizeClass == .regular) }
                                .frame(maxWidth: HealthPage.content, alignment: .leading)
                                .padding(.horizontal, HealthPage.margin(sizeClass))
                                .padding(.top, MfpSpace.s2)
                                .padding(.bottom, 96)
                                .frame(maxWidth: .infinity)
                            MfpAction(.scrolls) { dock(s, regular: sizeClass == .regular) }
                        }
                    }
                    .mfpScrollsWithKeyboard()
                    .safeAreaInset(edge: .bottom, spacing: 0) {
                        // A real (zero-height) view even while the action scrolls, so the snackbar has a place at the bottom.
                        VStack(spacing: 0) { MfpAction(.fixed) { dock(s, regular: sizeClass == .regular) } }
                            .frame(maxWidth: .infinity)
                            .overlay(alignment: .top) { notice }
                    }
                    // Deslizar para a direita volta ao último exercício, sem perder nada (RF-SAU-EXECUCAO-007 C05).
                    .mfpSwipePages(.workout, onPrevious: { model.backToWorkout() }, onNext: nil)
                }
                .background(MfpColor.bgApp)
            }
        }
        .mfpDialog(isPresented: Binding(get: { model.dialog != nil }, set: { if !$0 { model.dialog = nil } })) { dialog }
        .task {
            await model.load()
        }
        // The countdown of a set may end with the summary open: the set enters the numbers here (RF-SAU-EXECUCAO-016).
        .task(id: model.clockRunning) {
            while model.clockRunning, !Task.isCancelled {
                model.followClock()
                try? await Task.sleep(for: .milliseconds(250))
            }
        }
    }

    /// 24 pt above the fixed buttons at every size (`rs-snack--dock`, DIV-2736), centered in the whole window, rail or
    /// drawer included: it moves by half of what the navigation takes on the left.
    private var notice: some View {
        Color.clear.frame(height: 0).frame(maxWidth: .infinity)
            .mfpSnackbar(snackbar, inset: 24 - MfpSpace.s3)
            .offset(x: sizeClass == .regular ? -leadingInset / 2 : 0)
            .allowsHitTesting(snackbar.current != nil)
    }

    @ViewBuilder private func content(_ s: WorkoutSession, _ sum: SessionSummary, wide: Bool, regular: Bool) -> some View {
        // O resumo é a última página da sessão: a mesma barra de passos leva de volta a um exercício (RF-SAU-EXECUCAO-007 C05).
        if !s.isFree {
            MfpStepProgress(steps: SessionView.steps(s, page: nil), label: T.summaryPageLabel,
                            summary: .init(label: T.sessionSummaryPage, current: true, enabled: true)) { i in
                if s.exercises.indices.contains(i) { model.backToExercise(i) }
            }
            .accessibilityElement(children: .contain).accessibilityLabel(T.sessionExercises)
        }
        if model.savedOffline || !s.synced && s.pendingOptions != nil {
            MfpBanner(T.summaryOffline(T.sessionNotSynced), tone: .warning, glyph: HealthGlyph.wifiOff)
        }
        if model.actionError != nil { MfpBanner(T.workoutsError, tone: .danger) }
        let canSave = s.canSave
        // Com séries faltando, a página é o "Resumo do treino" com o que falta, como no web e no Android (RF-SAU-EXECUCAO-007 C05).
        let pending = canSave && s.doneSets < s.totalSets
        VStack(alignment: .leading, spacing: 6) {
            // Quebra como o navegador ("Nenhuma série / registrada"); o Text evitaria a palavra sozinha na última linha.
            MfpParagraph(!canSave ? T.summaryEmptyTitle : pending ? T.summaryTitlePending : T.summaryTitle, .serif, size: 30, style: .largeTitle, lineHeight: 1.1)
                .accessibilityAddTraits(.isHeader)
            // Sem rede depois de reabrir o app, o nome não é conhecido: nada de saudação em branco.
            if !canSave || pending || !model.members.isEmpty { Text(subtitle(s, sum)).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 14) }
            if pending {
                Text(T.sessionStepPartial(s.doneSets, s.totalSets)).font(MfpFont.sans(14, .subheadline, .bold)).foregroundStyle(MfpColor.warningFg)
                    .mfpLineHeight(1.4, size: 14).padding(.top, -2)
            }
        }
        SummaryNumbers(summary: sum, wide: wide, regular: regular, editing: model)
        // "Antes de salvar" só quando dá para salvar e a sessão ainda não foi salva sem rede (protótipo r11).
        if canSave && !(model.savedOffline || !s.synced && s.pendingOptions != nil) {
            MfpCard {
                Text(T.summaryBeforeSave).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                MfpField(T.summaryNoteLabel, text: $model.note, placeholder: T.summaryNotePlaceholder, optionalLabel: T.commonOptional, maxLength: 500)
                    .padding(.top, 4)
                VStack(alignment: .leading, spacing: 10) {
                    if s.isFree {
                        // Treino livre: vira um treino novo na lista, com os exercícios e as séries de hoje (RN-SAU-EXECUCAO-006).
                        MfpCheckbox(T.summarySaveAsNew, isOn: $model.updateWorkout, description: T.summarySaveAsNewHelp)
                        if model.updateWorkout {
                            MfpField(T.workoutsWorkoutName, text: $model.newWorkoutName, maxLength: 60)
                        }
                    } else {
                        if model.structureChanged {
                            MfpCheckbox(T.summaryUpdateWorkout, isOn: $model.updateWorkout, description: updateHelp(s))
                        }
                        if !model.workoutChanged { MfpCheckbox(T.summaryUseTodayWeights, isOn: $model.useTodayLoads) }
                    }
                }
                .padding(.top, 4)
            }
        }
    }

    private func subtitle(_ s: WorkoutSession, _ sum: SessionSummary) -> String {
        guard s.canSave else { return T.summaryEmptyBody }
        if s.doneSets < s.totalSets {
            let left = SessionRules.pendingExercises(s).map { $0.exercise.name(Fmt.language) }
            return left.count == 1 ? T.summaryPendingBody(left[0]) : T.summaryIncompleteBody(Fmt.list(left))
        }
        let name = model.members.first { $0.id == (model.viewerId ?? s.recordedBy) }?.name ?? ""
        return SummaryNumbers.praise(name, records: sum.records)
    }

    private func updateHelp(_ s: WorkoutSession) -> String? {
        model.flow.sessionWorkout.flatMap { SavedSummaryView.lines(SessionRules.changes(s, original: $0, language: Fmt.language), workoutName: s.workoutName) }
    }

    private func dock(_ s: WorkoutSession, regular: Bool) -> some View {
        HStack(spacing: 10) {
            if regular { Spacer(minLength: 0) }
            if model.savedOffline {
                // Já salvo no aparelho: só "Pronto".
                MfpButton(T.commonDone, large: true) { Task { await model.done(); onSaved() } }
                    .frame(minWidth: regular ? 280 : nil, maxWidth: regular ? 280 : .infinity)
            } else {
                Button { model.dialog = .discard } label: { MfpStrokeIcon(HealthGlyph.trash) }
                    .buttonStyle(.mfpIcon(.outline, large: true))
                    .frame(width: 56, height: 56)
                    .accessibilityLabel(T.summaryDiscardWorkout)
                    .disabled(!model.canDiscard)
                MfpButton(T.summarySave, busy: model.busy, large: true) {
                    Task { if await model.requestSave() { onSaved() } }
                }
                .disabled(!s.canSave)
                .frame(minWidth: regular ? 280 : nil, maxWidth: regular ? 280 : .infinity)
            }
        }
        .padding(.horizontal, regular ? MfpSpace.s6 : MfpSpace.s4)
        .padding(.vertical, MfpSpace.s3)
        .background(LinearGradient(stops: [.init(color: MfpColor.bgApp.opacity(0), location: 0), .init(color: MfpColor.bgApp, location: 0.28)],
                                   startPoint: .top, endPoint: .bottom))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.summarySaveOrDiscard)
    }

    @ViewBuilder private var dialog: some View {
        switch model.dialog {
        case .incomplete(let done, let total)?:
            MfpDialog(T.summaryIncompleteTitle(done, total), actions: [
                MfpDialogAction(T.summaryBackToWorkout) { model.backToWorkout() },
                // "Salvar assim" (DIV-162, DEC-565): salva com as séries que faltam.
                MfpDialogAction(T.summarySaveAnyway, variant: .primary) { model.dialog = nil; Task { if await model.save() { onSaved() } } },
            ], onDismiss: { model.dialog = nil }) {
                MfpDialogBody(T.summaryIncompleteBody(Fmt.list(model.flow.session.map { SessionRules.pendingExercises($0).map { $0.exercise.name(Fmt.language) } } ?? [])))
            }
        case .discard?:
            MfpDialog(T.summaryDiscardTitle, actions: [
                MfpDialogAction(T.commonCancel) { model.dialog = nil },
                MfpDialogAction(T.commonDiscard, variant: .danger) { Task { if await model.discard() { onDiscarded() } } },
            ], onDismiss: { model.dialog = nil }) {
                MfpDialogBody(T.summaryDiscardBody(T.workoutsDayN(model.discardDay ?? 1)))
            }
        case nil: EmptyView()
        }
    }

}
