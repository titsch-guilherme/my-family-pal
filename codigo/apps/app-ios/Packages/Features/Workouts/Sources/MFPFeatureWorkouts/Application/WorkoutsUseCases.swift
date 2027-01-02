import Foundation
import MFPCommon

/// Uma posição do plano na visão geral (RF-SAU-TREINO-010).
public struct PlanDay: Sendable, Equatable, Identifiable {
    public let position: Int
    public let workout: Workout?
    public let isNext: Bool
    public let isSuggestedRest: Bool
    public let isLast: Bool
    /// Plano semanal: o dia da semana, o horário ("18:00") e em quantos dias a partir de hoje vem (no próximo).
    public var weekday: Weekday? = nil
    public var time: String? = nil
    public var inDays: Int? = nil
    /// Treino fora do plano (DEC-192): a posição vem depois dos dias do plano e não é um "Dia N".
    public var loose: Bool = false
    public var id: Int { position }
    public var isRest: Bool { workout == nil }
}

/// Tudo o que a aba Treinos mostra para um membro.
public struct TrainingOverview: Sendable, Equatable {
    public let member: HealthMember
    public let members: [HealthMember]
    public let viewer: Viewer
    public let plan: WorkoutPlan?
    public let days: [PlanDay]
    public let workouts: [Workout]
    /// "Treinos livres": the workouts outside the active plan (all of them without a plan), the last done first.
    public let others: [Workout]
    public let next: PlanDay?
    public let ongoing: WorkoutSession?
    public var isEmpty: Bool { workouts.isEmpty && plan == nil }
    /// "montado por …": the team or another member. Nil when the member built it, or when the author left the family and
    /// only the id is known.
    public var planAuthor: String? {
        guard let by = plan?.createdBy, by != member.id else { return nil }
        return by == WorkoutPlan.teamAuthor ? by : members.first { $0.id == by }?.name
    }
    /// Os treinos fora do plano como dias soltos, numerados depois dos dias do plano (DEC-192).
    public var looseDays: [PlanDay] {
        others.enumerated().map { i, w in PlanDay(position: days.count + i, workout: w, isNext: false, isSuggestedRest: false, isLast: false, loose: true) }
    }
    /// O dia do plano ou o treino solto na posição.
    public func day(at position: Int) -> PlanDay? { days.first { $0.position == position } ?? looseDays.first { $0.position == position } }

    /// The days of a plan by structure, with the next one and the suggested rests (RN-SAU-TREINO-010).
    static func cycleDays(_ plan: WorkoutPlan, workouts: [Workout]) -> [PlanDay] {
        let n = PlanRules.next(plan.cycle, lastDone: plan.lastDonePosition)
        return plan.cycle.enumerated().map { i, slot in
            PlanDay(position: i, workout: slot.workoutId.flatMap { id in workouts.first { $0.id == id } }, isNext: n?.position == i,
                    isSuggestedRest: n?.suggestedRests.contains(i) ?? false, isLast: i == plan.cycle.count - 1)
        }
    }

    /// The same overview with the days of the cycle in the order of `plan`: what the person just did, before the reading side
    /// of the service has it.
    func reordered(_ plan: WorkoutPlan) -> TrainingOverview {
        let days = Self.cycleDays(plan, workouts: workouts)
        return TrainingOverview(member: member, members: members, viewer: viewer, plan: plan, days: days, workouts: workouts, others: others,
                                next: days.first(where: \.isNext), ongoing: ongoing)
    }

    /// The same overview with the session kept on this device now.
    func with(ongoing: WorkoutSession?) -> TrainingOverview {
        TrainingOverview(member: member, members: members, viewer: viewer, plan: plan, days: days, workouts: workouts, others: others, next: next,
                         ongoing: ongoing)
    }

