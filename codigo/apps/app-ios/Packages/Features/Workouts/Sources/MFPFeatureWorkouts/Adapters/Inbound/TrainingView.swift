import MFPDesignSystem
import SwiftUI

/// TreinosPlano (RF-SAU-TREINO-001 a -016, RF-SAU-EXECUCAO-001): plano ativo do membro, visão geral do ciclo, detalhe do
/// dia, folhas de ações/séries/troca, cópia e a sessão em andamento. Em largura ≥ 840 pt, visão geral e dia lado a lado.
public struct TrainingView: View {
    @MfpLargeTextOnPhone private var largeText
    @Bindable var model: TrainingModel
    let sectionNav: AnyView
    let onOpenLibrary: (LibraryPurpose) -> Void
    /// "Editar treino" (RF-SAU-TREINO-004): o treino aberto e a volta.
    let editing: String?
    let onBack: () -> Void
    @State private var snackbar: MfpSnackbarCenter
    @Environment(\.mfpLeadingNavigationWidth) private var leadingInset
    @State private var editName: String
    @State private var planName: String
    @State private var planWeekly = false
    /// "Salvar" of the plan was tapped with a name that is not valid.
    @State private var planTried = false
    /// Arrastar os exercícios do dia (RF-SAU-TREINO-012 C01).
    @State private var order = DragOrder()
    /// The days of the cycle being dragged (RF-SAU-TREINO-010 C07).
    @State private var dayOrder = DragOrder()
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(model: TrainingModel, sectionNav: AnyView, editing: String? = nil, draftPlanName: String = "", onBack: @escaping () -> Void = {},
                onOpenLibrary: @escaping (LibraryPurpose) -> Void = { _ in }) {
        self.model = model; self.sectionNav = sectionNav; self.onOpenLibrary = onOpenLibrary
        self.editing = editing; self.onBack = onBack
        _editName = State(initialValue: editing.flatMap { model.workout($0)?.name } ?? "")
        _planName = State(initialValue: draftPlanName)
        // O aviso da ação que trouxe de volta ao plano já nasce na tela (mudar estado durante o primeiro layout,
        // num onAppear, desmonta a medida da tela).
        let center = MfpSnackbarCenter()
        _snackbar = State(initialValue: center)
        if let flash = model.flow.flash { Self.present(flash, on: center, model: model) }
    }

    /// Com um arrasto já em andamento (capturas do estado `arrastar`).
    init(model: TrainingModel, sectionNav: AnyView, dragOrder: DragOrder) {
        self.init(model: model, sectionNav: sectionNav)
        _order = State(initialValue: dragOrder)
    }

    private var data: TrainingOverview? { model.data }
    private var own: Bool { data.map { $0.member.id == $0.viewer.memberId } ?? true }
    private var weekly: Bool { if case .weekly? = data?.plan?.model { true } else { false } }

    public var body: some View {
        page
            .mfpDialog(isPresented: deleteBinding) { deleteDialog }
            .mfpDialog(isPresented: createPlanBinding) { createPlanDialog }
            .mfpDialog(isPresented: planDialogBinding) { planDialog }
    }

    @ViewBuilder private var page: some View {
        if let editing { editPage(editing) } else { planPage }
    }

    /// Without a plan there is no action bar, so the notice goes down to just over the TabBar, 76 pt from the edge of the
    /// screen (`.tp-snack--tabbar`). The snackbar adds 12 pt of its own.
    private func snackbarBottom(wide: Bool) -> CGFloat {
        if let data, data.plan == nil { return sizeClass == .regular ? (wide ? 12 : 64) : 0 }
        return sizeClass == .regular ? 92 : 88
    }

    private var planPage: some View {
        GeometryReader { geo in
            let wide = geo.size.width >= 840 && !largeText
            VStack(spacing: 0) {
                HealthHeader(overline: own ? T.navHealth : T.healthOverlineMember(data?.member.name ?? ""), title: T.navWorkoutsSection) {
                    Button { onOpenLibrary(.browse) } label: { MfpStrokeIcon(HealthGlyph.search) }
                        .buttonStyle(.mfpIcon())
                        .accessibilityLabel(T.workoutsLibraryLabel)
                }
                .healthPageTop(sizeClass)
                ScrollView {
                    VStack(alignment: .leading, spacing: MfpSpace.s4) {
                        sectionNav
                        members
                        content(wide: wide)
                    }
                    .frame(maxWidth: HealthPage.content, alignment: .leading)
                    .padding(.horizontal, HealthPage.margin(sizeClass))
                    .padding(.top, MfpSpace.s2)
                    .padding(.bottom, 96)
                    .frame(maxWidth: .infinity)
                }
                .mfpScrollsToTopOnReselect()
                .safeAreaInset(edge: .bottom, spacing: 0) { dock }
            }
            .background(MfpColor.bgApp)
            // A folha cobre a tela inteira, TabBar e rail incluídos, como no protótipo.
            .mfpSheet(item: openSheet) { sheet($0) }
            // `.proto-snackbar`: 84 pt acima da borda de baixo da tela; no compact a TabBar (fora desta view) já ocupa
            // a maior parte disso, no medium/expanded o respiro fica aqui (acima da barra de ação).
            // `.tp-snack--dock`: acima da barra de ação (164 pt da borda no celular, contando a TabBar; 104 pt nos demais).
            // Centrada na janela, não na área de conteúdo: o protótipo a põe no meio da tela (rail e gaveta incluídos).
            .overlay {
                Color.clear.mfpSnackbar(snackbar).padding(.bottom, snackbarBottom(wide: wide))
                    .offset(x: sizeClass == .regular ? -leadingInset / 2 : 0)
            }
        }
        .task { if model.state == .loading { await model.refresh() } }
        .task { await model.followNotUpdatedNotices() }
        .onChange(of: model.flow.flash) { _, flash in show(flash) }
        // O aviso sai do fluxo quando a Snackbar some (não volta ao reabrir o plano).
        .onChange(of: snackbar.current?.id) { _, id in if id == nil, model.flow.flash != nil { model.flow.flash = nil } }
        .mfpDialog(item: conflictBinding) { item in conflictDialog(item.session) }
        .mfpDialog(isPresented: copyBinding) { copyDialog }
    }

    // MARK: Editar treino

    private func editPage(_ id: String) -> some View {
        let w = model.workout(id)
        return VStack(spacing: 0) {
            MfpTopBar(T.workoutsEditTitle, overline: w?.name ?? "", large: true, backLabel: T.commonBack, onBack: onBack) {
                Button { onOpenLibrary(.browse) } label: { MfpStrokeIcon(HealthGlyph.search) }
                    .buttonStyle(.mfpIcon())
                    .accessibilityLabel(T.workoutsLibraryLabel)
            }
            .healthPageTop(sizeClass)
            ScrollView {
                VStack(spacing: 0) {
                    if let w {
                        // `.proto-form-col`: coluna de formulário de até 560 pt, centrada.
                        VStack(alignment: .leading, spacing: MfpSpace.s4) {
                            MfpField(T.workoutsWorkoutName, text: $editName, kind: .name)
                            VStack(spacing: 0) { ForEach(w.items) { exerciseRow($0, handle: true) } }
                                .accessibilityElement(children: .contain)
                                .accessibilityLabel(T.workoutsDayExercises)
                            Text(T.workoutsEstimatedDuration(Fmt.duration(minutes: w.estimatedMinutes)))
                                .font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                            MfpButton(T.workoutsAddExercise, variant: .outline, glyph: HealthGlyph.plus) {
                                if let day = model.selectedDay { onOpenLibrary(.addToDay(position: day.position)) }
                            }
                            Button(T.workoutsDeleteWorkout) { model.sheet = .deleteWorkout }
                                .buttonStyle(.mfp(.text, fullWidth: false))
                                .foregroundStyle(MfpColor.dangerFg)
                        }
                        .frame(maxWidth: 560, alignment: .leading)
                        .padding(.horizontal, HealthPage.margin(sizeClass))
                        .padding(.top, MfpSpace.s2)
                        .padding(.bottom, 96)
                        .frame(maxWidth: .infinity)
                    }
                    MfpAction(.scrolls) { saveName(id) }
                }
            }
            .mfpScrollsWithKeyboard()
            .safeAreaInset(edge: .bottom, spacing: 0) { MfpAction(.fixed) { saveName(id) } }
        }
        .background(MfpColor.bgApp)
        .mfpSheet(item: openSheet) { sheet($0) }
        // Above "Salvar", as over the action bar of the plan.
        .overlay { Color.clear.mfpSnackbar(snackbar).padding(.bottom, snackbarBottom(wide: false)).allowsHitTesting(snackbar.current != nil) }
        .onChange(of: model.flow.flash) { _, flash in show(flash) }
        .onChange(of: snackbar.current?.id) { _, id in if id == nil, model.flow.flash != nil { model.flow.flash = nil } }
    }

