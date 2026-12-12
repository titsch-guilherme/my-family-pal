import MFPDesignSystem
import SwiftUI

/// TreinosPlano (RF-SAU-TREINO-001 a -016, RF-SAU-EXECUCAO-001): plano ativo do membro, visão geral do ciclo, detalhe do
/// dia, folhas de ações/séries/troca, cópia e a sessão em andamento. Em largura ≥ 840 pt, visão geral e dia lado a lado.
public struct TrainingView: View {
    @Bindable var model: TrainingModel
    let sectionNav: AnyView
    let onOpenLibrary: (LibraryPurpose) -> Void
    @State private var snackbar = MfpSnackbarCenter()
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(model: TrainingModel, sectionNav: AnyView, onOpenLibrary: @escaping (LibraryPurpose) -> Void = { _ in }) {
        self.model = model; self.sectionNav = sectionNav; self.onOpenLibrary = onOpenLibrary
    }

    private var data: TrainingOverview? { model.data }
    private var own: Bool { data.map { $0.member.id == $0.viewer.memberId } ?? true }

    public var body: some View {
        GeometryReader { geo in
            let wide = geo.size.width >= 840
            VStack(spacing: 0) {
                HealthHeader(overline: own ? T.navHealth : T.healthOverlineMember(data?.member.name ?? ""), title: T.navWorkoutsSection) {
                    Button { onOpenLibrary(.browse) } label: { MfpStrokeIcon(HealthGlyph.search) }
                        .buttonStyle(.mfpIcon())
                        .accessibilityLabel(T.workoutsLibraryLabel)
                }
                ScrollView {
                    VStack(alignment: .leading, spacing: MfpSpace.s4) {
                        sectionNav
                        members
                        content(wide: wide)
                    }
                    .padding(.horizontal, sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4)
                    .padding(.top, MfpSpace.s2)
                    .padding(.bottom, 96)
                    .frame(maxWidth: wide ? 1100 : 720)
                    .frame(maxWidth: .infinity)
                }
                .safeAreaInset(edge: .bottom, spacing: 0) { dock }
            }
            .background(MfpColor.bgApp)
            .overlay { sheets }
            .mfpSnackbar(snackbar)
        }
        .task { if model.state == .loading { await model.refresh() } }
        .onChange(of: model.flow.flash) { _, flash in show(flash) }
        .onAppear { show(model.flow.flash) }
        .mfpDialog(item: conflictBinding) { item in conflictDialog(item.session) }
        .mfpDialog(isPresented: copyBinding) { copyDialog }
    }

    // MARK: Membros e plano

