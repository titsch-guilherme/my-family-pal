import MFPDesignSystem
import SwiftUI

/// ResumoTreino (RF-SAU-EXECUCAO-007, -008, -009): números do treino, recordes, mapa muscular, séries por exercício,
/// nota e as escolhas antes de salvar; concluir com séries faltando, descartar e salvar sem rede.
public struct SummaryView: View {
    @Bindable var model: SummaryModel
    let onSaved: () -> Void
    let onDiscarded: () -> Void
    @State private var showAll = false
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
                        VStack(alignment: .leading, spacing: MfpSpace.s4) { content(s, sum, wide: geo.size.width >= 840, regular: sizeClass == .regular) }
                            .frame(maxWidth: HealthPage.content, alignment: .leading)
                            .padding(.horizontal, HealthPage.margin(sizeClass))
                            .padding(.top, MfpSpace.s2)
                            .padding(.bottom, 96)
                            .frame(maxWidth: .infinity)
                    }
                    .safeAreaInset(edge: .bottom, spacing: 0) { dock(s, regular: sizeClass == .regular) }
                    // Deslizar para a direita volta ao último exercício, sem perder nada (RF-SAU-EXECUCAO-007 C05).
                    .simultaneousGesture(DragGesture(minimumDistance: 30).onEnded { v in
                        let dx = v.translation.width, dy = v.translation.height
                        if dx > 80, dx > 2 * abs(dy) { model.backToWorkout() }
                    })
                }
                .background(MfpColor.bgApp)
            }
        }
        // No protótipo o snackbar fica centrado na janela inteira (rail ou gaveta incluídos) e a 24 da borda de baixo
        // (`.proto-snackbar--no-tabbar`) em todos os tamanhos: desloca metade do que a navegação ocupa à esquerda.
        .overlay {
            Color.clear.mfpSnackbar(snackbar)
                .offset(x: sizeClass == .regular ? -leadingInset / 2 : 0, y: -12)
                .allowsHitTesting(snackbar.current != nil)
        }
        .mfpDialog(isPresented: Binding(get: { model.dialog != nil }, set: { if !$0 { model.dialog = nil } })) { dialog }
        .task {
            await model.load()
        }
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
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: MfpSpace.s3), count: regular ? 4 : 2), spacing: MfpSpace.s3) {
            stat(T.summaryDuration, Fmt.duration(minutes: sum.durationMinutes))
            stat(T.summaryVolume, "\(Fmt.integer(Fmt.shownLoad(sum.volumeKg))) \(Fmt.loadUnit)")
            stat(T.summarySets, "\(sum.sets)")
            stat(T.summaryRecords, "\(sum.records)", accent: sum.records > 0)
        }
        // Sem série feita, não há lista de exercícios (como o protótipo `semRecorde`, r11).
        if wide {
            HStack(alignment: .top, spacing: MfpSpace.s4) {
                muscles(sum).frame(maxWidth: .infinity)
                if canSave { exercises(s, sum).frame(maxWidth: .infinity) } else { Color.clear.frame(maxWidth: .infinity, maxHeight: 1) }
            }
        } else {
            muscles(sum)
            if canSave { exercises(s, sum) }
        }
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
                        MfpCheckbox(T.summaryUseTodayWeights, isOn: $model.useTodayLoads)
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
        if sum.records == 0 { return T.summarySubtitleNoRecords(name) }
        return T.summarySubtitle(name, sum.records == 1 ? T.summaryCountRecordsOne(1) : T.summaryCountRecords(sum.records))
    }

    private func updateHelp(_ s: WorkoutSession) -> String? {
        guard let swapped = s.exercises.first(where: { $0.swappedFrom != nil }), let from = swapped.swappedFrom else { return nil }
        return T.summaryUpdateWorkoutHelp(from.name(Fmt.language), swapped.exercise.name(Fmt.language), s.workoutName)
    }

    private func stat(_ title: String, _ value: String, accent: Bool = false) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            // `.mfp-stat`: dt 500 12/1.3, dd 600 22/1.2 (68 pt com os 12 de respiro).
            Text(title).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(accent ? MfpColor.accentFg : MfpColor.textSecondary)
                .mfpLineHeight(1.3, size: 12)
            Text(value).font(MfpFont.serif(22, .title2)).monospacedDigit().foregroundStyle(accent ? MfpColor.accentFg : MfpColor.textPrimary)
                .mfpLineHeight(1.2, size: 22, serif: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(MfpSpace.s3)
        .background(accent ? MfpColor.accentBg : MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
        .accessibilityElement(children: .combine)
    }

    private func muscles(_ sum: SessionSummary) -> some View {
        MfpCard {
            Text(T.summaryMusclesWorked).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            WorkoutMuscles.map(primary: sum.primary, secondary: sum.secondary).padding(.top, 4)
            MfpMuscleLegend(primary: T.healthMusclePrimary, secondary: T.healthMuscleSecondary)
        }
    }

    private func exercises(_ s: WorkoutSession, _ sum: SessionSummary) -> some View {
        // Os quatro primeiros, na ordem do treino; o resto atrás de "Ver os outros N exercícios" (r12).
        let shown = showAll ? sum.exercises : Array(sum.exercises.prefix(4))
        return VStack(alignment: .leading, spacing: 10) {
            // A lista traz só os que têm série feita (RN-SAU-EXECUCAO-008) e o título conta os da lista (r12, `incompleto`:
            // "6 exercícios").
            Text(Fmt.exercises(sum.exercises.count)).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            ForEach(Array(shown.enumerated()), id: \.offset) { _, row in exerciseCard(row) }
            if !showAll && sum.exercises.count > 4 {
                Button(T.summaryViewOthers(sum.exercises.count - 4)) { showAll = true }.buttonStyle(.mfp(.text, fullWidth: false))
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func exerciseCard(_ row: SessionSummary.ExerciseRow) -> some View {
        let e = row.exercise
        let perDumbbell = e.exercise.equipment == .dumbbellPair && e.exercise.logType.hasLoad
        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(e.exercise.name(Fmt.language)).font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary)
                    .mfpLineHeight(1.3, size: 15)  // .rs-ex h3: 700 15/1.3
                Spacer(minLength: 0)
                Text(perDumbbell ? T.healthJoinDot(Fmt.sets(row.rows.count), T.healthPerDumbbell) : Fmt.sets(row.rows.count))
                    .font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            if let from = e.swappedFrom {
                // .rs-swapped é um <p>: 500 12/1.3 com a margem padrão de 1em (12); embaixo ela colapsa com os 8 da tabela.
                Text(T.summarySwappedToday(from.name(Fmt.language))).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.infoFg)
                    .mfpLineHeight(1.3, size: 12).fixedSize(horizontal: false, vertical: true)
                    .padding(.top, 12).padding(.bottom, 4)
            }
            VStack(spacing: 0) {
                HStack(spacing: 0) {
                    // Colunas fixas como o SetRow (DIV-069): Série 44, 1RM 112, carga × repetições com o resto.
                    Text(T.healthColSet).frame(width: 44, alignment: .leading)
                    Text(T.summaryColWeightReps).frame(maxWidth: .infinity, alignment: .leading)
                    Text(T.summaryCol1rm).frame(width: 112, alignment: .trailing)
                }
                .font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
                .mfpLineHeight(1.3, size: 12).padding(.vertical, 4)  // .rs-sets th: 500 12/1.3, 4 de respiro
                ForEach(row.rows, id: \.index) { r in
                    HStack(spacing: 0) {
                        Text("\(r.index + 1)").frame(width: 44, alignment: .leading)
                        setValue(r, e)
                        Text(oneRm(r, e.exercise)).frame(width: 112, alignment: .trailing)
                    }
                    .font(MfpFont.sans(14, .subheadline)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    // .rs-sets td: 14/1.3, 6 de respiro, mais o 1 da borda de cima (a sobreposição não ocupa lugar).
                    .mfpLineHeight(1.3, size: 14).padding(.top, 7).padding(.bottom, 6)
                    .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
                }
            }
            .padding(.top, 8)
            if let x = model.edit, x.exerciseId == e.id { editRow(x, e) }
        }
        .padding(MfpSpace.s4)
        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
        .overlay(RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault, lineWidth: 1))
    }

    /// Carga × repetições; tocar abre a correção da série, e o sublinhado diz que dá para tocar (RF-SAU-EXECUCAO-007 C06).
    @ViewBuilder private func setValue(_ r: SessionSummary.Row, _ e: SessionExercise) -> some View {
        let text = value(r.set.value, e.exercise)
        if model.canCorrect {
            Button { model.editSet(e.id, r.index) } label: {
                withBadge(Text(text).underline(true, color: MfpColor.borderStrong), r)
                // .rs-sets td a: 44 de altura mínima.
                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityLabel([T.summaryEditSet(r.index + 1), text, r.set.record ? T.healthRecordBadge : ""].filter { !$0.isEmpty }.joined(separator: ", "))
        } else {
            withBadge(Text(text), r).frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    /// "Recorde" ao lado dos valores; sem largura para os dois, desce para a linha de baixo em vez de quebrar os valores.
    @ViewBuilder private func withBadge(_ text: Text, _ r: SessionSummary.Row) -> some View {
        if r.set.record {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) { text; recordBadge(r) }.fixedSize(horizontal: true, vertical: false)
                VStack(alignment: .leading, spacing: 2) { text; recordBadge(r) }
            }
        } else {
            text
        }
    }

    @ViewBuilder private func recordBadge(_ r: SessionSummary.Row) -> some View {
        if r.set.record {
            HStack(spacing: 4) { MfpStrokeIcon(HealthGlyph.star, size: 12); Text(T.healthRecordBadge) }
                .font(MfpFont.sans(11, .caption2, .bold)).foregroundStyle(MfpColor.accentFg)
                .padding(.horizontal, 8).padding(.vertical, 2).background(MfpColor.accentBg, in: .capsule)
        }
    }

    /// `.rs-edit`: carga, repetições e "Pronto", com 8 entre eles e 8 em cima e embaixo.
    private func editRow(_ x: SummaryModel.Edit, _ e: SessionExercise) -> some View {
        HStack(alignment: .bottom, spacing: 8) {
            if e.exercise.logType.hasLoad {
                // A unidade é a de quem usa o app (RF-SAU-EXECUCAO-013).
                MfpField(T.healthJoinDot(T.healthSetN(x.set + 1), Fmt.loadUnit),
                         text: Binding(get: { model.edit?.load ?? "" }, set: { model.edit?.load = $0 }), kind: .decimal, maxLength: 7, onSubmit: model.finishEdit)
            }
            MfpField(e.exercise.logType.hasDuration ? T.summaryDuration : T.healthColReps,
                     text: Binding(get: { model.edit?.reps ?? "" }, set: { model.edit?.reps = $0 }), kind: .integer, maxLength: 4, onSubmit: model.finishEdit)
            MfpButton(T.summaryEditDone) { model.finishEdit() }
                .disabled(model.editedValue == nil)
                .fixedSize()
        }
        .padding(.vertical, 8)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.summaryEditSet(x.set + 1))
    }

    private func value(_ v: LoggedSet, _ e: Exercise) -> String {
        if let d = v.durationSeconds { return Fmt.clock(d) }
        let reps = v.reps ?? 0
        guard e.logType.hasLoad, let l = v.loadKg else { return reps == 1 ? T.healthCountRepsOne(reps) : T.healthCountReps(reps) }
        return T.healthSetWeightReps(Fmt.kg(l), "\(reps)")
    }

    private func oneRm(_ r: SessionSummary.Row, _ e: Exercise) -> String {
        if let v = r.oneRepMax { return Fmt.kg(v) }
        if e.logType.hasLoad, (r.set.value.reps ?? 0) > 12 { return T.summaryOneRmOverReps("12") }
        return "—"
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