    private func saveName(_ id: String) -> some View {
        MfpActionDock {
            MfpButton(T.commonSave, large: true) { Task { if await model.rename(workoutId: id, to: editName) { onBack() } } }
        }
    }

    private var deleteBinding: Binding<Bool> {
        Binding(get: { model.sheet == .deleteWorkout }, set: { if !$0 { model.sheet = nil } })
    }

    @ViewBuilder private var deleteDialog: some View {
        let w = editing.flatMap { model.workout($0) } ?? model.selectedDay?.workout
        MfpDialog(T.workoutsDeleteTitle(w?.name ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.sheet = nil },
            MfpDialogAction(T.commonDelete, variant: .danger) {
                guard let w else { return }
                Task { if await model.deleteWorkout(w.id), editing != nil { onBack() } }
            },
        ], onDismiss: { model.sheet = nil }) {
            MfpDialogBody(T.workoutsDeleteWorkoutBody)
        }
    }

    // MARK: Criar plano

    private var createPlanBinding: Binding<Bool> {
        Binding(get: { model.sheet == .createPlan }, set: { if !$0 { model.sheet = nil } })
    }

    var createPlanDialog: some View {
        MfpDialog(T.workoutsCreateWorkoutPlan, actions: [
            MfpDialogAction(T.commonCancel) { model.sheet = nil },
            MfpDialogAction(T.commonSave, variant: .primary) {
                planTried = !NewWorkouts.validName(planName)
                Task { await model.createPlan(name: planName, weekly: planWeekly) }
            },
        ], onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                MfpField(T.commonName, text: $planName, error: planTried && !NewWorkouts.validName(planName) ? T.commonNameInvalid : nil)
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    Text(T.workoutsWorkoutPlanModel).font(MfpFont.sans(14, .subheadline, .medium)).foregroundStyle(MfpColor.textPrimary)
                    PlanModelChoice(weekly: $planWeekly)
                }
            }
        }
    }

    // MARK: Tirar do plano e arquivar

    private var planDialogBinding: Binding<Bool> {
        Binding(get: {
            switch model.sheet { case .removeFromPlan?, .planNeedsWorkout?, .archivePlan?: true; default: false }
        }, set: { if !$0 { model.sheet = nil } })
    }

    @ViewBuilder var planDialog: some View {
        let cancel = MfpDialogAction(T.commonCancel) { model.sheet = nil }
        switch model.sheet {
        case .removeFromPlan(let position)?:
            MfpDialog(T.workoutsRemoveFromPlanTitle(data?.day(at: position)?.workout?.name ?? ""), actions: [
                cancel, MfpDialogAction(T.workoutsRemoveFromPlan, variant: .primary) { Task { await model.removeFromPlan(position: position) } },
            ], onDismiss: { model.sheet = nil }) {
                MfpDialogBody(weekly ? T.workoutsRemoveFromPlanWeeklyBody : T.workoutsRemoveFromPlanCycleBody((data?.days.count ?? 1) - 1))
            }
        case .planNeedsWorkout?:
            MfpDialog(T.workoutsPlanNeedsWorkoutTitle, actions: [
                cancel, MfpDialogAction(T.workoutsArchivePlan, variant: .primary) { model.sheet = .archivePlan },
            ], onDismiss: { model.sheet = nil }) { MfpDialogBody(T.workoutsPlanNeedsWorkoutBody) }
        case .archivePlan?:
            ArchivePlanDialog(name: data?.plan?.name ?? "", workouts: data?.days.filter { $0.workout != nil }.count ?? 0,
                              onCancel: { model.sheet = nil }, onConfirm: { Task { await model.archivePlan() } })
        default: EmptyView()
        }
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
            } else {
                // Without a plan (RF-SAU-TREINO-018 C02): no plan card; the overview offers a plan and lists the free workouts,
                // and the tabs only come with a workout open, to go back.
                let tabs = d.plan != nil || model.selectedDay != nil
                if let plan = d.plan { planCard(plan, d) }
                if !wide && tabs {
                    MfpSectionNav(label: T.workoutsWorkoutPlanView, sections: [
                        (T.workoutsTabOverview, model.tab == .overview),
                        (dayTabLabel, model.tab != .overview),
                    ]) { i in model.tab = i == 0 ? .overview : .day(model.selectedDay?.position ?? 0) }
                }
                if wide && tabs {
                    // `.tp-split`: colunas 1.2fr e 1fr com 24 de vão.
                    RatioColumns(ratio: 1.2, spacing: MfpSpace.s6) {
                        overview(d)
                        dayDetail(d)
                    }
                } else if model.tab == .overview {
                    overview(d)
                } else {
                    dayDetail(d)
                }
            }
        } else if model.state == .loading {
            // First load: the skeleton of the plan after 300 ms (RN-APP-DADOS-007).
            MfpFirstLoad { MfpSkeletonList(label: T.commonLoading) }
        } else {
            // Sem rede: nunca uma tela vazia, e o treino em andamento da pessoa continua acessível.
            if let s = model.offlineSession { ongoing(s) }
            HealthEmptyState(T.workoutsError, glyph: HealthGlyph.wifiOff) {
                MfpButton(T.commonRetry, fullWidth: false) { Task { await model.retry() } }
            }
        }
    }

    private var dayTabLabel: String {
        guard let day = model.selectedDay, let w = day.workout else { return "" }
        if day.loose { return w.name }
        if let wd = day.weekday { return T.healthJoinDot(Fmt.weekdayShort(wd), w.name) }
        return T.workoutsDayTab(day.position + 1, w.name)
    }

    private func ongoing(_ s: WorkoutSession) -> some View {
        let done = s.exercises.filter { $0.doneCount > 0 }.count
        // Without the plan on screen nothing else says whose session it is.
        let name = if model.data == nil, s.recordedBy != s.memberId, let m = s.member { T.healthJoinDot(s.workoutName, m.name) } else { s.workoutName }
        return HStack(spacing: MfpSpace.s3) {
            MfpStrokeIcon(HealthGlyph.clock).foregroundStyle(MfpColor.successFg)
            VStack(alignment: .leading, spacing: 2) {
                Text(T.workoutsOngoingTitle).font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary)
                Text(T.workoutsOngoingMeta(name, done, s.exercises.count, Fmt.time(s.startedAt)))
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
        HealthEmptyState(T.workoutsEmptyTitle, message: T.workoutsEmptyBodyPlan, glyph: HealthGlyph.dumbbell) {
            MfpButton(T.workoutsNewWorkout) { model.openNewWorkout() }
            MfpButton(T.workoutsCreateWorkoutPlan, variant: .outline) { model.sheet = .createPlan }
            MfpButton(T.workoutsCopyFromFamily, variant: .text) { Task { await model.openCopyFrom() } }
            MfpButton(T.workoutsFreeWorkout, variant: .text) { Task { _ = await model.startFree() } }
        }
    }

    /// "amanhã 18:00", "hoje às 18:00" ou "quarta · 18:00" para o próximo do plano semanal; sem horário, só o dia.
    private func when(_ day: PlanDay) -> String {
        let time = day.time ?? ""
        switch day.inDays {
        case 1?: return T.workoutsTomorrowAt(time).trimmingCharacters(in: .whitespaces)
        case 0?: return time.isEmpty ? T.workoutsLastDoneToday : T.sessionTodayAt(time)
        default:
            guard let name = day.weekday.map({ Fmt.weekdayLong($0).lowercased(with: Fmt.locale) }) else { return time }
            return time.isEmpty ? name : T.healthJoinDot(name, time)
        }
    }

    private func planMeta(_ plan: WorkoutPlan, _ d: TrainingOverview) -> String {
        if case .weekly = plan.model {
            var parts = [T.workoutsPlanByWeekday, Fmt.workouts(PlanRules.weeklyWorkoutIds(plan).count)]
            if let author = d.planAuthor { parts.append(T.workoutsBuiltBy(author)) }
            if let next = d.next { parts.append(T.workoutsNextRef(when(next))) }
            return parts.joined(separator: " · ")
        }
        let c = PlanRules.counts(plan.cycle)
        var parts = [T.workoutsWorkoutPlanByStructure]
        if own, d.planAuthor == nil {
            parts.append(T.workoutsCycleSummary(c.days, Fmt.workouts(c.workouts), Fmt.rests(c.rests)))
            if let next = d.next, let w = next.workout { parts.append(T.workoutsNextRef(T.workoutsDayWithName(next.position + 1, w.name))) }
        } else {
            parts.append(T.workoutsWorkoutsAndRests(Fmt.workouts(c.workouts), Fmt.rests(c.rests)))
            if let author = d.planAuthor { parts.append(T.workoutsBuiltBy(author)) }
            if let next = d.next, let w = next.workout { parts.append(T.workoutsNextRef(T.workoutsDayWithName(next.position + 1, w.name))) }
        }
        return parts.joined(separator: " · ")
    }

    private func planCard(_ plan: WorkoutPlan, _ d: TrainingOverview) -> some View {
        PlanCard(name: plan.name, meta: planMeta(plan, d)) {
            Button { model.sheet = .planActions } label: { MfpStrokeIcon(HealthGlyph.more) }
                .buttonStyle(.mfpIcon(.outline))
                .accessibilityLabel(T.workoutsWorkoutPlanActions)
        }
    }

    // MARK: Visão geral

    @ViewBuilder private func overview(_ d: TrainingOverview) -> some View {
        if d.plan == nil {
            // TreinosPlano · semPlano.
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                HealthEmptyState(T.workoutsNoPlanTitle, message: T.workoutsNoPlanBody, glyph: HealthGlyph.barbell) {
                    MfpButton(T.workoutsCreateWorkoutPlan) { model.sheet = .createPlan }
                    MfpButton(T.workoutsChoosePlan, variant: .outline) { model.flow.push(.plans) }
                }
                FreeWorkoutsBlock(workouts: d.others.map(FreeWorkout.init), now: model.useCases.now, onOpen: { model.open(workoutId: $0) }) {
                    addButton(T.workoutsNewWorkout)
                }
            }
        } else {
            planOverview(d)
        }
    }

    /// "Adicionar treino" and "Novo treino": the name and the place come first (RF-SAU-TREINO-003 C05).
    private func addButton(_ title: String) -> some View {
        Button { model.openNewWorkout() } label: {
            HStack(spacing: MfpSpace.s2) { MfpStrokeIcon(HealthGlyph.plus, size: 20); Text(title) }
        }
        .buttonStyle(.mfp(.outline, fullWidth: false))
    }

    private func planOverview(_ d: TrainingOverview) -> some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            if weekly {
                week(d)
                if let next = d.next, let w = next.workout {
                    Text(T.healthJoinDot(T.workoutsNextWorkout(when(next)), w.name)).font(MfpFont.sans(14, .subheadline))
                        .foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.45, size: 14)
                }
            } else {
                Text(T.workoutsPlanHint).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.45, size: 14)
            }
            dayList(d)
                .accessibilityElement(children: .contain)
                .accessibilityLabel(T.workoutsPlanDays)
            // Side by side, a large text would break "Adicionar" in the middle.
            (largeText ? AnyLayout(VStackLayout(alignment: .leading, spacing: MfpSpace.s2)) : AnyLayout(HStackLayout(spacing: MfpSpace.s2))) {
                addButton(T.workoutsAddWorkout)
                // Only while one more day fits in the cycle (RN-SAU-TREINO-010, DIV-2176).
                if !weekly, d.days.count < PlanRules.maxPositions {
                    Button(T.workoutsAddRest) { Task { await model.addRest() } }.buttonStyle(.mfp(.text, fullWidth: false))
                }
            }
        }
    }

    /// `.tp-week`: a faixa da semana (A – B – C – – –).
    private func week(_ d: TrainingOverview) -> some View {
        HStack(spacing: 6) {
            ForEach(d.days) { day in
                let on = day.workout != nil
                VStack(spacing: 2) {
                    Text(day.weekday.map(Fmt.weekdayShort) ?? "").font(MfpFont.sans(12, .caption)).mfpLineHeight(1.2, size: 12)
                    Text(day.workout.map { String($0.name.prefix(1)) } ?? "–").font(MfpFont.serif(18, .title3))
                        .mfpLineHeight(1.1, size: 18, serif: true)
                }
                .foregroundStyle(on ? MfpColor.moduleSaudeFg : MfpColor.textSecondary)
                .frame(maxWidth: .infinity)
                // 8 de padding + 1 da borda tracejada: a linha da grade tem a altura do item com borda (54,2).
                .padding(.vertical, 8 + 1)
                .background(on ? MfpColor.moduleSaudeBg : .clear, in: .rect(cornerRadius: MfpRadius.md))
                .overlay {
                    if !on { RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.borderDefault, style: StrokeStyle(lineWidth: 1, dash: [3, 3])) }
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(T.healthJoinDot(day.weekday.map(Fmt.weekdayLong) ?? "", day.workout?.name ?? T.workoutsRest))
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.workoutsWeekLabel)
    }

    private func dayNumber(_ day: PlanDay, rest: Bool = false) -> some View {
        VStack(spacing: 4) {
            if let wd = day.weekday {
                // Semanal: o dia da semana e o horário (`<small>Seg</small><strong style="font-size:15px">18:00`).
                Text(Fmt.weekdayShort(wd).uppercased(with: Fmt.locale)).font(MfpFont.sans(10, .caption2, .semibold)).tracking(0.8)
                if let t = day.time, !rest { Text(t).font(MfpFont.serif(15, .subheadline)) }
            } else {
                Text(T.workoutsDayLabel.uppercased()).font(MfpFont.sans(10, .caption2, .semibold)).tracking(0.8)
                Text("\(day.position + 1)").font(MfpFont.serif(24, .title))
            }
        }
        .foregroundStyle(rest ? MfpColor.textSecondary : MfpColor.moduleSaudeFg)
        .fixedSize(horizontal: largeText, vertical: largeText)
        .padding(largeText ? MfpSpace.s1 : 0)
        .frame(minWidth: 56, maxWidth: largeText ? nil : 56, minHeight: 56, maxHeight: largeText ? nil : 56)
        .background(rest ? MfpColor.bgSubtle : MfpColor.moduleSaudeBg, in: .rect(cornerRadius: MfpRadius.md))
        .accessibilityHidden(true)
    }

    /// The days of the plan. "Arraste para mudar a ordem" (RF-SAU-TREINO-010 C07): by the handle, by touch and hold, or by the
    /// accessibility actions; a week keeps its weekdays.
    private func dayList(_ d: TrainingOverview) -> some View {
        let count = d.days.count
        let movable = d.plan?.isCycle == true && count > 1
        let move: (Int, Int) -> Void = { from, to in Task { await model.moveDay(from: from, to: to) } }
        return VStack(spacing: 10) {
            ForEach(dayOrder.preview(count), id: \.self) { i in
                let lifted = dayOrder.isDragging(i)
                ZStack {
                    dayRow(d.days[i], d).opacity(lifted ? 0 : 1)
                    if lifted {
                        // The day is a card already: it only takes the green border and the shadow, over the dashed place.
                        Color.clear.dropSlot().overlay {
                            dayRow(d.days[i], d, lifted: true).compositingGroup()
                                .shadow(color: .black.opacity(0.12), radius: 6, y: 4).offset(x: 6, y: 6)
                        }
                        .allowsHitTesting(false)
                    }
                }
                .zIndex(lifted ? 1 : 0)
                .modifier(DragItemModifier(order: dayOrder, index: i, count: count, enabled: movable, onMove: move))
                .overlay(alignment: .leading) {
                    // Outside the row, so the gesture goes on when the row is lifted.
                    if movable { Color.clear.frame(width: 36).contentShape(.rect).dragHandle(dayOrder, index: i, count: count, onMove: move).accessibilityHidden(true) }
                }
                .accessibilityActions {
                    if movable, i > 0 { Button(T.workoutsMoveUp) { move(i, i - 1) } }
                    if movable, i < count - 1 { Button(T.workoutsMoveDown) { move(i, i + 1) } }
                }
            }
        }
        .coordinateSpace(.named(DragOrder.space))
        .animation(.easeOut(duration: 0.15), value: dayOrder.preview(count))
    }

    private func dayRow(_ day: PlanDay, _ d: TrainingOverview, lifted: Bool = false) -> some View {
        let selected = day.isNext
        return Button {
            if !day.isRest { model.tab = .day(day.position) }
        } label: {
            HStack(spacing: 10) {
                MfpStrokeIcon(HealthGlyph.handle, size: 20).foregroundStyle(MfpColor.textDisabled)
                dayNumber(day, rest: day.isRest)
                // With a large text, "Próximo" and the last time go under the name, which keeps the width.
                (largeText ? AnyLayout(VStackLayout(alignment: .leading, spacing: 6)) : AnyLayout(HStackLayout(spacing: 10))) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(day.workout?.name ?? T.workoutsRest).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(MfpColor.textPrimary)
                            .mfpLineHeight(1.25, size: 16)
                        Text(dayMeta(day)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                            .mfpLineHeight(1.35, size: 13)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    VStack(alignment: largeText ? .leading : .trailing, spacing: 6) {
                        if day.isNext { MfpBadge(T.workoutsNext, tone: .success) }
                        if let w = day.workout, let last = Fmt.lastDone(w.lastSessionAt, now: model.useCases.now) {
                            Text(last).font(MfpFont.sans(12, .caption)).foregroundStyle(MfpColor.textSecondary)
                        }
                    }
                }
            }
            // A borda de 1,5 do protótipo fica fora do padding (box-sizing content); o strokeBorder desenha por dentro.
            .padding(.vertical, 12 + 1.5).padding(.leading, 6 + 1.5).padding(.trailing, 12 + 1.5)
            .background(day.isRest && !lifted ? Color.clear : MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: MfpRadius.lg)
                    .strokeBorder(selected || lifted ? MfpColor.actionPrimaryBg : MfpColor.borderDefault,
                                  style: StrokeStyle(lineWidth: selected ? 2.5 : 1.5, dash: day.isRest && !lifted ? [6, 4] : []))
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }

    private func dayMeta(_ day: PlanDay) -> String {
        guard let w = day.workout else {
            if let wd = day.weekday { return Fmt.weekdayLong(wd) }
            return day.isLast ? T.workoutsRestSuggestedCycleEnd : T.workoutsRestSuggestedBetween
        }
        return T.workoutsDayMeta(Fmt.focus(w.items), Fmt.duration(minutes: w.estimatedMinutes), Fmt.exercises(w.exerciseCount))
    }

    // MARK: Dia

    @ViewBuilder private func dayDetail(_ d: TrainingOverview) -> some View {
        if let day = model.selectedDay, let w = day.workout {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                HStack(alignment: .top, spacing: MfpSpace.s3) {
                    // A free workout has no day in the plan, so no tile.
                    if !day.loose { dayNumber(day) }
                    VStack(alignment: .leading, spacing: 2) {
                        MfpParagraph(w.name, .serif, size: 22, style: .title2, lineHeight: 1.2)
                        Text(T.workoutsDayDetailMeta(Fmt.duration(minutes: w.estimatedMinutes), Fmt.exercises(w.exerciseCount),
                                                     Fmt.clock(WorkoutRules.usualRest(w.items))))
                            .font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    Button {} label: { MfpStrokeIcon(HealthGlyph.body) }
                        .buttonStyle(.mfpIcon(.outline))
                        .accessibilityLabel(T.workoutsDayMuscles)
                    Button { model.sheet = .workoutActions } label: { MfpStrokeIcon(HealthGlyph.more) }
                        .buttonStyle(.mfpIcon(.outline))
                        .accessibilityLabel(T.workoutsWorkoutActions)
                }
                dayExercises(w)
                .accessibilityElement(children: .contain)
                .accessibilityLabel(T.workoutsDayExercises)
                Button { onOpenLibrary(.addToDay(position: day.position)) } label: {
                    HStack(spacing: MfpSpace.s2) { MfpStrokeIcon(HealthGlyph.plus, size: 20); Text(T.workoutsAddExercise) }
                }
                .buttonStyle(.mfp(.outline, fullWidth: false))
            }
        }
    }

    /// Os exercícios do dia. Durante o arrasto, a lista já mostra a ordem nova (TreinosPlano · arrastar, DEC-642); o
    /// superset inteiro se move por qualquer uma das alças (RF-SAU-TREINO-012 C01, C03).
    private func dayExercises(_ w: Workout) -> some View {
        let blocks = WorkoutRules.blocks(w.items)
        let count = blocks.count
        let move: (Int, Int) -> Void = { from, to in Task { await model.moveBlock(from: from, to: to) } }
        return VStack(spacing: 0) {
            ForEach(order.preview(count), id: \.self) { i in
                let lifted = order.isDragging(i)
                Group {
                    switch blocks[i] {
                    case .single(let item):
                        // A linha tocada continua na tela, invisível: sem ela, o sistema cancela o gesto uns 2 s depois e o
                        // arrasto pela alça nunca termina (DIV-2335).
                        ZStack(alignment: .topLeading) {
                            exerciseRow(item, handle: true, drag: count > 1 ? (i, count, move) : nil).opacity(lifted ? 0 : 1)
                            if lifted {
                                // tp-drop: o tracejado do lugar novo, com a linha solta por cima.
                                Color.clear.dropSlot()
                                    .overlay(alignment: .topLeading) { exerciseRow(item, handle: true, lifted: true).liftedRow() }
                                    .allowsHitTesting(false)
                            }
                        }
                        .zIndex(lifted ? 1 : 0)
                    case .superset(let id, let group):
                        // O superset não tem alça no protótipo (`.tp-ss .tp-ex__item`): move-se depois de tocar e segurar.
                        superset(id, group)
                    }
                }
                .modifier(DragItemModifier(order: order, index: i, count: count, enabled: count > 1, ids: w.items.map(\.id), onMove: move, onHold: { id in
                    if let item = w.items.first(where: { $0.id == id }) { open(item) }
                }))
            }
        }
        .coordinateSpace(.named(DragOrder.space))
        .animation(.easeOut(duration: 0.15), value: order.preview(count))
    }

    private func art(_ e: Exercise) -> some View { LibraryView.art(e, size: 52, icon: 28) }

    private func open(_ item: WorkoutItem) { Task { await model.openExercise(item) } }

    private func exerciseText(_ item: WorkoutItem) -> some View {
        HStack(spacing: 10) {
            art(item.exercise)
            VStack(alignment: .leading, spacing: 2) {
                Text(item.exercise.name(Fmt.language)).font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary)
                    .mfpLineHeight(1.3, size: 15)
                Text(Fmt.target(item.sets, stopwatch: item.exercise.usesStopwatch)).font(MfpFont.sans(14, .subheadline)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.35, size: 14)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private func exerciseRow(_ item: WorkoutItem, handle: Bool, lifted: Bool = false, drag: (Int, Int, (Int, Int) -> Void)? = nil) -> some View {
        HStack(spacing: 10) {
            if handle || drag != nil {
                let icon = MfpStrokeIcon(HealthGlyph.handle, size: 20)
                    .foregroundStyle(lifted ? MfpColor.actionPrimaryBg : MfpColor.textDisabled)
                    .frame(width: 28, height: 44).contentShape(Rectangle())
                    .padding(.horizontal, -4)  // .tp-ex__item: a 20 pt column; the touch area keeps the 28
                if let drag {
                    icon.dragHandle(order, index: drag.0, count: drag.1, onMove: drag.2)
                        .accessibilityHidden(true)
                } else {
                    icon.accessibilityHidden(true)
                }
            }
            // O toque no exercício abre a execução nele, sem iniciar o treino (RF-SAU-EXECUCAO-001 C05 e C06); editando, não.
            if editing == nil {
                // Um toque, e não um Button: o Button tomaria o "tocar e segurar" que move o superset (RF-SAU-TREINO-012).
                exerciseText(item)
                    .contentShape(.rect)
                    .dragRow(order, id: lifted ? nil : item.id)
                    .simultaneousGesture(TapGesture().onEnded { open(item) })
                    .accessibilityElement(children: .combine)
                    .accessibilityAddTraits(.isButton)
                    .accessibilityAction { open(item) }
            } else {
                exerciseText(item)
            }
            Button { model.sheet = .actions(itemId: item.id) } label: { MfpStrokeIcon(HealthGlyph.more) }
                .buttonStyle(.mfpIcon())
                .accessibilityLabel(T.workoutsExerciseActions(item.exercise.name(Fmt.language)))
        }
        // .tp-ex__item: padding 10 0 e border-bottom de 1 fora do padding.
        .padding(.top, 10).padding(.bottom, 11)
        .overlay(alignment: .bottom) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
    }

    private func superset(_ id: String, _ group: [WorkoutItem]) -> some View {
        let rests = group.map { Fmt.clock($0.restSeconds) }
        let breakdown = rests.dropFirst().reduce(rests.first ?? "") { T.healthPlus($0, $1) }
        return VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 6) {
                // No protótipo o <svg> sem tamanho encolhe para 6 pt ao lado do rótulo; o rótulo fica com o resto da
                // linha e quebra em três ("SUPERSET · / DESCANSO NO FIM: / 3:00 (1:30 + 1:30)").
                MfpStrokeIcon(HealthGlyph.link, size: 6, lineWidth: 0.5)
                Text(T.workoutsSupersetRest(Fmt.clock(WorkoutRules.supersetRest(group)), breakdown).uppercased())
                    .font(MfpFont.sans(12, .caption, .bold)).tracking(0.48)
                Spacer(minLength: 0)
                Button(T.workoutsUndoSuperset) { Task { await model.ungroup(id) } }
                    .buttonStyle(.mfp(.text, size: .small, fullWidth: false))
                    // O botão não quebra: quem quebra é o rótulo do superset, como no protótipo (coluna estreita).
                    .fixedSize()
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
        if model.tab != .overview, model.sheet == nil, model.ongoingHere {
            MfpActionDock { MfpButton(T.workoutsContinueWorkout, large: true) { Task { await model.resume() } } }
        } else if let d = data, !d.isEmpty, d.ongoing == nil, model.sheet == nil, let day = model.tab == .overview ? d.next : model.selectedDay, day.workout != nil {
            MfpActionDock {
                MfpButton(model.tab != .overview ? T.workoutsStartThis : weekly ? T.workoutsStart : T.workoutsStartDay(T.workoutsDayN(day.position + 1)),
                          large: true) { Task { await model.start() } }
            }
        }
    }

    // MARK: Folhas, diálogos e avisos

    /// Só as folhas (ações, séries, trocar); conflito e cópia são diálogos próprios.
    private var openSheet: TrainingModel.Sheet? {
        switch model.sheet {
        case .actions?, .sets?, .swap?, .workoutActions?, .logDone?, .copyFrom?, .newWorkout?, .addToPlan?, .planActions?, .week?: model.sheet
        default: nil
        }
    }

    @ViewBuilder private func sheet(_ kind: TrainingModel.Sheet) -> some View {
        switch kind {
        case .actions(let id): if let item = model.item(id) { actionsSheet(item) }
        case .sets(let id): if let item = model.item(id) { SetsSheet(item: item, model: model) }
        case .swap(let id, let list): if let item = model.item(id) { swapSheet(item, list) }
        case .workoutActions: if let w = model.selectedDay?.workout { workoutActionsSheet(w) }
        case .logDone: LogDoneSheet(model: model)
        case .copyFrom(let sources): copyFromSheet(sources)
        case .newWorkout: NewWorkoutSheet(model: model) { onOpenLibrary(.newWorkout($0)) }
        case .week: WeekSheet(model: model)
        case .planActions: if let plan = data?.plan { planActionsSheet(plan) }
        case .addToPlan: addToPlanSheet
        default: EmptyView()
        }
    }

    private func actionsSheet(_ item: WorkoutItem) -> some View {
        let name = item.exercise.name(Fmt.language)
        return MfpContainedSheet(name, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(spacing: MfpSpace.s2) {
                HealthActionRow(glyph: HealthGlyph.edit, title: T.workoutsActionEditSets,
                           meta: T.healthJoinDot(Fmt.target(item.sets, stopwatch: item.exercise.usesStopwatch), Fmt.clock(item.restSeconds))) { model.sheet = .sets(itemId: item.id) }
                HealthActionRow(glyph: HealthGlyph.swap, title: T.workoutsActionSwap, meta: T.workoutsActionSwapHelp) { Task { await model.openSwap(itemId: item.id) } }
                HealthActionRow(glyph: HealthGlyph.link, title: T.workoutsActionSuperset, meta: T.workoutsActionSupersetHelp) { Task { await model.superset(itemId: item.id) } }
                HealthActionRow(glyph: HealthGlyph.up, title: T.workoutsMoveUp) { Task { await model.move(itemId: item.id, by: -1) } }
                HealthActionRow(glyph: HealthGlyph.down, title: T.workoutsMoveDown) { Task { await model.move(itemId: item.id, by: 1) } }
                HealthActionRow(glyph: HealthGlyph.trash, title: T.workoutsRemoveFromDay, danger: true) { Task { await model.remove(itemId: item.id) } }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, 6)  // .tp-sheet-list alinhada ao cabeçalho, gap 16 da folha
        }
    }

    /// TreinosPlano · acoesPlano.
    private func planActionsSheet(_ plan: WorkoutPlan) -> some View {
        MfpContainedSheet(plan.name, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(spacing: MfpSpace.s2) {
                HealthActionRow(glyph: HealthGlyph.list, title: T.workoutsPlans, meta: T.workoutsPlansMeta) { model.sheet = nil; model.flow.push(.plans) }
                HealthActionRow(glyph: HealthGlyph.copy, title: T.workoutsCopyTo) { model.sheet = .copy }
                if weekly {
                    HealthActionRow(glyph: HealthGlyph.barbell, title: T.workoutsWorkoutPlanByStructure) { Task { await model.useStructure() } }
                } else {
                    HealthActionRow(glyph: HealthGlyph.barbell, title: T.workoutsPlanByWeekday) { model.openWeek() }
                }
                HealthActionRow(glyph: HealthGlyph.archive, title: T.workoutsArchivePlan, meta: T.workoutsArchivePlanMeta) { model.sheet = .archivePlan }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, 6)
        }
    }

    /// "Usar um treino que já existe": o escolhido entra no fim do ciclo.
    private var addToPlanSheet: some View {
        MfpContainedSheet(T.workoutsAddWorkout, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(spacing: MfpSpace.s2) {
                ForEach(data?.workouts ?? []) { w in
                    Button { Task { await model.addToPlan(w.id) } } label: {
                        MfpListItem(w.name, meta: T.workoutsDayMeta(Fmt.focus(w.items), Fmt.duration(minutes: w.estimatedMinutes), Fmt.exercises(w.exerciseCount)),
                                    showsTrailing: false)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, 6)
        }
    }

    private func workoutActionsSheet(_ w: Workout) -> some View {
        MfpContainedSheet(w.name, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(spacing: MfpSpace.s2) {
                if !model.ongoingHere {
                    HealthActionRow(glyph: HealthGlyph.done, title: T.workoutsLogDone, meta: T.workoutsLogDoneMeta) { model.openLogDone() }
                }
                // O protótipo (r09) desenha estas três linhas sem ícone.
                HealthActionRow(glyph: HealthGlyph.edit, title: T.workoutsEditWorkout) { model.sheet = nil; model.flow.push(.editWorkout(w.id)) }
                HealthActionRow(glyph: HealthGlyph.copy, title: T.workoutsCopyTo) { model.sheet = .copyWorkout }
                if model.selectedDay?.loose == false {
                    HealthActionRow(glyph: HealthGlyph.minusCircle, title: T.workoutsRemoveFromPlan, meta: T.workoutsRemoveFromPlanMeta) { model.askRemoveFromPlan() }
                }
                HealthActionRow(glyph: HealthGlyph.trash, title: T.workoutsDeleteWorkout, danger: true) { model.sheet = .deleteWorkout }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, 6)  // .tp-sheet-list alinhada ao cabeçalho, gap 16 da folha
        }
    }

    private func copyFromSheet(_ sources: [TrainingModel.PlanSource]) -> some View {
        MfpContainedSheet(T.workoutsCopyFromFamily, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(spacing: MfpSpace.s2) {
                ForEach(sources) { src in
                    Button { Task { await model.copy(from: src) } } label: {
                        // `mfp-list-item` em cartão: avatar, plano e de quem é.
                        HStack(spacing: MfpSpace.s3) {
                            MfpAvatar(src.member.name, tone: src.member.avatarTone, size: .medium)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(src.plan.name).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(MfpColor.textPrimary)
                                Text(src.member.name).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .padding(.horizontal, 15).padding(.vertical, 11)
                        .frame(minHeight: 64)
                        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
                        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault, lineWidth: 1) }
                        .contentShape(.rect)
                        .accessibilityElement(children: .combine)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, 6)  // .tp-sheet-list: alinhada ao cabeçalho, como as outras folhas
        }
    }

    private func swapSheet(_ item: WorkoutItem, _ list: [Exercise]) -> some View {
        let muscles = Fmt.list(item.exercise.primary.map { MuscleNames.name($0).lowercased(with: Fmt.locale) })
        return MfpContainedSheet(T.workoutsSwapSheetTitle(item.exercise.name(Fmt.language)), closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                // .mfp-sheet__body: 15/1.5.
                Text(T.workoutsSwapHelp).font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.5, size: 15).fixedSize(horizontal: false, vertical: true)
                    .padding(.top, MfpSpace.s2)
                Text(T.exercisesSameMuscles(muscles).uppercased(with: Fmt.locale))
                    .font(MfpFont.sans(12, .caption, .bold)).tracking(0.96).foregroundStyle(MfpColor.textSecondary)
                VStack(spacing: 0) {
                    let shown = Array(list.prefix(3))
                    ForEach(Array(shown.enumerated()), id: \.element.id) { i, e in
                        Button { Task { await model.swap(itemId: item.id, to: e) } } label: {
                            MfpListItem(e.name(Fmt.language), meta: LibraryView.meta(e), divided: true) {
                                LibraryView.art(e, size: 44, icon: 24)
                            } trailing: {
                                if e.isFamily { MfpBadge(T.exercisesFamilyBadge, module: .saude) }
                            }
                            .overlay(alignment: .bottom) { if i < shown.count - 1 { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) } }
                            .contentShape(.rect)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .mfpDividedList()
                MfpButton(T.workoutsSearchOther, variant: .outline, glyph: HealthGlyph.search) {
                    model.sheet = nil
                    onOpenLibrary(.swap(position: model.selectedDay?.position ?? 0, itemId: item.id, exerciseId: item.exercise.id,
                                        inWorkout: model.selectedDay?.workout?.items.map(\.exercise.id) ?? []))
                }
            }
            .padding(.horizontal, MfpSpace.s5)
        }
    }

    private struct ConflictItem: Identifiable { let session: WorkoutSession; var id: String { session.id } }

    private var conflictBinding: Binding<ConflictItem?> {
        Binding(get: { if case .conflict(let s, _)? = model.sheet { ConflictItem(session: s) } else { nil } },
                set: { if $0 == nil { model.sheet = nil } })
    }

    private var copyBinding: Binding<Bool> {
        Binding(get: { model.sheet == .copy || model.sheet == .copyWorkout }, set: { if !$0 { model.sheet = nil } })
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

    var copyDialog: some View {
        let targets = model.copyTargets
        let workout = model.sheet == .copyWorkout ? model.selectedDay?.workout : nil
        return MfpDialog(T.workoutsCopyTitle(workout?.name ?? model.data?.plan?.name ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.sheet = nil },
            MfpDialogAction(T.workoutsCopy, variant: .primary) {
                if let t = targets.first(where: { $0.id == (copyTarget ?? targets.first?.id) }) {
                    Task { if workout != nil { await model.copyWorkout(to: t) } else { await model.copyPlan(to: t) } }
                }
            },
        ], onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                MfpDialogBody(T.workoutsCopyBody)
                // Destinos como cartões de escolha do Checkbox com semântica de rádio, como Objetivos `criarTipo` (DIV-066).
                VStack(spacing: 10) {
                    ForEach(targets) { m in
                        MfpCheckbox(m.name, isOn: Binding(get: { (copyTarget ?? targets.first?.id) == m.id }, set: { if $0 { copyTarget = m.id } }),
                                    description: T.healthJoinDot(m.isDependent ? T.workoutsCopyRoleDependent : T.workoutsCopyRoleAdult,
                                                                 m.isDependent ? T.workoutsCopyBlankWeights : T.workoutsCopyReplacesPlan),
                                    card: true)
                    }
                }
            }
        }
    }

    private func show(_ flash: WorkoutsFlash?) {
        guard let flash else { return }
        // Entra já no lugar (sem a transição de baixo): a mensagem é o resultado da ação que acabou de acontecer.
        var quiet = Transaction()
        quiet.disablesAnimations = true
        withTransaction(quiet) { Self.present(flash, on: snackbar, model: model) }
    }

    private static func present(_ flash: WorkoutsFlash, on snackbar: MfpSnackbarCenter, model: TrainingModel) {
        switch flash {
        case .removed(let name, let day):
            snackbar.show(MfpSnackbarMessage(T.workoutsRemoved(name, T.workoutsDayN(day)), actionLabel: T.commonUndo)) {
                Task { await model.undoRemove() }
            }
        case .copied(let member): snackbar.show(MfpSnackbarMessage(T.workoutsWorkoutPlanCopied(member)))
        case .saved(let n, let name):
            if let n, let name { snackbar.show(MfpSnackbarMessage(T.summarySaved(T.workoutsDayWithName(n, name)))) }
        case .savedWorkoutChanged: snackbar.show(MfpSnackbarMessage("\(T.summarySavedPlain) \(T.summaryWorkoutChanged)"))
        case .logged(let name, let at, let next):
            let when = Fmt.lastDone(at, now: model.useCases.now) ?? ""
            snackbar.show(MfpSnackbarMessage(next.map { T.workoutsLoggedNext(name, when, T.workoutsDayN($0)) } ?? T.workoutsLogged(name, when)))
        case .setRemoved: return
        case .removedFromPlan(let name): snackbar.show(MfpSnackbarMessage(T.workoutsRemovedFromPlan(name)))
        case .archived(let name): snackbar.show(MfpSnackbarMessage(T.workoutsArchived(name)))
        case .notSaved: snackbar.show(MfpSnackbarMessage(T.workoutsSaveFailed, error: true))
        case .needsExercise: snackbar.show(MfpSnackbarMessage(T.workoutsNeedOneExercise, error: true))
        case .failed: snackbar.show(MfpSnackbarMessage(T.commonNetwork, error: true))
        }
    }
}

/// What is typed in the sets sheet until "Pronto" (RF-SAU-TREINO-011).
@Observable @MainActor
final class SetsDraft {
    let item: WorkoutItem
    var loads: [String]
    var reps: [String]
    var rest: String
    var applyForward = false
    /// "Pronto" was tapped with a time that cannot be read: the sheet stays open and says so (RN-SAU-EXECUCAO-017).
    private(set) var timeRefused = false
    private let initial: (loads: [String], reps: [String], rest: String)

    init(_ item: WorkoutItem) {
        self.item = item
        initial = (item.sets.map { $0.loadKg.map(Fmt.loadField) ?? "" },
                   item.sets.map { s in s.durationSeconds.map(Fmt.setTime) ?? s.reps.map(String.init) ?? "" },
                   Fmt.clock(item.restSeconds))
        (loads, reps, rest) = initial
    }

    var hasLoad: Bool { item.exercise.logType.hasLoad }
    var timed: Bool { item.exercise.logType.hasDuration }
    /// Typed or chosen and not saved yet (the cells of the table are not `MfpField`).
    var changed: Bool { loads != initial.loads || reps != initial.reps || rest != initial.rest || applyForward }
    var restSeconds: Int { Fmt.seconds(rest) ?? item.restSeconds }

    var sets: [SetTarget] {
        loads.indices.map { i in
            let load = hasLoad ? Double(loads[i].replacingOccurrences(of: ",", with: ".")).map(Fmt.storedLoad) : nil
            return timed ? SetTarget(durationSeconds: Fmt.parseSetTime(reps[i]), loadKg: load) : SetTarget(reps: Int(reps[i]), loadKg: load)
        }
    }

    /// The sets to save, or nil with a typed time that is not one. An empty field is a set without a target, as it can come
    /// from the service.
    func finish() -> [SetTarget]? {
        timeRefused = timed && reps.contains { !$0.trimmingCharacters(in: .whitespaces).isEmpty && Fmt.parseSetTime($0) == nil }
        guard !timeRefused else { return nil }
        return applyForward ? WorkoutRules.applyLoadForward(sets, from: 0) : sets
    }

    func addSet() { loads.append(loads.last ?? ""); reps.append(reps.last ?? "") }
    func removeSet(_ i: Int) {
        guard loads.indices.contains(i) else { return }
        loads.remove(at: i); reps.remove(at: i)
    }

    /// The cell of a set. The field of a set just removed may still read or write it once: it finds nothing, instead of
    /// an index that no longer exists.
    func cell(_ column: ReferenceWritableKeyPath<SetsDraft, [String]>, _ i: Int) -> Binding<String> {
        Binding(get: { self[keyPath: column].indices.contains(i) ? self[keyPath: column][i] : "" },
                set: { if self[keyPath: column].indices.contains(i) { self[keyPath: column][i] = $0 } })
    }
}

/// Folha "Editar séries e descanso" (RF-SAU-TREINO-011, -015): alvo por série em campos (carga e repetições, ou
/// duração), "Aplicar às séries seguintes", descanso entre séries e a duração estimada do dia.
struct SetsSheet: View {
    let item: WorkoutItem
    let model: TrainingModel
    @State private var draft: SetsDraft
    @FocusState private var restFocused: Bool

    init(item: WorkoutItem, model: TrainingModel, draft: SetsDraft? = nil) {
        self.item = item; self.model = model
        _draft = State(initialValue: draft ?? SetsDraft(item))
    }

    private var estimate: String? {
        guard let w = model.selectedDay?.workout, let i = w.items.firstIndex(where: { $0.id == item.id }) else { return nil }
        var items = w.items
        items[i].sets = draft.sets
        items[i].restSeconds = draft.restSeconds
        // A duração informada à mão prevalece sobre a calculada (RN-SAU-TREINO-015).
        return T.workoutsEstimatedDuration(Fmt.duration(minutes: w.manualMinutes ?? WorkoutRules.estimatedMinutes(items)))
    }

    var body: some View {
        MfpContainedSheet(T.workoutsSetsTitle(item.exercise.name(Fmt.language)), closeLabel: T.commonClose, unsaved: draft.changed,
                          onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: 0) {
                HStack(spacing: MfpSpace.s3) {
                    Text(T.healthColSet).mfpSetColumn(40)
                    if draft.hasLoad { Text(T.healthColWeightUnit(Fmt.loadUnit)).frame(maxWidth: .infinity, alignment: .leading) }
                    Text(draft.timed ? T.summaryDuration : T.healthColReps).frame(maxWidth: .infinity, alignment: .leading)
                    Color.clear.frame(width: 44, height: 1)
                }
                .font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
                // O cabeçalho da folha do protótipo deixa mais respiro abaixo do título que o MfpContainedSheet.
                .padding(.horizontal, 16).padding(.top, 14.5).padding(.bottom, 10)
                ForEach(draft.loads.indices, id: \.self) { i in
                    HStack(spacing: MfpSpace.s3) {
                        Text("\(i + 1)").font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary).mfpSetColumn(40)
                        if draft.hasLoad { SetTargetField(text: draft.cell(\.loads, i), label: T.healthWeightOfSet(i + 1)) }
                        SetTargetField(text: draft.cell(\.reps, i), label: draft.timed ? T.sessionTimeOfSet(i + 1) : T.healthRepsOfSet(i + 1), time: draft.timed)
                        Button { draft.removeSet(i) } label: { MfpStrokeIcon(HealthGlyph.close, size: 20) }
                            .buttonStyle(.mfpIcon())
                            .frame(width: 44)
                            .accessibilityLabel(T.workoutsRemoveSet(i + 1))
                    }
                    // Sem série "atual": isso é estado da execução, não do alvo (DIV-075).
                    .padding(.horizontal, 16).frame(minHeight: 56)
                    .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
                }
                Button { draft.addSet() } label: {
                    HStack(spacing: MfpSpace.s2) { MfpStrokeIcon(HealthGlyph.plus, size: 20); Text(T.healthAddSet) }
                        .font(MfpFont.sans(15, .subheadline, .semibold)).foregroundStyle(MfpColor.actionPrimaryBg)
                        .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading)
                        .padding(.horizontal, 16)
                        .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
                        .contentShape(.rect)
                }
                .buttonStyle(.plain)
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    if draft.timeRefused {
                        Text(T.sessionTimeInvalid).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.dangerFg)
                    }
                    if draft.hasLoad && draft.loads.count > 1 {
                        MfpCheckbox(T.workoutsApplyToNext, isOn: $draft.applyForward,
                                    description: T.workoutsApplyToNextHelp(1, Fmt.list((2...draft.loads.count).map(String.init))))
                    }
                    VStack(alignment: .leading, spacing: 6) {
                        Text(T.workoutsRestBetweenSets).font(MfpFont.sans(13, .footnote, .bold)).foregroundStyle(MfpColor.textPrimary)
                        HStack(spacing: MfpSpace.s2) {
                            TextField("", text: $draft.rest).multilineTextAlignment(.trailing).monospacedDigit()
                                .focused($restFocused)
                                .accessibilityLabel(T.workoutsRestBetweenSets)
                            Text(T.healthUnitMinutes).foregroundStyle(MfpColor.textSecondary)
                        }
                        .font(MfpFont.sans(16, .body)).foregroundStyle(MfpColor.textPrimary)
                        .padding(.horizontal, 14).frame(minHeight: 48)
                        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
                        .overlay(RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.borderControl, lineWidth: 1))
                        .mfpAdvances($restFocused, numeric: false)
                        if let estimate { Text(estimate).font(MfpFont.sans(12, .caption)).foregroundStyle(MfpColor.textSecondary) }
                    }
                }
                // Coluna de 12 de vão com 20 nas laterais, 16 abaixo da tabela (o gap da .mfp-sheet).
                .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s4)
            }
        } actions: {
            MfpButton(T.commonDone) {
                guard let sets = draft.finish() else { return AccessibilityNotification.Announcement(T.sessionTimeInvalid).post() }
                Task { await model.saveSets(itemId: item.id, sets: sets, rest: draft.restSeconds) }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s3)
        }
    }
}