    @ViewBuilder private var members: some View {
        if let d = data, d.members.count > 1 {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: MfpSpace.s2) {
                    ForEach(d.members) { m in
                        MfpChip(m.id == d.viewer.memberId ? T.healthMemberYou : m.name, selected: m.id == d.member.id) {
                            Task { await model.select(member: m.id) }
                        } leading: { MfpMiniAvatar(m.name, tone: m.avatarTone) }
                    }
                }
                .padding(.vertical, 2).padding(.bottom, 2)
            }
            .scrollClipDisabled()
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.healthWhoseWorkouts)
        }
    }

    @ViewBuilder private func content(wide: Bool) -> some View {
        if let d = data {
            if d.member.isDependent && !own {
                MfpBanner(T.workoutsGuardianBanner(d.member.name), tone: .info, glyph: HealthGlyph.info)
            }
            if let s = d.ongoing { ongoing(s) }
            if d.isEmpty {
                empty
            } else if let plan = d.plan {
                planCard(plan, d)
                if !wide {
                    MfpSectionNav(label: T.workoutsPlanView, sections: [
                        (T.workoutsTabOverview, model.tab == .overview),
                        (dayTabLabel, model.tab != .overview),
                    ]) { i in model.tab = i == 0 ? .overview : .day(model.selectedDay?.position ?? d.next?.position ?? 0) }
                }
                if wide {
                    HStack(alignment: .top, spacing: MfpSpace.s6) {
                        overview(d).frame(minWidth: 300, maxWidth: 380)
                        dayDetail(d)
                    }
                } else if model.tab == .overview {
                    overview(d)
                } else {
                    dayDetail(d)
                }
            }
        }
    }

    private var dayTabLabel: String {
        guard let day = model.data.flatMap({ d in model.tab == .overview ? d.next : model.selectedDay }), let w = day.workout else { return "" }
        return T.workoutsDayTab(day.position + 1, w.name)
    }

    private func ongoing(_ s: WorkoutSession) -> some View {
        let done = s.exercises.filter { $0.doneCount > 0 }.count
        return HStack(spacing: MfpSpace.s3) {
            MfpStrokeIcon(HealthGlyph.clock).foregroundStyle(MfpColor.successFg)
            VStack(alignment: .leading, spacing: 2) {
                Text(T.workoutsOngoingTitle).font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary)
                Text(T.workoutsOngoingMeta(s.workoutName, done, s.exercises.count, Fmt.time(s.startedAt)))
                    .font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textPrimary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 0)
            MfpButton(T.commonContinue, size: .small, fullWidth: false) { Task { await model.resume() } }
        }
        .padding(MfpSpace.s4)
        .background(MfpColor.successBg, in: .rect(cornerRadius: MfpRadius.lg))
    }

    private var empty: some View {
        HealthEmptyState(T.workoutsEmptyTitle, message: T.workoutsEmptyBody, glyph: HealthGlyph.dumbbell) {
            MfpButton(T.workoutsNewWorkout) { onOpenLibrary(.browse) }
            MfpButton(T.workoutsCreatePlan, variant: .outline) {}
            MfpButton(T.workoutsCopyFromFamily, variant: .text) {}
            MfpButton(T.workoutsFreeWorkout, variant: .text) { Task { _ = await model.startFree() } }
        }
    }

    private func planMeta(_ plan: WorkoutPlan, _ d: TrainingOverview) -> String {
        let c = PlanRules.counts(plan.cycle)
        var parts = [T.workoutsPlanByStructure]
        if own {
            parts.append(T.workoutsCycleSummary(c.days, Fmt.workouts(c.workouts), Fmt.rests(c.rests)))
            if let next = d.next, let w = next.workout { parts.append(T.workoutsNextRef(T.workoutsDayWithName(next.position + 1, w.name))) }
        } else {
            parts.append(T.workoutsWorkoutsAndRests(Fmt.workouts(c.workouts), Fmt.rests(c.rests)))
            if let by = plan.createdBy, let author = d.members.first(where: { $0.id == by }) {
                parts.append(T.workoutsBuiltBy(author.id == d.viewer.memberId ? author.name : author.name))
            }
        }
        return parts.joined(separator: " · ")
    }

    private func planCard(_ plan: WorkoutPlan, _ d: TrainingOverview) -> some View {
        HStack(spacing: MfpSpace.s3) {
            MfpStrokeIcon(HealthGlyph.barbell, size: 26)
                .foregroundStyle(MfpColor.moduleSaudeFg)
                .frame(width: 48, height: 48)
                .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            VStack(alignment: .leading, spacing: 2) {
                Text(plan.name).font(MfpFont.serif(20, .title3)).foregroundStyle(MfpColor.textPrimary)
                    .mfpLineHeight(1.2, size: 20, serif: true)
                Text(planMeta(plan, d)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.35, size: 13)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Button { model.sheet = .copy } label: { MfpStrokeIcon(HealthGlyph.more) }
                .buttonStyle(.mfpIcon(.outline))
                .accessibilityLabel(T.workoutsPlanActions)
        }
        .padding(MfpSpace.s4)
        .background(MfpColor.moduleSaudeBg, in: .rect(cornerRadius: 20))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.workoutsActivePlan)
    }

    // MARK: Visão geral

    private func overview(_ d: TrainingOverview) -> some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            Text(T.workoutsPlanHint).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                .mfpLineHeight(1.45, size: 14)
            VStack(spacing: 10) { ForEach(d.days) { day in dayRow(day, d) } }
                .accessibilityElement(children: .contain)
                .accessibilityLabel(T.workoutsPlanDays)
            HStack(spacing: MfpSpace.s2) {
                Button { onOpenLibrary(.browse) } label: {
                    HStack(spacing: MfpSpace.s2) { MfpStrokeIcon(HealthGlyph.plus, size: 20); Text(T.workoutsAddWorkout) }
                }
                .buttonStyle(.mfp(.outline, fullWidth: false))
                Button(T.workoutsAddRest) {}.buttonStyle(.mfp(.text, fullWidth: false))
            }
        }
    }

    private func dayNumber(_ n: Int, rest: Bool = false) -> some View {
        VStack(spacing: 4) {
            Text(T.workoutsDayLabel.uppercased()).font(MfpFont.sans(10, .caption2, .semibold)).tracking(0.8)
            Text("\(n)").font(MfpFont.serif(24, .title))
        }
        .foregroundStyle(rest ? MfpColor.textSecondary : MfpColor.moduleSaudeFg)
        .frame(width: 56, height: 56)
        .background(rest ? MfpColor.bgSubtle : MfpColor.moduleSaudeBg, in: .rect(cornerRadius: MfpRadius.md))
        .accessibilityHidden(true)
    }

    private func dayRow(_ day: PlanDay, _ d: TrainingOverview) -> some View {
        let selected = day.isNext
        return Button {
            if !day.isRest { model.tab = .day(day.position) }
        } label: {
            HStack(spacing: 10) {
                MfpStrokeIcon(HealthGlyph.handle, size: 20).foregroundStyle(MfpColor.textDisabled)
                dayNumber(day.position + 1, rest: day.isRest)
                VStack(alignment: .leading, spacing: 2) {
                    Text(day.workout?.name ?? T.workoutsRest).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(MfpColor.textPrimary)
                        .mfpLineHeight(1.25, size: 16)
                    Text(dayMeta(day)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                        .mfpLineHeight(1.35, size: 13)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                VStack(alignment: .trailing, spacing: 6) {
                    if day.isNext { MfpBadge(T.workoutsNext, tone: .success) }
                    if let w = day.workout, let last = Fmt.lastDone(w.lastSessionAt, now: model.useCases.now) {
                        Text(last).font(MfpFont.sans(12, .caption)).foregroundStyle(MfpColor.textSecondary)
                    }
                }
            }
            .padding(.vertical, 12).padding(.leading, 6).padding(.trailing, 12)
            .background(day.isRest ? Color.clear : MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: MfpRadius.lg)
                    .strokeBorder(selected ? MfpColor.actionPrimaryBg : MfpColor.borderDefault,
                                  style: StrokeStyle(lineWidth: selected ? 2.5 : 1.5, dash: day.isRest ? [6, 4] : []))
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }

    private func dayMeta(_ day: PlanDay) -> String {
        guard let w = day.workout else { return day.isLast ? T.workoutsRestSuggestedCycleEnd : T.workoutsRestSuggestedBetween }
        return T.workoutsDayMeta(Fmt.focus(w.items), Fmt.duration(minutes: w.estimatedMinutes), Fmt.exercises(w.exerciseCount))
    }

    // MARK: Dia

    @ViewBuilder private func dayDetail(_ d: TrainingOverview) -> some View {
        if let day = model.selectedDay, let w = day.workout {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                HStack(alignment: .top, spacing: MfpSpace.s3) {
                    dayNumber(day.position + 1)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(w.name).font(MfpFont.serif(22, .title2)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.2, size: 22, serif: true)
                        Text(T.workoutsDayDetailMeta(Fmt.duration(minutes: w.estimatedMinutes), Fmt.exercises(w.exerciseCount),
                                                     Fmt.clock(WorkoutRules.defaultRestSeconds)))
                            .font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    Button {} label: { MfpStrokeIcon(HealthGlyph.body) }
                        .buttonStyle(.mfpIcon(.outline))
                        .accessibilityLabel(T.workoutsDayMuscles)
                }
                VStack(spacing: 0) {
                    ForEach(Array(WorkoutRules.blocks(w.items).enumerated()), id: \.offset) { _, block in
                        switch block {
                        case .single(let item): exerciseRow(item, handle: true)
                        case .superset(let id, let group): superset(id, group)
                        }
                    }
                }
                .accessibilityElement(children: .contain)
                .accessibilityLabel(T.workoutsDayExercises)
                Button { onOpenLibrary(.addToDay(position: day.position)) } label: {
                    HStack(spacing: MfpSpace.s2) { MfpStrokeIcon(HealthGlyph.plus, size: 20); Text(T.workoutsAddExercise) }
                }
                .buttonStyle(.mfp(.outline, fullWidth: false))
            }
        }
    }

    private func art(_ e: Exercise) -> some View { LibraryView.art(e, size: 52, icon: 28) }

    private func exerciseRow(_ item: WorkoutItem, handle: Bool) -> some View {
        HStack(spacing: 10) {
            if handle { MfpStrokeIcon(HealthGlyph.handle, size: 20).foregroundStyle(MfpColor.textDisabled) }
            art(item.exercise)
            VStack(alignment: .leading, spacing: 2) {
                Text(item.exercise.name(Fmt.language)).font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary)
                    .mfpLineHeight(1.3, size: 15)
                Text(Fmt.target(item.sets)).font(MfpFont.sans(14, .subheadline)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.35, size: 14)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Button { model.sheet = .actions(itemId: item.id) } label: { MfpStrokeIcon(HealthGlyph.more) }
                .buttonStyle(.mfpIcon())
                .accessibilityLabel(T.workoutsExerciseActions(item.exercise.name(Fmt.language)))
        }
        .padding(.vertical, 10)
        .overlay(alignment: .bottom) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
    }

    private func superset(_ id: String, _ group: [WorkoutItem]) -> some View {
        let rests = group.map { Fmt.clock($0.restSeconds) }
        let breakdown = rests.dropFirst().reduce(rests.first ?? "") { T.healthPlus($0, $1) }
        return VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 6) {
                MfpStrokeIcon(HealthGlyph.link, size: 14)
                Text(T.workoutsSupersetRest(Fmt.clock(WorkoutRules.supersetRest(group)), breakdown).uppercased())
                    .font(MfpFont.sans(12, .caption, .bold)).tracking(0.5)
                Spacer(minLength: 0)
                Button(T.workoutsUndoSuperset) { Task { await model.ungroup(id) } }
                    .buttonStyle(.mfp(.text, size: .small, fullWidth: false))
            }
            .foregroundStyle(MfpColor.moduleSaudeFg)
            .padding(.top, 4)
            ForEach(group) { exerciseRow($0, handle: false) }
        }
        .padding(.leading, 12)
        .overlay(alignment: .leading) { Rectangle().fill(MfpColor.moduleSaudeFg).frame(width: 3) }
        .padding(.vertical, 6)
    }

    // MARK: Dock

    @ViewBuilder private var dock: some View {
        if let d = data, !d.isEmpty, d.ongoing == nil, model.sheet == nil, let day = model.tab == .overview ? d.next : model.selectedDay, day.workout != nil {
            MfpActionDock {
                MfpButton(model.tab == .overview ? T.workoutsStartDay(T.workoutsDayN(day.position + 1)) : T.workoutsStartThis,
                          large: true) { Task { await model.start() } }
            }
        }
    }

    // MARK: Folhas, diálogos e avisos

    @ViewBuilder private var sheets: some View {
        switch model.sheet {
        case .actions(let id)?: if let item = model.item(id) { actionsSheet(item) }
        case .sets(let id)?: if let item = model.item(id) { SetsSheet(item: item, model: model) }
        case .swap(let id, let list)?: if let item = model.item(id) { swapSheet(item, list) }
        default: EmptyView()
        }
    }

    private func actionsSheet(_ item: WorkoutItem) -> some View {
        let name = item.exercise.name(Fmt.language)
        return MfpContainedSheet(name, onDismiss: { model.sheet = nil }) {
            VStack(spacing: 0) {
                MfpSheetRow(glyph: HealthGlyph.edit, title: T.workoutsActionEditSets,
                           meta: T.healthJoinDot(Fmt.target(item.sets), Fmt.clock(item.restSeconds))) { model.sheet = .sets(itemId: item.id) }
                MfpSheetRow(glyph: HealthGlyph.swap, title: T.workoutsActionSwap, meta: T.workoutsActionSwapHelp) { Task { await model.openSwap(itemId: item.id) } }
                MfpSheetRow(glyph: HealthGlyph.link, title: T.workoutsActionSuperset, meta: T.workoutsActionSupersetHelp) { Task { await model.superset(itemId: item.id) } }
                MfpSheetRow(glyph: HealthGlyph.up, title: T.workoutsMoveUp) { Task { await model.move(itemId: item.id, by: -1) } }
                MfpSheetRow(glyph: HealthGlyph.down, title: T.workoutsMoveDown) { Task { await model.move(itemId: item.id, by: 1) } }
                MfpSheetRow(glyph: HealthGlyph.trash, title: T.workoutsRemoveFromDay, danger: true) { Task { await model.remove(itemId: item.id) } }
            }
        }
    }

    private func swapSheet(_ item: WorkoutItem, _ list: [Exercise]) -> some View {
        MfpContainedSheet(T.workoutsSwapSheetTitle(item.exercise.name(Fmt.language)), onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: 0) {
                Text(T.workoutsSwapHelp).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                    .padding(.horizontal, MfpSpace.s6).padding(.bottom, MfpSpace.s2)
                ForEach(list.prefix(3)) { e in
                    Button { Task { await model.swap(itemId: item.id, to: e) } } label: {
                        HStack(spacing: MfpSpace.s3) {
                            art(e)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(e.name(Fmt.language)).font(MfpFont.sans(16, .body, .medium)).foregroundStyle(MfpColor.textPrimary)
                                Text(swapMeta(e, item)).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                            }
                            Spacer(minLength: 0)
                            if e.isFamily { MfpBadge(T.exercisesFamilyBadge, module: .saude) }
                        }
                        .padding(.horizontal, MfpSpace.s6).padding(.vertical, MfpSpace.s2)
                        .contentShape(.rect)
                    }
                    .buttonStyle(.plain)
                }
                Button(T.workoutsSearchOther) {
                    model.sheet = nil
                    onOpenLibrary(.swap(position: model.selectedDay?.position ?? 0, itemId: item.id, exerciseId: item.exercise.id))
                }
                    .buttonStyle(.mfp(.text, fullWidth: false))
                    .padding(.horizontal, MfpSpace.s4)
            }
        }
    }

    private func swapMeta(_ e: Exercise, _ item: WorkoutItem) -> String {
        let swapped = WorkoutRules.swap(item, to: e)
        let target = Fmt.target(swapped.sets)
        return e.equipment == item.exercise.equipment ? T.healthJoinDot(MuscleNames.name(e.equipment), T.workoutsSwapSameWeight)
            : T.healthJoinDot(MuscleNames.name(e.equipment), target)
    }

    private struct ConflictItem: Identifiable { let session: WorkoutSession; var id: String { session.id } }

    private var conflictBinding: Binding<ConflictItem?> {
        Binding(get: { if case .conflict(let s, _)? = model.sheet { ConflictItem(session: s) } else { nil } },
                set: { if $0 == nil { model.sheet = nil } })
    }

    private var copyBinding: Binding<Bool> {
        Binding(get: { model.sheet == .copy }, set: { if !$0 { model.sheet = nil } })
    }

    private func conflictDialog(_ s: WorkoutSession) -> some View {
        MfpDialog(T.workoutsConflictTitle, actions: [
            MfpDialogAction(T.workoutsDiscardAndStart, variant: .text) { Task { await model.discardAndStart() } },
            MfpDialogAction(T.workoutsContinueSession, variant: .primary) { Task { await model.resume() } },
        ], onDismiss: { model.sheet = nil }) {
            MfpDialogBody(T.workoutsConflictBody(T.workoutsOngoingMeta(s.workoutName, s.exercises.filter { $0.doneCount > 0 }.count,
                                                                       s.exercises.count, Fmt.time(s.startedAt)),
                                                 model.selectedDay?.workout?.name ?? ""))
        }
    }

    @State private var copyTarget: String?

    private var copyDialog: some View {
        let targets = model.copyTargets
        return MfpDialog(T.workoutsCopyTitle(model.data?.plan?.name ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.sheet = nil },
            MfpDialogAction(T.workoutsCopy, variant: .primary) {
                if let t = targets.first(where: { $0.id == (copyTarget ?? targets.first?.id) }) { Task { await model.copyPlan(to: t) } }
            },
        ], onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                MfpDialogBody(T.workoutsCopyBody)
                ForEach(targets) { m in
                    let on = (copyTarget ?? targets.first?.id) == m.id
                    Button { copyTarget = m.id } label: {
                        HStack(spacing: MfpSpace.s3) {
                            Circle().strokeBorder(on ? MfpColor.actionPrimaryBg : MfpColor.borderControl, lineWidth: on ? 6 : 2).frame(width: 22, height: 22)
                            MfpAvatar(m.name, tone: m.avatarTone, size: .small)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(m.name).font(MfpFont.sans(16, .body, .medium)).foregroundStyle(MfpColor.textPrimary)
                                Text(T.healthJoinDot(m.isDependent ? T.workoutsCopyRoleDependent : T.workoutsCopyRoleAdult,
                                                     m.isDependent ? T.workoutsCopyBlankWeights : T.workoutsCopyReplacesPlan))
                                    .font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                            }
                            Spacer(minLength: 0)
                        }
                        .contentShape(.rect)
                    }
                    .buttonStyle(.plain)
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
        }
    }

    private func show(_ flash: WorkoutsFlash?) {
        guard let flash else { return }
        switch flash {
        case .removed(let name, let day):
            snackbar.show(MfpSnackbarMessage(T.workoutsRemoved(name, T.workoutsDayN(day)), actionLabel: T.commonUndo)) {
                Task { await model.undoRemove() }
            }
        case .copied(let member): snackbar.show(MfpSnackbarMessage(T.workoutsCopied(member)))
        case .saved(let n, let name):
            if let n, let name { snackbar.show(MfpSnackbarMessage(T.summarySaved(T.workoutsDayWithName(n, name)))) }
        case .setRemoved: return
        }
        model.flow.flash = nil
    }
}

