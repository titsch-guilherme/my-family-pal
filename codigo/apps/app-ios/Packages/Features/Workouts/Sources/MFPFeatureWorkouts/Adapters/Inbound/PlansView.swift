import MFPDesignSystem
import SwiftUI

/// `tp-plan`: the active plan in `module-saude-bg`, glyph tile, Fraunces name, meta and what can be done with it.
struct PlanCard<Action: View>: View {
    let name: String
    let meta: String
    @ViewBuilder let action: Action

    var body: some View {
        HStack(spacing: MfpSpace.s3) {
            MfpStrokeIcon(HealthGlyph.barbell, size: 26)
                .foregroundStyle(MfpColor.moduleSaudeFg)
                .frame(width: 48, height: 48)
                .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            VStack(alignment: .leading, spacing: 2) {
                // Quebra como o navegador ("Empurrar, puxar e / pernas").
                MfpParagraph(name, .serif, size: 20, style: .title3, lineHeight: 1.2)
                Text(meta).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.35, size: 13)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            action
        }
        .padding(MfpSpace.s4)
        .background(MfpColor.moduleSaudeBg, in: .rect(cornerRadius: 20))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.workoutsActivePlan)
    }
}

/// `tp-block`: an upper-case title, a line that explains it and what it lists, 8 apart.
struct HealthBlock<Content: View>: View {
    let title: String
    var hint: String?
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            Text(title.uppercased(with: Fmt.locale)).font(MfpFont.sans(13, .footnote, .bold)).tracking(0.52)
                .mfpLineHeight(1.3, size: 13).foregroundStyle(MfpColor.textSecondary)
                .accessibilityLabel(title).accessibilityAddTraits(.isHeader)
            if let hint { HealthHint(hint, block: true) }
            content
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// "Treinos livres": the workouts outside the active plan, each one opens (RF-SAU-TREINO-017, -018).
struct FreeWorkoutsBlock<Action: View>: View {
    let workouts: [FreeWorkout]
    let now: Date
    var hint = false
    let onOpen: (String) -> Void
    @ViewBuilder let action: Action

    var body: some View {
        HealthBlock(title: T.workoutsFreeWorkouts, hint: hint ? T.workoutsFreeWorkoutsHint : nil) {
            ForEach(workouts) { w in
                Button { onOpen(w.id) } label: {
                    MfpListItem(w.name, meta: meta(w), showsTrailing: false) { MfpListItemIcon(path: HealthGlyph.barbell) }
                }
                .buttonStyle(.plain)
            }
            action
        }
    }

    /// "8 exercícios · cerca de 1 h 05 · ontem".
    private func meta(_ w: FreeWorkout) -> String {
        [Fmt.exercises(w.exerciseCount), T.workoutsAboutDuration(Fmt.duration(minutes: w.minutes)),
         Fmt.lastDone(w.lastSessionAt, now: now) ?? T.workoutsNotDoneYet].joined(separator: " · ")
    }
}

/// "Arquivar “…”?", from the plan actions and from the plans screen (RF-SAU-TREINO-018 C02).
struct ArchivePlanDialog: View {
    let name: String
    let workouts: Int
    let onCancel: () -> Void
    let onConfirm: () -> Void

    var body: some View {
        MfpDialog(T.workoutsArchiveTitle(name), actions: [
            MfpDialogAction(T.commonCancel, action: onCancel), MfpDialogAction(T.workoutsArchive, variant: .primary, action: onConfirm),
        ], onDismiss: onCancel) { MfpDialogBody(T.workoutsArchiveBody(Fmt.workouts(workouts))) }
    }
}

/// TreinosPlano · planos: the active plan, the family's saved plans and the free workouts (RF-SAU-TREINO-018).
struct PlansView: View {
    @Bindable var model: PlansModel
    let onBack: () -> Void
    @State private var snackbar = MfpSnackbarCenter()
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        VStack(spacing: 0) {
            MfpTopBar(T.workoutsPlans, overline: T.healthOverlineWorkouts, large: true, backLabel: T.commonBack, onBack: onBack)
                .healthPageTop(sizeClass)
            ScrollView {
                VStack(alignment: .leading, spacing: MfpSpace.s4) { content }
                    .frame(maxWidth: HealthPage.content, alignment: .leading)
                    .padding(.horizontal, HealthPage.margin(sizeClass))
                    .padding(.top, MfpSpace.s2)
                    .padding(.bottom, 96)
                    .frame(maxWidth: .infinity)
            }
        }
        .background(MfpColor.bgApp)
        .mfpSheet(item: choosing) { chooseSheet($0) }
        .mfpDialog(isPresented: dialogBinding) { dialog }
        .mfpSnackbar(snackbar)
        .task { await model.refresh() }
        .onChange(of: model.notSaved) { _, failed in
            if failed { snackbar.show(MfpSnackbarMessage(T.workoutsSaveFailed, error: true)); model.notSaved = false }
        }
    }