/// TreinosPlano · registrarFeito: date and time of now and the estimate, to change (RF-SAU-TREINO-007 C04, C05).
private struct LogDoneSheet: View {
    @MfpLargeTextOnPhone private var largeText
    let model: TrainingModel
    @State private var picking = false

    init(model: TrainingModel) { self.model = model }

    var body: some View {
        if let form = model.logDone {
            MfpContainedSheet(T.workoutsLogDoneTitle, closeLabel: T.commonClose, busy: form.saving, unsaved: form.changed, onDismiss: { model.sheet = nil }) {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    Text(summary(form)).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                        .mfpLineHeight(1.45, size: 14).fixedSize(horizontal: false, vertical: true)
                    // .tp-when: 3fr and 2fr, 8 apart.
                    (largeText ? AnyLayout(VStackLayout(alignment: .leading, spacing: MfpSpace.s4)) : AnyLayout(RatioColumns(ratio: 1.5, spacing: MfpSpace.s2))) {
                        MfpDateField(T.workoutsLogDoneDate, text: relative(form).map { T.healthJoinDot($0, Fmt.fieldDate(form.day)) } ?? Fmt.fieldDate(form.day),
                                     relative: relative(form), error: form.dayOk ? nil : T.workoutsLogDoneDateInvalid, isOpen: $picking)
                        MfpField(T.workoutsLogDoneTime, text: field(\.time), error: form.tried && !form.timeOk ? T.workoutsLogDoneTimeInvalid : nil, maxLength: 5)
                    }
                    if picking {
                        MfpCalendar(date: Binding(get: { form.day }, set: { model.logDone?.day = $0; picking = false }),
                                    in: QuickLogRules.oldest(form.now, calendar: Fmt.calendar)...form.now, timeZone: Fmt.timeZone)
                    }
                    MfpField(T.summaryDuration, text: field(\.minutes), help: T.workoutsLogDoneDurationHelp,
                             error: form.tried && !form.minutesOk ? T.workoutsLogDoneDurationInvalid(QuickLogRules.maxMinutes) : nil,
                             kind: .integer, unit: T.healthUnitMinutes, maxLength: 3)
                    // The snackbar of the screen stays behind the sheet, which is still open.
                    if form.failed {
                        Text(T.workoutsLogDoneFailed).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.dangerFg)
                            .fixedSize(horizontal: false, vertical: true)
                            .onAppear { AccessibilityNotification.Announcement(T.workoutsLogDoneFailed).post() }
                    }
                    MfpButton(T.workoutsLogDoneAction, busy: form.saving, large: true) { Task { await model.saveLogDone() } }
                }
                .padding(.horizontal, MfpSpace.s5).padding(.vertical, MfpSpace.s2)
            }
        }
    }

    private func field(_ key: WritableKeyPath<LogDoneForm, String>) -> Binding<String> {
        Binding(get: { model.logDone?[keyPath: key] ?? "" }, set: { model.logDone?[keyPath: key] = $0 })
    }

    private func relative(_ form: LogDoneForm) -> String? {
        let cal = Fmt.calendar
        if cal.isDate(form.day, inSameDayAs: form.now) { return T.datePickerToday }
        guard let yesterday = cal.date(byAdding: .day, value: -1, to: form.now) else { return nil }
        return cal.isDate(form.day, inSameDayAs: yesterday) ? T.datePickerYesterday : nil
    }

    private func summary(_ form: LogDoneForm) -> String {
        let plan = model.data?.plan
        guard let done = PlanRules.positionDone(plan, workoutId: form.workout.id),
              let next = PlanRules.next(plan?.cycle ?? [], lastDone: done)?.position else { return T.workoutsLogDoneBody(form.workout.name) }
        return T.workoutsLogDoneBodyCycle(form.workout.name, T.workoutsDayN(done + 1), T.workoutsDayN(next + 1))
    }
}