/// Folha "Editar séries e descanso" (RF-SAU-TREINO-011, -015).
struct SetsSheet: View {
    let item: WorkoutItem
    let model: TrainingModel
    @State private var sets: [SetTarget]
    @State private var rest: Int
    @State private var applyForward = false

    init(item: WorkoutItem, model: TrainingModel) {
        self.item = item; self.model = model
        _sets = State(initialValue: item.sets); _rest = State(initialValue: item.restSeconds)
    }

    var body: some View {
        MfpContainedSheet(T.workoutsSetsTitle(item.exercise.name(Fmt.language)), onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                VStack(spacing: 0) {
                    HStack {
                        Text(T.healthColSet).frame(width: 56, alignment: .leading)
                        Text(T.healthColWeightUnit(T.healthUnitKg)).frame(maxWidth: .infinity, alignment: .leading)
                        Text(T.healthColReps).frame(maxWidth: .infinity, alignment: .leading)
                        Color.clear.frame(width: 44)
                    }
                    .font(MfpFont.sans(12, .caption, .bold)).foregroundStyle(MfpColor.textSecondary)
                    .padding(.vertical, MfpSpace.s2)
                    ForEach(Array(sets.enumerated()), id: \.offset) { i, s in
                        HStack(spacing: MfpSpace.s2) {
                            Text("\(i + 1)").font(MfpFont.sans(16, .body, .bold)).frame(width: 56, alignment: .leading)
                            cell(s.loadKg.map(Fmt.number) ?? "–")
                            cell(s.reps.map(String.init) ?? "–")
                            Button { sets.remove(at: i) } label: { MfpStrokeIcon(HealthGlyph.close, size: 20) }
                                .buttonStyle(.mfpIcon())
                                .accessibilityLabel(T.workoutsRemoveSet(i + 1))
                        }
                        .padding(.vertical, 6)
                    }
                }
                .accessibilityLabel(T.workoutsSetsTable)
                MfpCheckbox(T.workoutsApplyToNext, isOn: $applyForward, description: T.workoutsApplyToNextHelp(1, (2...max(2, sets.count)).map(String.init).joined(separator: ", ")))
                HStack {
                    Text(T.workoutsRestBetweenSets).font(MfpFont.sans(16, .body, .medium))
                    Spacer()
                    Text("\(Fmt.clock(rest)) \(T.healthUnitMinutes)").font(MfpFont.sans(16, .body)).monospacedDigit()
                }
                MfpButton(T.commonDone) {
                    let out = applyForward ? WorkoutRules.applyLoadForward(sets, from: 0) : sets
                    Task { await model.saveSets(itemId: item.id, sets: out, rest: rest) }
                }
            }
            .padding(.horizontal, MfpSpace.s6)
        }
    }

    private func cell(_ text: String) -> some View {
        Text(text).font(MfpFont.sans(16, .body)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
            .padding(.horizontal, MfpSpace.s3).frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.sm))
            .overlay(RoundedRectangle(cornerRadius: MfpRadius.sm).strokeBorder(MfpColor.borderControl, lineWidth: 1.5))
    }
}