    /// A mesma visão com o treino trocado onde ele aparece (lista, dias do plano, soltos e próximo). Serve para mostrar o
    /// que a pessoa acabou de salvar enquanto o lado de leitura do serviço ainda devolve a versão anterior (DIV-219).
    public func replacing(_ w: Workout) -> TrainingOverview {
        func swap(_ x: Workout) -> Workout { x.id == w.id ? w : x }
        func swapDay(_ d: PlanDay) -> PlanDay {
            guard d.workout?.id == w.id else { return d }
            var out = PlanDay(position: d.position, workout: w, isNext: d.isNext, isSuggestedRest: d.isSuggestedRest, isLast: d.isLast)
            out.weekday = d.weekday; out.time = d.time; out.inDays = d.inDays; out.loose = d.loose
            return out
        }
        return TrainingOverview(member: member, members: members, viewer: viewer, plan: plan, days: days.map(swapDay),
                                workouts: workouts.map(swap), others: others.map(swap), next: next.map(swapDay), ongoing: ongoing)
    }
}

/// Sessões salvas ou descartadas neste aparelho: uma gravação atrasada não as reabre.
actor ClosedSessions {
    private var ids: Set<String> = []
    func add(_ id: String) { ids.insert(id) }
    func contains(_ id: String) -> Bool { ids.contains(id) }
}

/// Casos de uso do módulo Treinos (uma intenção por método).
public struct WorkoutsUseCases: Sendable {
    public let gateway: any WorkoutsGateway
    public let store: any SessionStore
    public let alerts: any RestAlerts
    public let clock: any MFPClock
    public let ids: any IDGenerator
    private let currentUser: @Sendable () async -> String?
    private let closed = ClosedSessions()
    /// A session on this device started, changed or ended.
    public let sessionChanges = SessionChanges()
    /// `currentUser`: the signed-in user; the upload queue is kept per user, so another account on the device never sends it.
    public init(gateway: any WorkoutsGateway, store: any SessionStore, alerts: any RestAlerts, clock: any MFPClock, ids: any IDGenerator,
                currentUser: @escaping @Sendable () async -> String? = { nil }) {
        self.currentUser = currentUser
        self.gateway = gateway; self.store = store; self.alerts = alerts; self.clock = clock; self.ids = ids
    }

    public var now: Date { clock.now }

    // MARK: Biblioteca (RF-SAU-EXERCICIO-001 a -006)

    public func search(_ query: String, filter: ExerciseRules.Filter, language: AppLanguage, memberId: String) async throws -> [Exercise] {
        // Nesta ordem: a lista do membro já traz a biblioteca inteira, e o gateway a reaproveita em vez de baixar duas vezes.
        let recent = try await gateway.recentExerciseIds(memberId: memberId)
        return ExerciseRules.search(try await gateway.exercises(), query: query, filter: filter, language: language, recent: recent)
    }

    public func exercise(_ id: String) async throws -> Exercise {
        guard let e = try await gateway.exercises().first(where: { $0.id == id }) else { throw WorkoutsError(.notFound) }
        return e
    }

    public func swapSuggestions(for exercise: Exercise, excluding: Set<String> = [], language: AppLanguage) async throws -> [Exercise] {
        ExerciseRules.swapSuggestions(for: exercise, in: try await gateway.exercises(), excluding: excluding, language: language)
    }

    public func newId() -> String { ids.uuid() }

    /// Cria o personalizado da família (RF-SAU-EXERCICIO-003); nada é salvo sem nome ou tipo de registro.
    /// `id` is the idempotency key: sent again with the same one, the exercise is created only once (DIV-2119).
    public func createCustomExercise(id: String? = nil, name: String, primary: [MuscleGroup], secondary: [MuscleGroup] = [], equipment: Equipment,
                                     logType: LogType?, stopwatch: Bool? = nil, createdBy: String) async throws -> Exercise {
        let errors = ExerciseRules.validate(name: name, logType: logType, primary: primary, secondary: secondary)
        guard errors.isEmpty, let logType else { throw WorkoutsError(.validation, errors.first.map { "\($0)" }) }
        let e = Exercise(id: id ?? ids.uuid(), names: .init(name.trimmingCharacters(in: .whitespacesAndNewlines)), primary: primary,
                         secondary: secondary, equipment: equipment, logType: logType, origin: .family, createdBy: createdBy,
                         stopwatch: stopwatch)
        return try await gateway.createCustomExercise(e)
    }