    @ViewBuilder private var content: some View {
        switch model.state {
        case .loading: MfpFirstLoad { MfpSkeletonList(label: T.commonLoading) }
        case .failed:
            HealthEmptyState(T.workoutsError, glyph: HealthGlyph.wifiOff) { MfpButton(T.commonRetry, fullWidth: false) { Task { await model.retry() } } }
        case .ready(let shelf):
            if let p = shelf.active {
                HealthBlock(title: T.workoutsActivePlanTitle) {
                    PlanCard(name: p.name, meta: summary(p)) {
                        MfpButton(T.workoutsArchive, variant: .outline, size: .small, fullWidth: false) { model.sheet = .archive(p) }
                    }
                }
            }
            if !shelf.saved.isEmpty {
                HealthBlock(title: T.workoutsSavedPlans, hint: T.workoutsSavedPlansHint) {
                    ForEach(shelf.saved) { p in
                        Button { model.sheet = .choose(p) } label: {
                            MfpListItem(p.name, meta: savedMeta(p), chevron: true) {
                                if let owner = model.owner(p) { MfpAvatar(owner.name, tone: owner.avatarTone, size: .medium) }
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            if !shelf.free.isEmpty {
                FreeWorkoutsBlock(workouts: shelf.free, now: model.now, hint: true, onOpen: { model.open(workoutId: $0) }) { EmptyView() }
            }
        }
    }

    /// "Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas" or "Por dia da semana · 3 treinos".
    private func summary(_ p: PlanSummary) -> String {
        p.weekly ? T.healthJoinDot(T.workoutsPlanByWeekday, Fmt.workouts(p.workouts))
            : T.healthJoinDot(T.workoutsWorkoutPlanByStructure, T.workoutsCycleSummary(p.days, Fmt.workouts(p.workouts), Fmt.rests(p.rests)))
    }

    /// Whose plan it is, what it has and when it was saved.
    private func savedMeta(_ p: PlanSummary) -> String {
        let owner = p.memberId == model.viewerId ? T.healthMemberYou : model.owner(p)?.name
        return [owner, summary(p), T.workoutsSavedOn(Fmt.dayMonthShort(p.updatedAt))].compactMap(\.self).joined(separator: " · ")
    }

    // MARK: Folha e diálogos

    private var choosing: PlanSummary? { if case .choose(let p)? = model.sheet { p } else { nil } }

    /// TreinosPlano · escolherPlano and escolherPlanoOutro: the days of a saved plan and what choosing it does (C03, C04).
    private func chooseSheet(_ p: PlanSummary) -> some View {
        let own = model.own(p)
        // A week lists only the days with a workout.
        let slots = Array(p.slots.enumerated()).filter { !p.weekly || $0.element.workoutName != nil }
        return MfpContainedSheet(p.name, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                Text(savedMeta(p)).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.45, size: 14).fixedSize(horizontal: false, vertical: true)
                VStack(alignment: .leading, spacing: 6) {
                    ForEach(slots, id: \.offset) { i, slot in
                        let line = T.healthJoinDot(slot.weekday.map(Fmt.weekdayShort) ?? T.workoutsDayN(i + 1), slot.workoutName ?? T.workoutsRest)
                        let count = Text(slot.workoutName == nil ? "" : " · " + Fmt.exercises(slot.exerciseCount)).foregroundStyle(MfpColor.textSecondary)
                        Text("\(Text(line))\(count)").font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.4, size: 14)
                    }
                }
                HealthHint(own ? T.workoutsChooseOwnHelp : T.workoutsChooseOtherHelp(model.owner(p)?.name ?? ""))
                VStack(spacing: MfpSpace.s2) {
                    MfpButton(own ? T.workoutsUseThisPlan : T.workoutsUseACopy, large: true) { Task { await model.choose(p) } }
                    if own { MfpButton(T.workoutsDeletePlan, variant: .dangerText) { model.sheet = .delete(p) } }
                }
                .padding(.top, MfpSpace.s2)  // .tp-sheet-actions
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, 6).padding(.bottom, MfpSpace.s2)  // .tp-form
        }
    }

    private var dialogBinding: Binding<Bool> {
        Binding(get: { switch model.sheet { case .archive?, .delete?: true; default: false } }, set: { if !$0 { model.sheet = nil } })
    }

    @ViewBuilder private var dialog: some View {
        switch model.sheet {
        case .archive(let p)?:
            ArchivePlanDialog(name: p.name, workouts: p.workouts, onCancel: { model.sheet = nil }, onConfirm: { Task { await model.archive(p) } })
        case .delete(let p)?:
            // "Cancelar" goes back to the sheet it was opened from.
            MfpDialog(T.workoutsDeleteTitle(p.name), actions: [
                MfpDialogAction(T.commonCancel) { model.sheet = .choose(p) },
                MfpDialogAction(T.commonDelete, variant: .danger) { Task { await model.delete(p) } },
            ], onDismiss: { model.sheet = .choose(p) }) { MfpDialogBody(T.workoutsDeletePlanBody(Fmt.workouts(p.workouts))) }
        default: EmptyView()
        }
    }
}