/// Load, repetitions or time of a set, as the editable cell of MfpSetRow (`mfp-set-row__input`): 20 semibold, up to 96 pt.
private struct SetTargetField: View {
    @Binding var text: String
    let label: String
    /// A time needs the colon, which the decimal pad does not have.
    var time = false
    @FocusState private var focused: Bool

    var body: some View {
        TextField("", text: $text).decimalKeyboard(time: time)
            .focused($focused)
            .font(MfpFont.sans(20, .title3, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
            .padding(.horizontal, 8).frame(maxWidth: 96, minHeight: 40, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.sm))
            .overlay(RoundedRectangle(cornerRadius: MfpRadius.sm).strokeBorder(MfpColor.borderControl, lineWidth: 1.5))
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityLabel(label)
            .mfpKeptInView(focused)
            .mfpAdvances($focused, numeric: !time)
    }
}

/// "Por estrutura" or "Por dia da semana", and the line that explains the chosen one (RF-SAU-TREINO-010 C09).
struct PlanModelChoice: View {
    @MfpLargeTextOnPhone private var largeText
    @Binding var weekly: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            HStack(spacing: 2) {
                ForEach([false, true], id: \.self) { w in
                    let on = weekly == w
                    Button { weekly = w } label: {
                        Text(w ? T.workoutsPlanByWeekday : T.workoutsWorkoutPlanByStructure)
                            .font(MfpFont.sans(14, .subheadline, on ? .bold : .medium))
                            .foregroundStyle(on ? MfpColor.actionSecondaryFg : MfpColor.textSecondary)
                            .lineLimit(largeText ? 2 : 1).minimumScaleFactor(0.8)
                            .frame(maxWidth: .infinity, minHeight: 40)
                            .background(on ? MfpColor.actionSecondaryBg : .clear, in: .capsule)
                            .contentShape(.capsule)
                    }
                    .buttonStyle(.plain)
                    .accessibilityAddTraits(on ? [.isSelected, .isButton] : .isButton)
                }
            }
            .padding(4)
            .background(MfpColor.bgSubtle, in: .capsule)
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.workoutsWorkoutPlanModel)
            HealthHint(weekly ? T.workoutsModelWeeklyHelp : T.workoutsModelCycleHelp)
        }
    }
}

/// A linha (ou o superset) que segue a posição e começa o arrasto depois de tocar e segurar; sem efeito com um bloco só.
private struct DragItemModifier: ViewModifier {
    let order: DragOrder
    let index: Int
    let count: Int
    let enabled: Bool
    var ids: [String] = []
    let onMove: (Int, Int) -> Void
    var onHold: (String) -> Void = { _ in }

    func body(content: Content) -> some View {
        if enabled { content.dragItem(order, index: index, count: count, ids: ids, onMove: onMove, onHold: onHold) } else { content }
    }
}