    /// "Duplicar como exercício da família" (RF-SAU-EXERCICIO-004 C03).
    public func duplicateAsFamily(_ base: Exercise, id: String? = nil, language: AppLanguage, createdBy: String) async throws -> Exercise {
        var e = base
        e = Exercise(id: id ?? ids.uuid(), names: .init(base.name(language)), primary: e.primary, secondary: e.secondary, equipment: e.equipment,
                     logType: e.logType, origin: .family, steps: .init(base.steps(language)), createdBy: createdBy,
                     stopwatch: e.stopwatch)
        try Self.check(e)
        return try await gateway.createCustomExercise(e)
    }

    /// Saves the exercise as the form left it (RF-SAU-EXERCICIO-004 C01).
    public func updateCustomExercise(_ e: Exercise, viewer: Viewer) async throws {
        guard ExerciseRules.canEdit(e, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        try Self.check(e)
        try await gateway.updateCustomExercise(e)
    }

    private static func check(_ e: Exercise) throws {
        let errors = ExerciseRules.validate(name: e.names.pt, logType: e.logType, primary: e.primary, secondary: e.secondary)
        guard errors.isEmpty else { throw WorkoutsError(.validation, errors.first.map { "\($0)" }) }
    }

    /// Quantos treinos perdem o exercício ao excluir (a confirmação simples diz o número).
    public func deletionImpact(_ e: Exercise) async throws -> Int { try await gateway.workoutsUsing(exerciseId: e.id) }

    public func deleteCustomExercise(_ e: Exercise, viewer: Viewer) async throws {
        guard ExerciseRules.canDelete(e, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        // Asked again after a lost answer, it is already gone.
        do { try await gateway.deleteCustomExercise(id: e.id) } catch let error as WorkoutsError where error.kind == .notFound {}
    }

    /// Adds, changes or takes away (nil) the family's video (RF-SAU-EXERCICIO-007 C01, C03, C05).
    public func setVideo(exerciseId: String, link: String?, viewer: Viewer) async throws -> ExerciseVideo? {
        guard viewer.isAdult else { throw WorkoutsError(.forbidden) }
        guard let link else { return try await gateway.setVideo(exerciseId: exerciseId, url: nil) }
        guard let url = VideoLink.normalize(link) else { throw WorkoutsError(.validation) }
        return try await gateway.setVideo(exerciseId: exerciseId, url: url)
    }

    /// Histórico do membro no exercício (RF-SAU-EXERCICIO-005): outro adulto vê; dependente com conta vê só o próprio.
    public func history(of member: HealthMember, exerciseId: String, viewer: Viewer) async throws -> [ExerciseHistoryEntry] {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        return try await gateway.history(memberId: member.id, exerciseId: exerciseId).sorted { $0.date > $1.date }
    }

    // MARK: Treinos e plano (RF-SAU-TREINO-001 a -016)

    /// `calendar`: fuso do membro, para o dia da semana do plano semanal.
    public func overview(memberId: String?, calendar: Calendar = .current) async throws -> TrainingOverview {
        // The viewer comes first: everything else is of the family just read. The rest goes together (DIV-2931); for someone
        // who is not among the members, the service refuses the other two, and nothing of them is used.
        let viewer = try await gateway.viewer()
        let id = memberId ?? viewer.memberId
        async let membersTask = gateway.members()
        async let workoutsTask = gateway.workouts(memberId: id)
        async let planTask = gateway.plan(memberId: id)
        let members = WorkoutAccess.visibleMembers(try await membersTask, viewer: viewer)
        guard let member = members.first(where: { $0.id == id }) else { throw WorkoutsError(.forbidden) }
        let workouts = try await workoutsTask
        let plan = try await planTask
        var days: [PlanDay] = []
        var next: PlanDay?
        if let plan, plan.isCycle {
            days = TrainingOverview.cycleDays(plan, workouts: workouts)
            next = days.first(where: \.isNext)
        }
        if let plan, case .weekly(let slots) = plan.model {
            // Semanal: segunda a domingo; o próximo é o primeiro dia com treino a partir de agora.
            let cal = calendar
            let upcoming = PlanRules.nextWeekly(slots, now: now, calendar: cal)
            let inDays = upcoming.map { cal.dateComponents([.day], from: cal.startOfDay(for: now), to: cal.startOfDay(for: $0.date)).day ?? 0 }
            for (i, wd) in Weekday.allCases.enumerated() {
                let slot = slots[wd]
                let w = slot?.workoutId.flatMap { wid in workouts.first { $0.id == wid } }
                let isNext = upcoming?.weekday == wd && w != nil
                let day = PlanDay(position: i, workout: w, isNext: isNext, isSuggestedRest: false, isLast: false,
                                  weekday: wd, time: slot?.time, inDays: isNext ? inDays : nil)
                if isNext { next = day }
                days.append(day)
            }
        }
        let inPlan = Set((plan?.cycle.compactMap(\.workoutId) ?? []) + (plan.map(PlanRules.weeklyWorkoutIds) ?? []))
        let ongoing = await store.load(memberId: id)
        return TrainingOverview(member: member, members: members, viewer: viewer, plan: plan, days: days, workouts: workouts,
                                others: FreeWorkout.recentFirst(workouts.filter { !inPlan.contains($0.id) }) { $0.lastSessionAt }, next: next,
                                ongoing: ongoing?.state == .inProgress ? ongoing : nil)
    }

    public func summaries(memberId: String) async throws -> [WorkoutSummary] {
        let plan = try await gateway.plan(memberId: memberId)
        let inPlan = Set(plan?.cycle.compactMap(\.workoutId) ?? [])
        return try await gateway.workouts(memberId: memberId).map {
            WorkoutSummary(id: $0.id, name: $0.name, exerciseCount: $0.exerciseCount, estimatedMinutes: $0.estimatedMinutes,
                           lastSessionAt: $0.lastSessionAt, inActivePlan: inPlan.contains($0.id), focus: WorkoutRules.focus($0.items))
        }
    }

    /// Cria um treino (RF-SAU-TREINO-003): recusa sem exercício; dependente com conta só para o próprio perfil. It goes to
    /// its `placement` of the active plan; with `newPlan` (a name) it is the first workout of a new plan: a cycle of one day,
    /// or the week with that day (RF-SAU-TREINO-010).
    /// `id` is the idempotency key: sent again with the same one and the same content, the workout is created only once (DIV-2155).
    /// `planMayExist`: an earlier attempt sent the new plan and had no answer, so the workout may be in it and is not taken away.
    /// `onPlanFailure` says what became of the workout when its new plan failed.
    public func createWorkout(id: String? = nil, name: String, items: [WorkoutItem], for member: HealthMember, viewer: Viewer, manualMinutes: Int? = nil,
                              placement: PlanPlacement? = nil, newPlan: String? = nil, planMayExist: Bool = false,
                              onPlanFailure: @MainActor (NewPlanFailure) -> Void = { _ in }) async throws -> Workout {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        let errors = WorkoutRules.validate(name: name, items: items)
        guard errors.isEmpty else { throw WorkoutsError(.validation, "\(errors[0])") }
        var w = Workout(id: id ?? ids.uuid(), memberId: member.id, name: name.trimmingCharacters(in: .whitespacesAndNewlines), manualMinutes: manualMinutes,
                        items: items, createdBy: member.id == viewer.memberId ? nil : viewer.memberId)
        w.id = try await gateway.createWorkout(w, placement: newPlan == nil ? placement : nil)
        if let newPlan {
            let model: PlanModel = if case .weekday(let day)? = placement { .weekly(PlanRules.weekly([day: w.id])) } else { .cycle([.workout(w.id)]) }
            do { try await createPlan(name: newPlan, model: model, member: member, viewer: viewer) } catch {
                // Without an answer, the plan may be there with the workout: trying again sends both with the same keys. Refused,
                // trying again makes the workout again: the one without its plan does not stay behind.
                if (error as? WorkoutsError)?.kind == .network {
                    await onPlanFailure(.unanswered)
                } else if !planMayExist, await isGone(w.id) {
                    await onPlanFailure(.undone)
                }
                throw error
            }
        }
        return w
    }

    /// Takes away the workout whose new plan was refused. When that fails too, the workout stays, to be used by the next attempt.
    private func isGone(_ workoutId: String) async -> Bool {
        do { try await gateway.deleteWorkout(id: workoutId) } catch { return (error as? WorkoutsError)?.kind == .notFound }
        return true
    }

    /// What became of a new workout whose new plan failed.
    public enum NewPlanFailure: Sendable {
        /// The plan was refused and the workout was taken away: its key is of a workout that is gone.
        case undone
        /// The plan had no answer: it may exist, with the workout in it.
        case unanswered
    }

    /// Salva alterações do treino (RF-SAU-TREINO-004, -011 a -015); sessões registradas não mudam.
    /// Answers the version of what was saved (DIV-2349).
    @discardableResult
    public func updateWorkout(_ w: Workout, member: HealthMember, viewer: Viewer) async throws -> Int? {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        guard !w.items.isEmpty else { throw WorkoutsError(.validation, Self.noExercises) }
        guard WorkoutRules.validate(name: w.name, items: w.items).isEmpty else { throw WorkoutsError(.validation) }
        return try await gateway.saveWorkout(w).version
    }

    /// Excluir o treino tira-o do plano e mantém as sessões (RF-SAU-TREINO-005).
    public func deleteWorkout(_ w: Workout, member: HealthMember, viewer: Viewer) async throws {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        try await Self.gone { try await gateway.deleteWorkout(id: w.id) }
    }

    /// Asked again after a lost answer, it is already gone: that is what the person wanted (DIV-2183).
    private static func gone(_ command: () async throws -> Void) async throws {
        do { try await command() } catch let error as WorkoutsError where error.kind == .notFound {}
    }

    public func deletePlan(id: String) async throws { try await Self.gone { try await gateway.deletePlan(id: id) } }

    /// As `deletePlan`: the service refuses a plan that is already among the saved ones.
    public func archivePlan(id: String) async throws {
        do { try await gateway.archivePlan(id: id) } catch let error as WorkoutsError where error.code == "plan-not-active" {}
    }

    public func savePlan(_ p: WorkoutPlan, member: HealthMember, viewer: Viewer) async throws {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        try Self.check(p)
        try await gateway.savePlan(p)
    }

    /// A plan has a name and at least one workout (RN-SAU-TREINO-005, -010).
    private static func check(_ p: WorkoutPlan) throws {
        let ok = p.isCycle ? PlanRules.validate(name: p.name, cycle: p.cycle).isEmpty : NewWorkouts.validName(p.name) && !PlanRules.weeklyWorkoutIds(p).isEmpty
        guard ok else { throw WorkoutsError(.validation) }
    }

    /// "Criar plano de treino" (RF-SAU-TREINO-006, -010): it becomes the active one.
    @discardableResult
    public func createPlan(name: String, model: PlanModel, member: HealthMember, viewer: Viewer) async throws -> String {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        let p = WorkoutPlan(id: ids.uuid(), memberId: member.id, name: name.trimmingCharacters(in: .whitespacesAndNewlines), model: model,
                            createdBy: member.id == viewer.memberId ? nil : viewer.memberId)
        try Self.check(p)
        return try await gateway.createPlan(p)
    }

    /// One more day at the end of the cycle: "Usar um treino que já existe" or "Adicionar folga".
    public func append(_ slot: CycleSlot, to plan: WorkoutPlan, member: HealthMember, viewer: Viewer) async throws {
        var p = plan
        p.model = .cycle(plan.cycle + [slot])
        try await savePlan(p, member: member, viewer: viewer)
    }

    // MARK: Fora do plano e planos guardados (RF-SAU-TREINO-017, -018)

    /// Refusals of the service that the screens answer (`codigo/contratos/health`).
    public static let planNeedsAWorkout = "plan-needs-a-workout"
    /// A workout has at least one exercise (RN-SAU-TREINO-004).
    public static let noExercises = "noExercises"
    public static let placeRefused: Set<String> = ["plan-placement-invalid", "plan-cycle-full"]

    public func removeFromPlan(_ plan: WorkoutPlan, position: Int, member: HealthMember, viewer: Viewer) async throws {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        guard PlanRules.removingDay(position, from: plan) != nil else { throw WorkoutsError(.validation, Self.planNeedsAWorkout) }
        try await gateway.removeFromPlan(plan, position: position)
    }

    /// "Copiar para…" (RF-SAU-TREINO-016): só para destinos permitidos.
    @discardableResult
    public func copyPlan(_ p: WorkoutPlan, to target: HealthMember, viewer: Viewer, members: [HealthMember]) async throws -> WorkoutCopy {
        guard WorkoutAccess.copyTargets(members, viewer: viewer, source: p.memberId).contains(target) else { throw WorkoutsError(.forbidden) }
        return try await gateway.copyPlan(p.id, to: target.id)
    }

    @discardableResult
    public func copyWorkout(_ w: Workout, to target: HealthMember, viewer: Viewer, members: [HealthMember]) async throws -> WorkoutCopy {
        guard WorkoutAccess.copyTargets(members, viewer: viewer, source: w.memberId).contains(target) else { throw WorkoutsError(.forbidden) }
        return try await gateway.copyWorkout(w.id, to: target.id)
    }

    /// "Registrar como feito" (RF-SAU-TREINO-007 C04, C05): the session without sets, up to now and at most 30 days back
    /// in the calendar of this device.
    public func logDone(_ w: Workout, sessionId: String, at: Date, minutes: Int?, member: HealthMember, viewer: Viewer, calendar: Calendar) async throws {
        // Theo logs his own workouts, too (C03).
        guard member.id == w.memberId, WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        guard at <= now, QuickLogRules.validDay(at, now: now, calendar: calendar),
              minutes.map({ (1...QuickLogRules.maxMinutes).contains($0) }) ?? true else { throw WorkoutsError(.validation) }
        try await gateway.logSession(QuickLog(sessionId: sessionId, memberId: w.memberId, workoutId: w.id, performedAt: at, durationMinutes: minutes))
    }

    // MARK: Execução (RF-SAU-EXECUCAO-001 a -010)

    /// Sessão em andamento do membro guardada no aparelho (para "Continuar a sessão" ou retomar).
    public func ongoing(memberId: String) async -> WorkoutSession? {
        let s = await store.load(memberId: memberId)
        return s?.state == .inProgress ? s : nil
    }

    /// A sessão para continuar quando a família não pode ser lida (sem rede depois de reabrir o app): a da própria pessoa
    /// ou, sem ela, a última em que mexeu, de um membro cujo nome ficou com a sessão. O que está no aparelho basta para
    /// continuar e concluir (RN-SAU-EXECUCAO-010).
    public func ongoingOnDevice() async -> WorkoutSession? {
        let open = await store.open().filter { $0.state == .inProgress }
        return open.first { $0.memberId == $0.recordedBy }
            ?? open.filter { $0.member != nil }.max { $0.lastActivityAt < $1.lastActivityAt }
    }

    /// The open session of whoever is using the app, kept on this device: no network, and never the one of another member.
    public func ownOnDevice() async -> WorkoutSession? {
        await store.open().first { $0.state == .inProgress && $0.memberId == $0.recordedBy }
    }

    /// Sair da conta apaga as sessões em andamento do aparelho (ADR-0038, item 3): sem isto, `ongoingOnDevice` mostraria o
    /// treino de quem saiu à próxima conta. A fila de envio fica.
    public func signedOut() async {
        for s in await store.open() { await ended(s) }
        await gateway.signedOut()
    }

    /// The gateway keeps the family of the viewer while the app runs; another family starts from a new read (DIV-1998).
    public func leftFamily() async { await gateway.signedOut() }

    /// Conta bloqueada (RN-IDF-AUTH-015): nada da família fica no aparelho, nem a fila de envio.
    public func accountBlocked() async {
        await signedOut()
        for s in await store.pendingUploads() { await store.removeUpload(id: s.id) }
        // A Live Activity e o aviso do descanso citam o treino e o exercício: saem mesmo sem sessão guardada.
        await alerts.sessionEnded()
    }

    /// Inicia a sessão (RF-SAU-EXECUCAO-001): de um treino ou livre; recusa se já há uma em andamento do mesmo membro.
    /// O histórico não é esperado: chega depois, com a sessão já na tela (`history(for:)`).
    public func start(workout: Workout?, member: HealthMember, viewer: Viewer, freeName: String, replacing: Bool = false) async throws -> WorkoutSession {
        guard WorkoutAccess.canManage(member, viewer: viewer) else { throw WorkoutsError(.forbidden) }
        if let existing = await ongoing(memberId: member.id) {
            guard replacing else { throw WorkoutsError(.conflict, existing.id) }
            await store.removeUpload(id: existing.id)
            await closed.add(existing.id)
            await store.clear(memberId: member.id)
        }
        var s = SessionRules.start(id: ids.uuid(), workout: workout, memberId: member.id, recordedBy: viewer.memberId, at: now,
                                   freeName: freeName, history: [:])
        s.member = .init(name: member.name, dependent: member.isDependent)
        await store.save(s)
        sessionChanges.send()
        return s
    }

    /// O treino antes de começar (RF-SAU-EXECUCAO-001 C05): as séries e os alvos, sem guardar nada no aparelho.
    public func preview(_ workout: Workout, member: HealthMember, viewer: Viewer, exercise: Int) -> WorkoutSession {
        var s = SessionRules.start(id: "preview-\(workout.id)", workout: workout, memberId: member.id, recordedBy: viewer.memberId, at: now,
                                   freeName: "", history: [:])
        s.member = .init(name: member.name, dependent: member.isDependent)
        SessionRules.go(&s, to: exercise)
        return s
    }

    /// Guarda a sessão no aparelho a cada mudança (RN-SAU-EXECUCAO-010) e atualiza a Live Activity.
    public func persist(_ s: WorkoutSession, language: AppLanguage) async {
        guard await !closed.contains(s.id) else { return }
        await store.save(s)
        sessionChanges.send()
        await alerts.sessionChanged(s, language: language)
    }

    /// Histórico de um exercício da sessão; `nil` quando não deu para ler (tenta de novo depois).
    public func history(for s: WorkoutSession, exerciseId: String) async -> [ExerciseHistoryEntry]? {
        (try? await gateway.history(memberId: s.memberId, exerciseId: exerciseId))?.filter { $0.sessionId != s.id }
    }

    /// Os itens do treino da sessão como estão agora; `nil` no treino livre ou sem rede.
    public func workoutItems(of s: WorkoutSession) async -> [WorkoutItem]? {
        guard let id = s.workoutId else { return nil }
        return (try? await gateway.workouts(memberId: s.memberId))?.first { $0.id == id }?.items
    }

    /// `savedWorkoutChanged`: the session was saved, but the workout changed after it started and kept its own version, though
    /// an option to update it was marked (RF-SAU-EXECUCAO-008 C07).
    public enum SaveResult: Sendable, Equatable { case saved, savedWorkoutChanged, savedOffline }

    /// Salva a sessão (RF-SAU-EXECUCAO-008): exige ao menos uma série feita; sem rede, fica "Não sincronizada" no
    /// aparelho e é enviada depois sem duplicar (RF-SAU-EXECUCAO-009). A sessão entra na fila antes do envio e só sai
    /// do aparelho depois dele (cr01 SAU-002): se o serviço recusar, ela continua aberta para tentar de novo ou descartar.
    public func save(_ s: WorkoutSession, options: SaveOptions = .init()) async throws -> SaveResult {
        guard s.canSave else { throw WorkoutsError(.validation, "no-sets") }
        var done = s
        done.state = .completed
        done.endedAt = done.endedAt ?? now
        done.rest = nil
        done.synced = false
        done.pendingOptions = options
        done.savedBy = await currentUser()
        await store.enqueueUpload(done)
        do {
            let finish = try await gateway.finishSession(done, options: options)
            await store.removeUpload(id: done.id)
            await ended(s)
            return Self.keptItsVersion(s, options, finish) ? .savedWorkoutChanged : .saved
        } catch let e as WorkoutsError where e.kind == .network {
            await ended(s)
            return .savedOffline
        } catch {
            await store.removeUpload(id: done.id)
            throw error
        }
    }

    private static func keptItsVersion(_ s: WorkoutSession, _ options: SaveOptions, _ finish: SessionFinish) -> Bool {
        s.workoutId != nil && (options.updateWorkout || options.useTodayLoads) && finish.workoutUpdated == false
    }

    /// The person still has to know that the workout was not updated: Treinos tells when it is on screen.
    public func leaveNotUpdatedNotice() async {
        await store.leaveNotUpdatedNotice(user: await currentUser())
        sessionChanges.send()
    }
    public func takeNotUpdatedNotice() async -> Bool { await store.takeNotUpdatedNotice(user: await currentUser()) }

    private func ended(_ s: WorkoutSession) async {
        await closed.add(s.id)
        await store.clear(memberId: s.memberId)
        sessionChanges.send()
        await alerts.sessionEnded()
    }

    /// Reenvia o que ficou sem rede (idempotente por sessão). Sai da fila o que foi aceito e o que o serviço recusou
    /// por regra; falha de rede, do serviço ou concorrência fica para a próxima vez. Cada conta envia só o que salvou
    /// (DEC-445); o que uma versão anterior deixou sem dono vai com quem estiver na conta.
    public func syncPending() async {
        let user = await currentUser()
        for s in await store.pendingUploads() where s.savedBy == nil || s.savedBy == user {
            // The app closed while saving and the person went on with the session: this copy is old, and the service keeps
            // the first version it receives. The open session is the one to save.
            if let open = await ongoing(memberId: s.memberId), open.id == s.id, open.lastActivityAt > s.lastActivityAt {
                await store.removeUpload(id: s.id)
                continue
            }
            do {
                let options = s.pendingOptions ?? .init()
                let finish = try await gateway.finishSession(s, options: options)
                await store.removeUpload(id: s.id)
                if Self.keptItsVersion(s, options, finish) { await leaveNotUpdatedNotice() }
                // O app fechou entre enviar e receber a resposta: o serviço já tem o treino, então ele fecha aqui também.
                if await store.load(memberId: s.memberId)?.id == s.id { await ended(s) }
            } catch let e as WorkoutsError where e.kind == .network || (e.kind == .conflict && e.code == "concurrent-update") {
                continue
            } catch {
                await store.removeUpload(id: s.id)
            }
        }
        // Sem treino em andamento, nada fica fora do app (Live Activity ou aviso de uma sessão que já acabou).
        if await store.open().isEmpty { await alerts.sessionEnded() }
    }

    /// Descartar: nada fica e o plano não avança (RF-SAU-EXECUCAO-008 C04). A sessão do app nunca foi iniciada no
    /// serviço (ADR-0038), então não há o que descartar lá (cr01 SAU-011).
    public func discard(_ s: WorkoutSession) async {
        // A save cut short by the app closing left a copy in the queue: discarded, it must not be sent.
        await store.removeUpload(id: s.id)
        await ended(s)
    }
}
