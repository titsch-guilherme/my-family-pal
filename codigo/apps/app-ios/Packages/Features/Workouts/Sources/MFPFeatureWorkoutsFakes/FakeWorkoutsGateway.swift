import Foundation
import MFPFeatureWorkouts

/// Serviço de saúde em memória (dev sem serviço, testes e capturas) com os dados de exemplo dos protótipos aprovados do
/// módulo 03: família semente de Guilherme (Guilherme, Marina e o dependente Theo), "hoje" = 8 de dezembro de 2026, o
/// plano "Empurrar, puxar e pernas" e o histórico do "Pullover com halter".
public actor FakeWorkoutsGateway: WorkoutsGateway {
    public static let guilherme = "m-guilherme", marina = "m-marina1", theo = "m-theo"
    public static let familyId = "f-1"

    /// Fuso e calendário dos dados de exemplo (Brasília).
    public static let calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "America/Sao_Paulo")!
        return c
    }()

    /// Instante dos dados de exemplo: 8 de dezembro de 2026, 8:14:14 em Brasília (32:14 depois das 7:42 da sessão).
    public static func at(_ month: Int, _ day: Int, _ hour: Int = 9, _ minute: Int = 0, _ second: Int = 0) -> Date {
        calendar.date(from: DateComponents(year: 2026, month: month, day: day, hour: hour, minute: minute, second: second))!
    }
    public static let now = at(12, 8, 8, 14, 14)

    /// Relógio do app sem serviço: corre a partir de `now` desde a abertura.
    public static func prototypeClock() -> @Sendable () -> Date {
        let start = Date()
        return { now.addingTimeInterval(Date().timeIntervalSince(start)) }
    }

    var viewerId: String
    var membersList: [HealthMember]
    var catalog: [Exercise]
    var workoutsById: [String: Workout]
    var workoutOrder: [String]
    /// The active plan of each member.
    var plans: [String: WorkoutPlan]
    /// The family's saved plans, with when each one was saved.
    public private(set) var savedPlans: [(plan: WorkoutPlan, savedAt: Date)] = []
    /// Padrões de série por membro; quem não tem recebe os do app (RF-SAU-TREINO-019).
    var defaults: [String: TrainingDefaults] = [:]
    /// A leitura dos padrões falha (sem rede), e só ela.
    var defaultsFail = false
    var histories: [String: [String: [ExerciseHistoryEntry]]]
    var recent: [String: [String]]
    public private(set) var finished: [WorkoutSession] = []
    public private(set) var discarded: [String] = []
    var offline = false
    var losesWriteAnswer = false
    private var dropsAfterWrite = false
    var planRefusal: WorkoutsError?
    var deletionFails = false
    var losesPlanAnswer = false
    var lostRemoval: (plan: WorkoutPlan, position: Int)?
    /// The next new plan is saved, but its answer does not arrive.
    public func loseNextPlanAnswer() { losesPlanAnswer = true }
    var createdWorkouts: [String: Workout] = [:]
    var losesAnswer = false
    /// O próximo FinishWorkoutSession é recusado com este erro (o serviço recusou o corpo).
    var finishRefusal: WorkoutsError?
    private var heldHistory: [CheckedContinuation<Void, Never>]?
    private var heldPlans: [CheckedContinuation<Void, Never>]?
    private var heldFinish: [CheckedContinuation<Void, Never>]?
    var nextId = 1

    public init(viewer: String = FakeWorkoutsGateway.guilherme, seed: Seed = .prototype) {
        viewerId = viewer
        membersList = [
            HealthMember(id: Self.guilherme, name: "Guilherme", kind: .adult, avatarTone: 1),
            HealthMember(id: Self.marina, name: "Marina", kind: .adult, avatarTone: 2),
            HealthMember(id: Self.theo, name: "Theo", kind: .dependent, hasAccount: false, guardians: [Self.guilherme], avatarTone: 3),
        ]
        catalog = Self.exercises
        workoutsById = [:]; workoutOrder = []; plans = [:]; histories = [:]; recent = [:]
        if seed == .prototype {
            let d = Self.prototypeData()
            workoutsById = d.workouts; workoutOrder = d.order; plans = d.plans; histories = d.histories; recent = d.recent
        }
    }

    public enum Seed: Sendable { case prototype, empty }

    // MARK: Ajustes de teste

    public func setOffline(_ value: Bool) { offline = value }
    /// The catalog of a search that finds a single exercise: the others with `word` in the name leave it.
    public func onlyFinds(_ id: String, word: String) { catalog.removeAll { $0.id != id && $0.name(.ptBR).localizedCaseInsensitiveContains(word) } }
    /// The next workout or plan is saved, but its answer does not arrive.
    public func loseNextWriteAnswer() { losesWriteAnswer = true }
    /// The next workout or plan is saved and answered, and the connection drops right after.
    public func dropAfterNextWrite() { dropsAfterWrite = true }
    /// New plans fail with `error`; with `deletionToo`, so does taking away the workout made for them.
    public func refusePlans(_ error: WorkoutsError?, deletionToo: Bool = false) { planRefusal = error; deletionFails = deletionToo }
    /// The next exercise is created, but its answer does not arrive.
    public func loseNextAnswer() { losesAnswer = true }
    public func refuseFinish(_ error: WorkoutsError?) { finishRefusal = error }
    public func addMember(_ m: HealthMember) { membersList.append(m) }
    /// The member leaves the family.
    public func removeMember(_ id: String) { membersList.removeAll { $0.id == id } }
    public func setViewer(_ id: String) { viewerId = id }
    public func setTrainingDefaults(memberId: String, _ d: TrainingDefaults) { defaults[memberId] = d }
    public func setDefaultsFail(_ value: Bool) { defaultsFail = value }
    public func setHistory(memberId: String, exerciseId: String, _ entries: [ExerciseHistoryEntry]) {
        histories[memberId, default: [:]][exerciseId] = entries
    }
    public func workout(_ id: String) -> Workout? { workoutsById[id] }
    /// Someone else edits the workout at this time, of the clock of the service.
    public func edit(_ id: String, name: String, at time: Date) {
        let version = nextVersion(id)
        workoutsById[id]?.name = name
        workoutsById[id]?.updatedAt = time
        workoutsById[id]?.version = version
    }
    /// The workout as a service that says the version answers it (DIV-2349); from here on each change grows it.
    public func setVersion(_ id: String, _ version: Int, updatedAt: Date? = nil) {
        workoutsById[id]?.version = version
        if let updatedAt { workoutsById[id]?.updatedAt = updatedAt }
    }
    private func nextVersion(_ id: String) -> Int? { workoutsById[id]?.version.map { $0 + 1 } }
    public func planOf(_ memberId: String) -> WorkoutPlan? { plans[memberId] }
    /// Tira o plano e os treinos do membro (o estado "sem treinos" com o resto da família semeado).
    public func clear(memberId: String) {
        plans[memberId] = nil
        for (id, w) in workoutsById where w.memberId == memberId { workoutsById[id] = nil }
        workoutOrder.removeAll { workoutsById[$0] == nil }
    }

    /// The saved plans and free workouts of TreinosPlano · planos (RF-SAU-TREINO-018), as the web app seeds them.
    public func seedSavedPlans() {
        let chosen = ["barbell-bench-press", "overhead-press", "lateral-raise", "face-pull", "push-up", "bench-dip", "dumbbell-curl", "crunch"]
        func add(_ id: String, _ memberId: String, _ name: String, _ minutes: Int, _ count: Int, last: Date? = nil) -> String {
            let items = chosen.prefix(count).enumerated().map { i, e in Self.item(id, i, e, Self.same(3, 10)) }
            workoutsById[id] = Workout(id: id, memberId: memberId, name: name, manualMinutes: minutes, items: items, lastSessionAt: last)
            workoutOrder.append(id)
            return id
        }
        let g = Self.guilherme, m = Self.marina
        let strength: [CycleSlot] = [
            .workout(add("w-f-1", g, "Supino e ombros", 55, 7)), .workout(add("w-f-2", g, "Terra e costas", 55, 6)),
            .workout(add("w-f-3", g, "Agachamento", 55, 6)), .rest,
            .workout(add("w-f-4", g, "Desenvolvimento", 55, 7)), .workout(add("w-f-5", g, "Braços e core", 55, 8)),
        ]
        savedPlans.append((WorkoutPlan(id: Self.strengthPlan, memberId: g, name: "Força em 5 dias", model: .cycle(strength)), Self.at(11, 2)))
        savedPlans.append((WorkoutPlan(id: Self.wholeBodyPlan, memberId: m, name: "Corpo todo 3 vezes", model: .weekly(PlanRules.weekly([
            .mon: add("w-ct-a", m, "Corpo todo A", 50, 6), .wed: add("w-ct-b", m, "Corpo todo B", 50, 6), .fri: add("w-ct-c", m, "Corpo todo C", 55, 7),
        ]))), Self.at(9, 20)))
        _ = add("w-mobilidade", g, "Mobilidade de quadril", 20, 5, last: Self.at(11, 29))
        _ = add("w-bracos", g, "Braços", 45, 6)
    }
    public static let strengthPlan = "p-forca", wholeBodyPlan = "p-corpo-todo"

    /// The active plan of the member goes to the saved ones.
    public func archive(memberId: String) {
        if let p = plans.removeValue(forKey: memberId) { savedPlans.append((p, Self.now)) }
    }

    private func check() throws { if offline { throw WorkoutsError(.network) } }
    private func newId(_ prefix: String) -> String { defer { nextId += 1 }; return "\(prefix)-\(nextId)" }

    // MARK: WorkoutsGateway

    public func viewer() async throws -> Viewer {
        try check()
        let me = membersList.first { $0.id == viewerId }!
        return Viewer(familyId: Self.familyId, memberId: viewerId, kind: me.kind, isAdmin: viewerId == Self.guilherme)
    }
    public func members() async throws -> [HealthMember] { try check(); return membersList }
    public func exercises() async throws -> [Exercise] { try check(); return catalog }
    public func recentExerciseIds(memberId: String) async throws -> [String] { try check(); return recent[memberId] ?? [] }

    public func createCustomExercise(_ e: Exercise) async throws -> Exercise {
        try check()
        // The same key again answers what was created the first time, as the service does.
        if let made = catalog.first(where: { $0.id == e.id }) { return made }
        catalog.append(e)
        if losesAnswer { losesAnswer = false; throw WorkoutsError(.network) }
        return e
    }

    public func updateCustomExercise(_ e: Exercise) async throws {
        try check()
        guard let i = catalog.firstIndex(where: { $0.id == e.id }), catalog[i].isFamily else { throw WorkoutsError(.forbidden) }
        catalog[i] = e
        // Os treinos mostram o nome novo; as sessões guardam o nome da época (RN-SAU-TREINO-006).
        for (id, var w) in workoutsById {
            w.items = w.items.map { var it = $0; if it.exercise.id == e.id { it.exercise = e }; return it }
            workoutsById[id] = w
        }
    }

    public func deleteCustomExercise(id: String) async throws {
        try check()
        guard let e = catalog.first(where: { $0.id == id }) else { throw WorkoutsError(.notFound) }
        guard e.isFamily else { throw WorkoutsError(.forbidden) }
        // As the service: a workout is never left without exercises.
        if workoutsById.values.contains(where: { !$0.items.isEmpty && $0.items.allSatisfy { $0.exercise.id == id } }) {
            throw WorkoutsError(.conflict, WorkoutsError.onlyExerciseOfWorkout)
        }
        catalog.removeAll { $0.id == id }
        for (wid, var w) in workoutsById {
            w.items.removeAll { $0.exercise.id == id }
            workoutsById[wid] = w
        }
        if losesAnswer { losesAnswer = false; throw WorkoutsError(.network) }
    }

    /// The family's video of each exercise (RF-SAU-EXERCICIO-007), by exercise id.
    public private(set) var videos: [String: ExerciseVideo] = [:]
    private var videoFailure = false
    public func seedVideo(exerciseId: String, _ video: ExerciseVideo?) { videos[exerciseId] = video }
    /// Makes the next change of a video fail, as the service not answering.
    public func failNextVideo() { videoFailure = true }

    public func familySide(exerciseId: String) async throws -> ExerciseFamilySide {
        try check()
        return ExerciseFamilySide(createdBy: catalog.first { $0.id == exerciseId }?.createdBy, video: videos[exerciseId])
    }
    public func setVideo(exerciseId: String, url: String?) async throws -> ExerciseVideo? {
        try check()
        if videoFailure { videoFailure = false; throw WorkoutsError(.network) }
        videos[exerciseId] = url.map { ExerciseVideo(url: $0, addedBy: viewerId, addedAt: Self.now) }
        return videos[exerciseId]
    }

    public func workoutsUsing(exerciseId: String) async throws -> Int {
        try check()
        return workoutsById.values.filter { $0.items.contains { $0.exercise.id == exerciseId } }.count
    }

    /// The next plans saved stay on their way until `releasePlans`.
    public func holdPlans() { heldPlans = [] }
    public var plansOnTheWay: Int { heldPlans?.count ?? 0 }
    public func releasePlans() {
        let waiting = heldPlans ?? []
        heldPlans = nil
        for c in waiting { c.resume() }
    }

    /// Segura o histórico, como uma rede lenta, até `releaseHistory`.
    public func holdHistory() { heldHistory = [] }
    public func releaseHistory() {
        let waiting = heldHistory ?? []
        heldHistory = nil
        waiting.forEach { $0.resume() }
    }

    /// Segura o FinishWorkoutSession, como uma rede lenta, até `releaseFinish`.
    public func holdFinish() { heldFinish = [] }
    public func releaseFinish() {
        let waiting = heldFinish ?? []
        heldFinish = nil
        waiting.forEach { $0.resume() }
    }

    public func history(memberId: String, exerciseId: String) async throws -> [ExerciseHistoryEntry] {
        if heldHistory != nil { await withCheckedContinuation { heldHistory?.append($0) } }
        try check()
        return histories[memberId]?[exerciseId] ?? []
    }

    public func workouts(memberId: String) async throws -> [Workout] {
        try check()
        if laggingReads > 0, let old = lagSnapshot {
            laggingReads -= 1
            return old.filter { $0.memberId == memberId }
        }
        var answer = workoutOrder.compactMap { workoutsById[$0] }.filter { $0.memberId == memberId }
        if namesItemsByPlace {
            for w in answer.indices {
                let id = answer[w].id
                var groups: [String] = []
                for g in answer[w].items.compactMap(\.supersetId) where !groups.contains(g) { groups.append(g) }
                answer[w].items = answer[w].items.enumerated().map { i, x in
                    WorkoutItem(id: "\(id)-\(i)", exercise: x.exercise, sets: x.sets, restSeconds: x.restSeconds,
                                supersetId: x.supersetId.flatMap { groups.firstIndex(of: $0) }.map { "ss-\($0 + 1)" })
                }
            }
        }
        if holdsNextRead {
            holdsNextRead = false
            await withCheckedContinuation { heldRead = $0 }
        }
        return answer
    }

    private var namesItemsByPlace = false
    /// The reads name each item and each superset by its place in the workout, as `HTTPWorkoutsGateway` does.
    public func nameItemsByPlace() { namesItemsByPlace = true }

    private var holdsNextRead = false
    private var heldRead: CheckedContinuation<Void, Never>?
    public var readIsHeld: Bool { heldRead != nil }
    /// The next read of the workouts takes its answer now and gives it only after `releaseRead`.
    public func holdNextRead() { holdsNextRead = true }
    public func releaseRead() { heldRead?.resume(); heldRead = nil }

    private var holdsNextSave = false
    private var heldSave: CheckedContinuation<Void, Never>?
    public var saveIsHeld: Bool { heldSave != nil }
    /// The next workout saved reaches the service only after `releaseSave`.
    public func holdNextSave() { holdsNextSave = true }
    public func releaseSave() { heldSave?.resume(); heldSave = nil }

    var laggingReads = 0
    var lagSnapshot: [Workout]?
    /// As próximas `reads` leituras de treinos devolvem os treinos como estão agora, mesmo depois de salvar: o lado de
    /// leitura atrasado do serviço em dev (DIV-219).
    public func lagReads(_ reads: Int) {
        lagSnapshot = workoutOrder.compactMap { workoutsById[$0] }
        laggingReads = reads
    }

    private var saveRefusal: WorkoutsError?
    /// Every change of a workout is refused with `error`; the reads go on.
    public func refuseSaves(_ error: WorkoutsError?) { saveRefusal = error }

    @discardableResult
    public func saveWorkout(_ w: Workout) async throws -> SavedWorkout {
        if holdsNextSave {
            holdsNextSave = false
            await withCheckedContinuation { heldSave = $0 }
        }
        try check()
        if let saveRefusal { throw saveRefusal }
        if workoutsById[w.id] == nil { workoutOrder.append(w.id) }
        var saved = w
        saved.version = nextVersion(w.id)
        workoutsById[w.id] = saved
        try answer()
        return SavedWorkout(id: w.id, version: saved.version)
    }

    private func answer() throws {
        if dropsAfterWrite { dropsAfterWrite = false; offline = true }
        if losesWriteAnswer { losesWriteAnswer = false; throw WorkoutsError(.network) }
    }

    @discardableResult
    public func createWorkout(_ w: Workout, placement: PlanPlacement?) async throws -> String {
        try check()
        // As the service: the same key with the same content answers the workout already made; with other content, it is refused.
        if let made = createdWorkouts[w.id] {
            guard made == w else { throw WorkoutsError(.conflict) }
            return w.id
        }
        if var p = plans[w.memberId] {
            switch (placement, p.model) {
            case (nil, _): break
            case (.cycleEnd?, .cycle(let cycle)):
                guard cycle.count < PlanRules.maxPositions else { throw WorkoutsError(.validation, "plan-cycle-full") }
                p.model = .cycle(cycle + [.workout(w.id)])
            case (.weekday(let day)?, .weekly(var days)):
                days[day] = WeeklySlot(workoutId: w.id, time: days[day]?.time)
                p.model = .weekly(days)
            default: throw WorkoutsError(.validation, "plan-placement-invalid")
            }
            plans[w.memberId] = p
        }
        createdWorkouts[w.id] = w
        return try await saveWorkout(w).id
    }

    public func deleteWorkout(id: String) async throws {
        try check()
        if deletionFails { throw WorkoutsError(.network) }
        guard let w = workoutsById.removeValue(forKey: id) else { throw WorkoutsError(.notFound) }
        workoutOrder.removeAll { $0 == id }
        if var p = plans[w.memberId], p.isCycle {
            p.model = .cycle(p.cycle.filter { $0.workoutId != id })
            plans[w.memberId] = p
        }
        try answer()
    }

    public func trainingDefaults(memberId: String) async throws -> TrainingDefaults {
        try check()
        if defaultsFail { throw WorkoutsError(.network) }
        return defaults[memberId] ?? .app
    }

    public func plan(memberId: String) async throws -> WorkoutPlan? {
        try check()
        if laggingPlanReads > 0 {
            laggingPlanReads -= 1
            return lagPlans[memberId]
        }
        return plans[memberId]
    }

    var laggingPlanReads = 0
    var lagPlans: [String: WorkoutPlan] = [:]
    /// The next `reads` reads of a plan answer the plans as they are now, even after a command: the reading side of the
    /// service, late (DIV-219).
    public func lagPlanReads(_ reads: Int) {
        lagPlans = plans
        laggingPlanReads = reads
    }
    @discardableResult
    public func savePlan(_ p: WorkoutPlan) async throws -> String {
        if heldPlans != nil { await withCheckedContinuation { heldPlans?.append($0) } }
        try check()
        plans[p.memberId] = p
        try answer()
        return p.id
    }

    @discardableResult
    public func createPlan(_ p: WorkoutPlan) async throws -> String {
        try check()
        if let planRefusal { throw planRefusal }
        archive(memberId: p.memberId)
        plans[p.memberId] = p
        if losesPlanAnswer { losesPlanAnswer = false; throw WorkoutsError(.network) }
        return p.id
    }

    public func removeFromPlan(_ p: WorkoutPlan, position: Int) async throws {
        try check()
        guard let current = plans[p.memberId], current.id == p.id else { throw WorkoutsError(.notFound) }
        // As the service with the same key: over the plan the person had when the answer was lost, it is the same removal.
        if let lost = lostRemoval, lost.plan == p, lost.position == position { lostRemoval = nil; return }
        guard let next = PlanRules.removingDay(position, from: current) else { throw WorkoutsError(.validation, WorkoutsUseCases.planNeedsAWorkout) }
        plans[p.memberId] = next
        if losesWriteAnswer { lostRemoval = (p, position) }
        try answer()
    }

    private func summary(_ p: WorkoutPlan, _ at: Date) -> PlanSummary {
        let days: [(Weekday?, String?)] = switch p.model {
        case .weekly(let week): Weekday.allCases.map { ($0, week[$0]?.workoutId) }
        case .cycle(let cycle): cycle.map { (nil, $0.workoutId) }
        }
        let n = days.filter { $0.1 != nil }.count
        return PlanSummary(id: p.id, memberId: p.memberId, name: p.name, weekly: !p.isCycle, days: days.count, workouts: n, rests: days.count - n,
                           updatedAt: at, slots: days.map { day, id in
            let w = id.flatMap { workoutsById[$0] }
            return PlanSlot(weekday: day, workoutName: w?.name, exerciseCount: w?.exerciseCount ?? 0)
        })
    }

    public func plans(memberId: String) async throws -> PlanShelf {
        let viewer = try await viewer()
        let visible = Set(WorkoutAccess.visibleMembers(membersList, viewer: viewer).map(\.id))
        let active = plans[memberId]
        let inPlan = Set((active?.cycle.compactMap(\.workoutId) ?? []) + (active.map(PlanRules.weeklyWorkoutIds) ?? []))
        return PlanShelf(active: active.map { summary($0, Self.now) },
                         saved: savedPlans.filter { visible.contains($0.plan.memberId) }.sorted { $0.savedAt > $1.savedAt }.map { summary($0.plan, $0.savedAt) },
                         free: workoutOrder.compactMap { workoutsById[$0] }.filter { $0.memberId == memberId && !inPlan.contains($0.id) }.map(FreeWorkout.init))
    }

    public func archivePlan(id: String) async throws {
        try check()
        guard let p = plans.values.first(where: { $0.id == id }) else {
            throw savedPlans.contains { $0.plan.id == id } ? WorkoutsError(.conflict, "plan-not-active") : WorkoutsError(.notFound)
        }
        archive(memberId: p.memberId)
        try answer()
    }

    public func choosePlan(id: String, memberId: String) async throws {
        try check()
        guard let i = savedPlans.firstIndex(where: { $0.plan.id == id }) else { throw WorkoutsError(.notFound) }
        let chosen = savedPlans[i].plan
        if chosen.memberId != memberId { try await copyPlan(id, to: memberId); return }
        savedPlans.remove(at: i)
        archive(memberId: memberId)
        plans[memberId] = chosen
    }

    public func deletePlan(id: String) async throws {
        try check()
        guard let i = savedPlans.firstIndex(where: { $0.plan.id == id }) else { throw WorkoutsError(.notFound) }
        savedPlans.remove(at: i)
        try answer()
    }

    @discardableResult
    public func copyPlan(_ planId: String, to memberId: String) async throws -> WorkoutCopy {
        try check()
        guard let source = (plans.values + savedPlans.map(\.plan)).first(where: { $0.id == planId }),
              let target = membersList.first(where: { $0.id == memberId }) else { throw WorkoutsError(.notFound) }
        var map: [String: String] = [:]
        for id in Set(source.cycle.compactMap(\.workoutId) + PlanRules.weeklyWorkoutIds(source)) {
            guard let w = workoutsById[id] else { continue }
            let copy = WorkoutRules.copy(w, to: target, by: viewerId, newId: newId("w"))
            map[id] = copy.id
            try await saveWorkout(copy)
        }
        let model: PlanModel = switch source.model {
        case .cycle(let cycle): .cycle(cycle.map { slot -> CycleSlot in slot.workoutId.map { .workout(map[$0] ?? $0) } ?? .rest })
        case .weekly(let days): .weekly(days.mapValues { WeeklySlot(workoutId: $0.workoutId.map { map[$0] ?? $0 }, time: $0.time) })
        }
        let plan = WorkoutPlan(id: newId("p"), memberId: memberId, name: source.name, model: model, createdBy: viewerId)
        archive(memberId: memberId)
        plans[memberId] = plan
        return WorkoutCopy(workoutIds: Array(map.values).sorted(), planId: plan.id)
    }

    @discardableResult
    public func copyWorkout(_ workoutId: String, to memberId: String) async throws -> WorkoutCopy {
        try check()
        guard let w = workoutsById[workoutId], let target = membersList.first(where: { $0.id == memberId }) else { throw WorkoutsError(.notFound) }
        let id = try await saveWorkout(WorkoutRules.copy(w, to: target, by: viewerId, newId: newId("w"))).id
        return WorkoutCopy(workoutIds: [id], planId: nil)
    }

    public private(set) var finishOptions: [String: SaveOptions] = [:]

    public func finishSession(_ s: WorkoutSession, options: SaveOptions) async throws -> SessionFinish {
        if heldFinish != nil { await withCheckedContinuation { heldFinish?.append($0) } }
        try check()
        if let finishRefusal { throw finishRefusal }
        guard !finished.contains(where: { $0.id == s.id }) else { return SessionFinish() } // idempotente por sessão
        finished.append(s)
        finishOptions[s.id] = options
        let end = s.endedAt ?? Self.now
        for ex in s.exercises where ex.doneCount > 0 {
            let entry = ExerciseHistoryEntry(sessionId: s.id, date: end, workoutName: s.workoutName,
                                             sets: ex.sets.filter(\.done).map(\.value), note: ex.note.isEmpty ? nil : ex.note)
            histories[s.memberId, default: [:]][ex.exercise.id, default: []].append(entry)
        }
        var created: String?
        var updated: Bool?
        if let id = s.workoutId, var w = workoutsById[id] {
            w.lastSessionAt = end
            let asked = options.updateWorkout || options.useTodayLoads, edited = SessionRules.edited(w, since: s)
            if asked { updated = !edited }
            if !edited { w = SessionRules.updatedWorkout(w, from: s, applyChanges: options.updateWorkout, useLoads: options.useTodayLoads) }
            if asked, !edited { w.version = nextVersion(id) }
            workoutsById[id] = w
        } else if let name = options.newWorkoutName {
            let w = SessionRules.newWorkout(from: s, id: newId("w"), name: name)
            workoutsById[w.id] = w; workoutOrder.append(w.id); created = w.id
        }
        guard let p = plans[s.memberId] else { return SessionFinish(createdWorkoutId: created, workoutUpdated: updated) }
        let advanced = PlanRules.advance(p, doneWorkoutId: s.workoutId)
        plans[s.memberId] = advanced
        let next = PlanRules.next(advanced.cycle, lastDone: advanced.lastDonePosition).flatMap { advanced.cycle[$0.position].workoutId }
        return SessionFinish(nextWorkoutId: next, createdWorkoutId: created, workoutUpdated: updated)
    }

    public func discardSession(id: String) async throws { try check(); discarded.append(id) }

    /// Workouts logged without the guided session, and every try (RF-SAU-TREINO-007 C04).
    public private(set) var quickLogs: [QuickLog] = []
    public private(set) var quickLogTries: [QuickLog] = []

    public func logSession(_ log: QuickLog) async throws {
        quickLogTries.append(log)
        try check()
        guard var w = workoutsById[log.workoutId] else { throw WorkoutsError(.notFound) }
        guard !quickLogs.contains(where: { $0.sessionId == log.sessionId }) else { return }
        quickLogs.append(log)
        w.lastSessionAt = max(w.lastSessionAt ?? log.performedAt, log.performedAt)
        workoutsById[w.id] = w
        if var p = plans[log.memberId], let done = PlanRules.positionDone(p, workoutId: w.id) {
            p.lastDonePosition = done
            plans[log.memberId] = p
        }
    }

    // MARK: Treino já salvo (RF-SAU-EXECUCAO-017)

    var saved: [String: SavedSession] = [:]
    /// Treinos editados depois da sessão: levar as mudanças é recusado.
    var changedLater: Set<String> = []
    public private(set) var taken: [String: SaveOptions] = [:]
    public private(set) var takeKeys: [String] = []
    public func addSaved(_ s: SavedSession) { saved[s.id] = s }
    public func editWorkoutAfter(sessionId: String) { changedLater.insert(sessionId) }

    public func savedSession(id: String) async throws -> SavedSession {
        try check()
        guard let s = saved[id] else { throw WorkoutsError(.notFound) }
        guard taken[id] != nil || changedLater.contains(id) else { return s }
        return SavedSession(id: s.id, memberId: s.memberId, workoutName: s.workoutName, performedAt: s.performedAt, summary: s.summary, changes: nil, canSaveAsWorkout: false,
                            note: s.note)
    }

    public func takeToWorkout(sessionId: String, options: SaveOptions, key: String) async throws -> SavedTake {
        takeKeys.append(key)
        try check()
        guard saved[sessionId] != nil else { throw WorkoutsError(.notFound) }
        if changedLater.contains(sessionId) { return .workoutChanged }
        taken[sessionId] = options
        return .updated
    }

    // MARK: Dados de exemplo

    static func base(_ id: String) -> Exercise { BaseExerciseCatalog.all.first { $0.id == id }! }

    /// Catálogo do serviço: o catálogo base (ART-EXERCICIOS, r09) e o personalizado da família "Remada invertida".
    static let exercises: [Exercise] = {
        var all = BaseExerciseCatalog.all
        all.append(Exercise(id: "fam-inverted-row", names: .init("Remada invertida na mesa"), primary: [.back], secondary: [],
                            equipment: .bodyweight, logType: .reps, origin: .family, createdBy: guilherme))
        return all
    }()

    /// "Subida no caixote com mochila", o personalizado que o fluxo 01 cria (Glúteos e Quadríceps, Outro, carga e repetições).
    public static let boxStepUp = Exercise(id: "fam-box-step-up", names: .init("Subida no caixote com mochila"), primary: [.quadriceps, .glutes],
                                           equipment: .other, logType: .weightReps, origin: .family, createdBy: guilherme)

    private static func item(_ wid: String, _ n: Int, _ id: String, _ sets: [SetTarget], rest: Int = 90, ss: String? = nil) -> WorkoutItem {
        WorkoutItem(id: "\(wid)-\(n)", exercise: exercises.first { $0.id == id }!, sets: sets, restSeconds: rest, supersetId: ss)
    }
    private static func same(_ count: Int, _ reps: Int, _ kg: Double? = nil) -> [SetTarget] {
        Array(repeating: SetTarget(reps: reps, loadKg: kg), count: count)
    }


    struct SeedData {
        var workouts: [String: Workout] = [:], order: [String] = [], plans: [String: WorkoutPlan] = [:]
        var histories: [String: [String: [ExerciseHistoryEntry]]] = [:], recent: [String: [String]] = [:]
    }

    private static func prototypeData() -> SeedData {
        var d = SeedData()
        let g = guilherme
        func at(_ mo: Int, _ day: Int, _ h: Int = 9, _ mi: Int = 0) -> Date { Self.at(mo, day, h, mi) }
        func add(_ w: Workout) { d.workouts[w.id] = w; d.order.append(w.id) }
        // Último feito por dia como no protótipo (r09): D1 ontem, D2 há 6 dias, D3 há 5, D5 há 4, D6 há 3, D7 há 2; próximo, Dia 2.
        add(Workout(id: "w-push1", memberId: g, name: "Empurrar 1", manualMinutes: 65, items: [
            item("w-push1", 0, "barbell-bench-press", same(4, 10, 60)), item("w-push1", 1, "incline-dumbbell-press", same(3, 10, 22)),
            item("w-push1", 2, "cable-crossover", same(3, 12, 15)), item("w-push1", 3, "seated-dumbbell-shoulder-press", same(3, 10, 16)),
            item("w-push1", 4, "lateral-raise", same(3, 12, 8)), item("w-push1", 5, "triceps-rope-pushdown", same(3, 12, 25)),
            item("w-push1", 6, "overhead-dumbbell-triceps-extension", same(3, 12, 14)), item("w-push1", 7, "push-up", same(3, 15)),
        ], lastSessionAt: at(12, 7, 7, 30)))
        add(Workout(id: "w-pull1", memberId: g, name: "Puxar 1", manualMinutes: 58, items: [
            // Todos com 3 séries (21 no total); o resumo do protótipo soma 6.748 kg com estes alvos.
            item("w-pull1", 0, "pull-up", [SetTarget(reps: 6), SetTarget(reps: 5), SetTarget(reps: 5)], rest: 120),
            item("w-pull1", 1, "barbell-bent-over-row", same(3, 10, 40)),
            item("w-pull1", 2, "one-arm-dumbbell-row", same(3, 12, 24)),
            item("w-pull1", 3, "dumbbell-pullover", same(3, 12, 14), rest: 60),
            item("w-pull1", 4, "lat-pulldown", [SetTarget(reps: 12, loadKg: 55), SetTarget(reps: 10, loadKg: 55), SetTarget(reps: 10, loadKg: 55)]),
            item("w-pull1", 5, "barbell-curl", [SetTarget(reps: 12, loadKg: 25), SetTarget(reps: 10, loadKg: 25), SetTarget(reps: 10, loadKg: 25)], rest: 60, ss: "ss-arms"),
            item("w-pull1", 6, "triceps-rope-pushdown", same(3, 12, 22.5), rest: 90, ss: "ss-arms"),
        ], lastSessionAt: at(12, 2, 7, 30)))
        add(Workout(id: "w-legs1", memberId: g, name: "Pernas 1", manualMinutes: 62, items: [
            item("w-legs1", 0, "back-squat", [SetTarget(reps: 10, loadKg: 60), SetTarget(reps: 8, loadKg: 70), SetTarget(reps: 8, loadKg: 75), SetTarget(reps: 6, loadKg: 80)]),
            item("w-legs1", 1, "leg-press-45", same(3, 12, 150)),
            item("w-legs1", 2, "leg-extension", same(3, 12, 45)),
            item("w-legs1", 3, "lying-leg-curl", same(3, 12, 35)),
            item("w-legs1", 4, "barbell-hip-thrust", same(3, 10, 60), ss: "ss-legs"),
            item("w-legs1", 5, "crunch", same(3, 15), ss: "ss-legs"),
            item("w-legs1", 6, "standing-calf-raise", same(4, 15, 50)),
        ], lastSessionAt: at(12, 3, 7, 30)))
        add(Workout(id: "w-push2", memberId: g, name: "Empurrar 2", manualMinutes: 61, items: [
            item("w-push2", 0, "incline-dumbbell-press", same(4, 10, 24)), item("w-push2", 1, "barbell-bench-press", same(3, 8, 65)),
            item("w-push2", 2, "dumbbell-fly", same(3, 12, 12)), item("w-push2", 3, "overhead-press", same(3, 8, 35)),
            item("w-push2", 4, "lateral-raise", same(3, 15, 7)), item("w-push2", 5, "bench-dip", same(3, 12)),
            item("w-push2", 6, "triceps-rope-pushdown", same(3, 12, 27.5)),
        ], lastSessionAt: at(12, 4, 7, 30)))
        add(Workout(id: "w-pull2", memberId: g, name: "Puxar 2", manualMinutes: 60, items: [
            item("w-pull2", 0, "lat-pulldown", same(4, 10, 52)), item("w-pull2", 1, "seated-cable-row", same(3, 12, 45)),
            item("w-pull2", 2, "dumbbell-pullover", same(3, 12, 13)), item("w-pull2", 3, "one-arm-dumbbell-row", same(3, 10, 24)),
            item("w-pull2", 4, "face-pull", same(3, 15, 15)), item("w-pull2", 5, "hammer-curl", same(3, 12, 12)),
            item("w-pull2", 6, "dumbbell-curl", same(3, 12, 10)),
        ], lastSessionAt: at(12, 5, 7, 30)))
        add(Workout(id: "w-legs2", memberId: g, name: "Pernas 2", manualMinutes: 55, items: [
            item("w-legs2", 0, "romanian-deadlift", same(4, 10, 20)), item("w-legs2", 1, "goblet-squat", same(3, 12, 24)),
            item("w-legs2", 2, "walking-lunge", same(3, 12, 12)), item("w-legs2", 3, "lying-leg-curl", same(3, 12, 35)),
            item("w-legs2", 4, "barbell-hip-thrust", same(3, 12, 60)), item("w-legs2", 5, "standing-calf-raise", same(4, 15, 50)),
        ], lastSessionAt: at(12, 6, 7, 30)))
        d.plans[g] = WorkoutPlan(id: "p-ppl", memberId: g, name: "Empurrar, puxar e pernas", model: .cycle([
            .workout("w-push1"), .workout("w-pull1"), .workout("w-legs1"), .rest,
            .workout("w-push2"), .workout("w-pull2"), .workout("w-legs2"), .rest,
        ]), lastDonePosition: 0)

        // Theo (dependente de Guilherme): plano "Corpo todo" montado por Guilherme.
        let t = theo
        // D1 Corpo todo A há 5 dias, D2 Corpo todo B há 3 dias; próximo, Dia 1.
        add(Workout(id: "w-theo-a", memberId: t, name: "Corpo todo A", manualMinutes: 30, items: [
            item("w-theo-a", 0, "goblet-squat", same(3, 12, 8)), item("w-theo-a", 1, "push-up", same(3, 10)),
            item("w-theo-a", 2, "one-arm-dumbbell-row", same(3, 12, 6)), item("w-theo-a", 3, "plank", Array(repeating: SetTarget(durationSeconds: 30), count: 3)),
        ], lastSessionAt: at(12, 3, 17, 0), createdBy: g))
        add(Workout(id: "w-theo-b", memberId: t, name: "Corpo todo B", manualMinutes: 30, items: [
            item("w-theo-b", 0, "walking-lunge", same(3, 10, 4)), item("w-theo-b", 1, "one-arm-dumbbell-row", same(3, 12, 6)),
            item("w-theo-b", 2, "band-pull-apart", same(3, 15)), item("w-theo-b", 3, "crunch", same(3, 15)),
        ], lastSessionAt: at(12, 5, 17, 0), createdBy: g))
        d.plans[t] = WorkoutPlan(id: "p-theo", memberId: t, name: "Corpo todo", model: .cycle([.workout("w-theo-a"), .workout("w-theo-b"), .rest]),
                               lastDonePosition: 1, createdBy: g)

        // Marina: plano semanal próprio "Semana ABC" (a cópia o substitui e o guarda): A segunda, B quarta e C sexta, às 18:00.
        let m = marina
        add(Workout(id: "w-marina-a", memberId: m, name: "A — Peito e tríceps", manualMinutes: 50, items: [
            item("w-marina-a", 0, "barbell-bench-press", same(4, 10, 30)), item("w-marina-a", 1, "incline-dumbbell-press", same(3, 12, 10)),
            item("w-marina-a", 2, "lateral-raise", same(3, 12, 5)), item("w-marina-a", 3, "triceps-rope-pushdown", same(3, 12, 15)),
            item("w-marina-a", 4, "push-up", same(3, 10)),
        ], lastSessionAt: at(12, 7, 18, 0)))
        add(Workout(id: "w-marina-b", memberId: m, name: "B — Pernas e glúteos", manualMinutes: 55, items: [
            item("w-marina-b", 0, "back-squat", same(4, 10, 40)), item("w-marina-b", 1, "romanian-deadlift", same(3, 12, 12)),
            item("w-marina-b", 2, "barbell-hip-thrust", same(3, 12, 40)), item("w-marina-b", 3, "leg-extension", same(3, 12, 30)),
            item("w-marina-b", 4, "standing-calf-raise", same(3, 15, 30)),
        ], lastSessionAt: at(12, 2, 18, 0)))
        add(Workout(id: "w-marina-c", memberId: m, name: "C — Costas e ombros", manualMinutes: 50, items: [
            item("w-marina-c", 0, "lat-pulldown", same(4, 10, 35)), item("w-marina-c", 1, "seated-cable-row", same(3, 12, 30)),
            item("w-marina-c", 2, "overhead-press", same(3, 10, 20)), item("w-marina-c", 3, "lateral-raise", same(3, 12, 5)),
            item("w-marina-c", 4, "face-pull", same(3, 15, 10)),
        ], lastSessionAt: at(12, 4, 18, 0)))
        d.plans[m] = WorkoutPlan(id: "p-marina", memberId: m, name: "Semana ABC", model: .weekly([
            .mon: WeeklySlot(workoutId: "w-marina-a", time: "18:00"), .wed: WeeklySlot(workoutId: "w-marina-b", time: "18:00"),
            .fri: WeeklySlot(workoutId: "w-marina-c", time: "18:00"),
        ]))

        // Histórico do Pullover com halter de Guilherme (1RM estimado 16 → 19,5 kg; por halter), como o protótipo (r09).
        func h(_ id: String, _ d: Date, _ w: String, _ sets: [(Double, Int)], note: String? = nil) -> ExerciseHistoryEntry {
            ExerciseHistoryEntry(sessionId: id, date: d, workoutName: w, sets: sets.map { LoggedSet(loadKg: $0.0, reps: $0.1) }, note: note)
        }
        d.histories[g] = ["dumbbell-pullover": [
            h("s-1104", at(11, 4, 7, 30), "Puxar 1", [(12, 10), (12, 10), (12, 10)]),
            h("s-1111", at(11, 11, 7, 30), "Puxar 1", [(12, 12), (12, 12), (12, 11)]),
            h("s-1118", at(11, 18, 7, 30), "Puxar 1", [(13, 10), (13, 10), (13, 9)]),
            h("s-1125", at(11, 25, 7, 30), "Puxar 1", [(14, 10), (14, 10), (13, 10)]),
            h("s-1128", at(11, 28, 7, 30), "Treino livre", [(14, 11), (14, 10), (14, 9)]),
            h("s-1202", at(12, 2, 7, 30), "Puxar 1", [(14, 12), (14, 12), (14, 12), (14, 10)], note: "banco no furo 3; segurar 1 s embaixo."),
        ], "barbell-curl": [
            // Última vez 26 × 8 (1RM estimado 33 kg, como o protótipo r11); a marca de 25 × 12 é de antes.
            h("s-1125c", at(11, 25, 7, 30), "Puxar 1", [(25, 12), (25, 10), (25, 10)]),
            h("s-1202c", at(12, 2, 7, 30), "Puxar 1", [(26, 8), (25, 9), (25, 9)]),
        ], "pull-up": [
            ExerciseHistoryEntry(sessionId: "s-1202p", date: at(12, 2, 7, 30), workoutName: "Puxar 1",
                                 sets: [6, 5, 6, 5].map { LoggedSet(reps: $0) }),
        ]]
        // Theo: a remada do "Corpo todo A" (1RM estimado 8,5 kg).
        d.histories[t] = ["one-arm-dumbbell-row": [
            h("s-theo-1203", at(12, 3, 17, 0), "Corpo todo A", [(6, 12), (6, 12), (6, 12)]),
        ]]
        d.recent[g] = ["one-arm-dumbbell-row", "dumbbell-pullover", "seated-cable-row", "barbell-bent-over-row", "fam-inverted-row"]
        return d
    }
}
