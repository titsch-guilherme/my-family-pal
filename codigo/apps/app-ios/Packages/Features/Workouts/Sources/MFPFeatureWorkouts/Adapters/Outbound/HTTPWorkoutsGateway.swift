import Foundation
import MFPContracts
import MFPNetworking

/// Adaptador HTTP do [WorkoutsGateway] sobre `MFPNetworking` e os contratos `codigo/contratos/health` (quem é o
/// membro e a família vem do servico-identidade-familia). O catálogo base (ART-EXERCICIOS) do app completa músculos
/// secundários e passos que a busca não traz.
public actor HTTPWorkoutsGateway: WorkoutsGateway {
    private let client: APIClient
    private let locale: String
    private let encoder = JSONEncoder()
    private var context: Viewer?
    /// Goes up when a person leaves the account: an answer asked before that is not kept for the next one (DIV-1617).
    private var account = 0
    private var exerciseCache: [String: Exercise] = [:]
    private struct LibraryDownload { let id: UUID, at: Date, task: Task<[ExerciseListItemDTO], any Error> }
    private var libraryCache: [String: LibraryDownload] = [:]
    static let libraryTTL: TimeInterval = 60
    /// Family exercises created here that the service does not list yet: its read side answers a little after the command,
    /// and that copy of the library would hide them for a minute (DIV-2303).
    private var created: [String: (exercise: Exercise, at: Date)] = [:]
    /// Past this the service is right: the exercise may have been deleted on another device.
    static let createdTTL: TimeInterval = 300

    /// `timeZone`: the device zone sent in `X-Time-Zone` on every health call (DEC-120), whatever chain the client has.
    public init(client: APIClient, locale: String = "pt-BR", timeZone: @escaping @Sendable () -> TimeZone = { TimeZone.current }) {
        self.client = client.adding([TimeZoneMiddleware(timeZone: timeZone)])
        self.locale = locale
    }

    // MARK: Transporte

    private func mapped<T>(_ block: () async throws -> T) async throws -> T {
        do { return try await block() } catch let error as APIError { throw Self.domainError(error) }
    }

    static func domainError(_ error: APIError) -> WorkoutsError {
        switch error {
        case .problem(let p):
            let kind: WorkoutsError.Kind = switch p.status {
            case 403: .forbidden
            case 404: .notFound
            case 409: .conflict
            case 400, 422: .validation
            default: .network
            }
            return WorkoutsError(kind, p.code)
        case .unexpectedStatus(403): return WorkoutsError(.forbidden)
        case .unexpectedStatus(404): return WorkoutsError(.notFound)
        case .unexpectedStatus(409): return WorkoutsError(.conflict)
        default: return WorkoutsError(.network)
        }
    }

    /// A query of `aggregateId`, when it has one, waits for the version this run wrote of it (ADR-0078).
    private func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String], of aggregateId: String? = nil) async throws -> T {
        try await mapped {
            try await client.written.read(aggregateId) { [client] minVersion in
                try await client.send(.query(path, queryItems: params.withMinVersion(minVersion).sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
            }
        }
    }

    @discardableResult
    private func command<B: Encodable>(_ path: String, _ body: B, idempotencyKey: String? = nil) async throws -> Data {
        let data = try encoder.encode(body)
        return try await mapped { try await client.sendRaw(.command(path, body: data, idempotencyKey: idempotencyKey)) }
    }

    /// The commands and queries of a screen use the family its load read, without asking again.
    private func known() async throws -> Viewer {
        if let context { return context }
        return try await viewer()
    }

    private func familyId() async throws -> String { try await known().familyId }

    /// `aggregateId` do `CommandAccepted`: vem sempre nos commands que criam (DEC-050); sem ele, a resposta é inválida.
    static func aggregateId(_ data: Data) throws -> String {
        guard let id = (try? JSONDecoder().decode(CommandAccepted.self, from: data))?.aggregateId, !id.isEmpty else {
            throw WorkoutsError(.network, "CommandAccepted sem aggregateId")
        }
        return id
    }

    /// Resposta do CopyWorkout (DEC-050): a cópia em `aggregateId` e os treinos e o plano novos em `result`.
    static func copyResult(_ data: Data) throws -> WorkoutCopy {
        guard let a = try? JSONDecoder().decode(CopyWorkoutAccepted.self, from: data) else {
            throw WorkoutsError(.network, "CopyWorkout sem result")
        }
        return WorkoutCopy(workoutIds: a.result.workoutIds, planId: a.result.planId)
    }

    /// Resposta do FinishWorkoutSession (`x-result`): próximo treino e treino criado. Os commands StartWorkoutSession e
    /// LogWorkoutSet não saem do iOS: a sessão em andamento vive no aparelho (ADR-0038) e só o fim é enviado.
    static func finishResult(_ data: Data) throws -> SessionFinish {
        guard let a = try? JSONDecoder().decode(FinishWorkoutSessionAccepted.self, from: data) else {
            throw WorkoutsError(.network, "FinishWorkoutSession sem CommandAccepted")
        }
        return SessionFinish(nextWorkoutId: a.result?.nextWorkoutId, createdWorkoutId: a.result?.createdWorkoutId)
    }

    // MARK: Mapeamento (valores desconhecidos caem em `other`/peso e repetições)

    static func muscle(_ v: String) -> MuscleGroup? { MuscleGroup(rawValue: v) }
    static func equipment(_ v: String) -> Equipment { Equipment(rawValue: v) ?? .other }
    static func logType(_ v: String) -> LogType { LogType(rawValue: v) ?? .weightReps }
    /// `timerMode` of the contract; nil when the service did not say (the type of record decides).
    static func stopwatch(_ v: String?) -> Bool? { v.map { $0 == "stopwatch" } }
    static func timerMode(_ e: Exercise) -> String? { e.logType.hasDuration ? (e.usesStopwatch ? "stopwatch" : "countdown") : nil }
    static func date(_ v: String?) -> Date? {
        guard let v else { return nil }
        return (try? Date.ISO8601FormatStyle(includingFractionalSeconds: true).parse(v)) ?? (try? Date.ISO8601FormatStyle().parse(v))
    }
    static func iso(_ d: Date) -> String { d.formatted(Date.ISO8601FormatStyle(includingFractionalSeconds: true)) }
    static func group(_ v: Int?) -> String? { v.map { "ss-\($0)" } }

    /// Números de superset do corpo do command: 1, 2, … por ordem de aparição.
    static func groups(_ ids: [String?]) -> [Int?] {
        var map: [String: Int] = [:]
        return ids.map { id in
            guard let id else { return nil }
            if let n = map[id] { return n }
            map[id] = map.count + 1
            return map[id]
        }
    }

    func exercise(_ d: ExerciseListItemDTO) -> Exercise {
        let base = BaseExerciseCatalog.all.first { $0.id == d.exerciseId }
        let family = d.origin == "family"
        return Exercise(id: d.exerciseId, names: family ? .init(d.name) : (base?.names ?? .init(d.name)), synonyms: base?.synonyms ?? .init([]),
                        primary: d.primaryMuscles.compactMap(Self.muscle), secondary: d.secondaryMuscles?.compactMap(Self.muscle) ?? base?.secondary ?? [],
                        equipment: Self.equipment(d.equipment), logType: Self.logType(d.logType), origin: family ? .family : .base,
                        steps: base?.steps ?? .init([]), curated: base?.curated, stopwatch: Self.stopwatch(d.timerMode) ?? base?.stopwatch)
    }

    static func body(_ items: [WorkoutItem]) -> [WorkoutExerciseInputDTO] {
        let g = groups(items.map(\.supersetId))
        return items.enumerated().map { i, it in
            WorkoutExerciseInputDTO(exerciseId: it.exercise.id,
                                    sets: it.sets.map { WorkoutSetTargetDTO(reps: $0.reps, durationSeconds: $0.durationSeconds, loadKg: $0.loadKg) },
                                    restSeconds: it.restSeconds, supersetGroup: g[i])
        }
    }

    // MARK: Quem é o membro

    /// Asked again on each load of a screen: an invite moves the person to another family without leaving the account
    /// (DIV-2101). Without network, who the person was still answers.
    public func viewer() async throws -> Viewer {
        let asked = account
        do { return try await readViewer(asked) } catch let error as WorkoutsError where error.kind == .network {
            if asked == account, let context { return context }
            throw error
        }
    }

    private func readViewer(_ asked: Int) async throws -> Viewer {
        let first: MyContextDTO = try await query(FamilyContracts.getMyContextPath, [:])
        // Whose account it is comes in the first read. If this run wrote that account (an invite just accepted), the read
        // that counts waits for it (ADR-0078): the first one may still bring the previous family (DIV-2108).
        let d = await client.written.minVersion(first.userId) == nil ? first : try await query(FamilyContracts.getMyContextPath, [:], of: first.userId)
        guard let f = d.family else { throw WorkoutsError(.forbidden) }
        let v = Viewer(familyId: f.familyId, memberId: f.memberId, kind: f.kind == "dependent" ? .dependent : .adult, isAdmin: f.role == "admin")
        if asked == account {
            if let context, context.familyId != v.familyId { exerciseCache = [:]; libraryCache = [:]; created = [:] }
            context = v
        }
        return v
    }

    public func signedOut() {
        account += 1
        context = nil
        exerciseCache = [:]
        libraryCache = [:]
        created = [:]
    }

    public func members() async throws -> [HealthMember] {
        let v = try await known()
        var out: [HealthMember] = []
        var next: String?
        repeat {
            var params = ["familyId": v.familyId, "limit": "100"]
            if let next { params["nextToken"] = next }
            let page: ListFamilyMembersResponse = try await query(FamilyContracts.listFamilyMembersPath, params, of: v.familyId)
            for m in page.items where m.status == "active" {
                out.append(HealthMember(id: m.memberId, name: m.displayName, kind: m.kind == "dependent" ? .dependent : .adult,
                                        hasAccount: m.hasLinkedAccount ?? (m.kind != "dependent"),
                                        guardians: (m.isGuardianOf ?? false) ? [v.memberId] : [], avatarTone: out.count % 4 + 1))
            }
            next = page.nextToken
        } while next != nil
        return out
    }

    // MARK: Biblioteca

    public func exercises() async throws -> [Exercise] {
        let asked = account
        var out = try await library(memberId: nil).map(exercise)
        guard asked == account else { return out }
        let listed = Set(out.map(\.id))
        created = created.filter { !listed.contains($0.key) && Date.now.timeIntervalSince($0.value.at) < Self.createdTTL }
        out += created.values.sorted { $0.at < $1.at }.map(\.exercise)
        for e in out { exerciseCache[e.id] = e }
        return out
    }

    /// Todos os usados pelo membro, os mais recentes primeiro (a biblioteca vem em ordem alfabética: todas as páginas).
    public func recentExerciseIds(memberId: String) async throws -> [String] {
        try await library(memberId: memberId).compactMap { d in Self.date(d.lastUsedAt).map { (id: d.exerciseId, at: $0) } }
            .sorted { $0.at > $1.at }.map(\.id)
    }

    /// A biblioteca inteira, com `nextToken` até o fim, guardada por um minuto (ADR-0076): digitar na busca não baixa de
    /// novo. A lista pedida com um membro traz os mesmos exercícios e serve também a quem não precisa do último uso.
    private func library(memberId: String?) async throws -> [ExerciseListItemDTO] {
        let fresh = libraryCache.filter { Date.now.timeIntervalSince($0.value.at) < Self.libraryTTL }
        libraryCache = fresh
        let key = memberId ?? ""
        if let hit = fresh[key] ?? (memberId == nil ? fresh.values.first : nil) { return try await hit.task.value }
        let task = Task { try await self.downloadLibrary(memberId: memberId) }
        let entry = LibraryDownload(id: UUID(), at: .now, task: task)
        libraryCache[key] = entry
        do { return try await task.value } catch {
            if libraryCache[key]?.id == entry.id { libraryCache[key] = nil }
            throw error
        }
    }

    private func downloadLibrary(memberId: String?) async throws -> [ExerciseListItemDTO] {
        let fid = try await familyId()
        var out: [ExerciseListItemDTO] = []
        var next: String?
        repeat {
            var params = ["familyId": fid, "locale": locale, "limit": "100"]
            if let memberId { params["memberId"] = memberId }
            if let next { params["nextToken"] = next }
            let page: SearchExercisesResponse = try await query(HealthWorkoutsContracts.searchExercisesPath, params)
            out += page.items
            next = page.nextToken
        } while next != nil
        return out
    }

    public func createCustomExercise(_ e: Exercise) async throws -> Exercise {
        let asked = account
        let fid = try await familyId()
        let data = try await command(HealthWorkoutsContracts.createCustomExercisePath, CreateCustomExerciseRequest(
            familyId: fid, name: e.names.pt, primaryMuscles: e.primary.map(\.rawValue), secondaryMuscles: e.secondary.map(\.rawValue),
            equipment: e.equipment.rawValue, logType: e.logType.rawValue, timerMode: Self.timerMode(e), duplicatedFrom: nil), idempotencyKey: e.id)
        let id = try Self.aggregateId(data)
        let new = Exercise(id: id, names: e.names, primary: e.primary, secondary: e.secondary, equipment: e.equipment, logType: e.logType,
                           origin: .family, steps: e.steps, createdBy: e.createdBy, stopwatch: e.stopwatch)
        if asked == account { exerciseCache[id] = new; created[id] = (new, .now) }
        libraryCache = [:]
        return new
    }

    public func updateCustomExercise(_ e: Exercise) async throws {
        let fid = try await familyId()
        try await command(HealthWorkoutsContracts.updateCustomExercisePath, UpdateCustomExerciseRequest(
            familyId: fid, exerciseId: e.id, name: e.names.pt, primaryMuscles: e.primary.map(\.rawValue),
            secondaryMuscles: e.secondary.map(\.rawValue), equipment: e.equipment.rawValue, logType: e.logType.rawValue))
        created[e.id]?.exercise = e
        libraryCache = [:]
    }

    public func deleteCustomExercise(id: String) async throws {
        let fid = try await familyId()
        try await command(HealthWorkoutsContracts.deleteCustomExercisePath, ["familyId": fid, "exerciseId": id])
        created[id] = nil
        libraryCache = [:]
    }

    public func workoutsUsing(exerciseId: String) async throws -> Int {
        // O contrato não tem uma query de uso; conta nos treinos dos membros visíveis.
        var count = 0
        for m in try await members() {
            count += try await workouts(memberId: m.id).filter { $0.items.contains { $0.exercise.id == exerciseId } }.count
        }
        return count
    }

    public func history(memberId: String, exerciseId: String) async throws -> [ExerciseHistoryEntry] {
        let fid = try await familyId()
        var out: [ExerciseHistoryEntry] = []
        var next: String?
        repeat {
            var params = ["familyId": fid, "memberId": memberId, "exerciseId": exerciseId, "limit": "100"]
            if let next { params["nextToken"] = next }
            let page: ExerciseHistoryResponse = try await query(HealthWorkoutsContracts.getExerciseHistoryPath, params)
            out += page.items.map { h in
                ExerciseHistoryEntry(sessionId: h.sessionId, date: Self.date(h.performedAt) ?? .distantPast, workoutName: h.workoutName ?? "",
                                     sets: h.sets.sorted { $0.setIndex < $1.setIndex }.map { LoggedSet(loadKg: $0.loadKg, reps: $0.reps, durationSeconds: $0.durationSeconds) },
                                     note: h.note)
            }
            next = page.nextToken
        } while next != nil
        return out
    }

    // MARK: Treinos e plano

    public func workouts(memberId: String) async throws -> [Workout] {
        let fid = try await familyId()
        if exerciseCache.isEmpty { _ = try await exercises() }
        let list: ListWorkoutsResponse = try await query(HealthWorkoutsContracts.listWorkoutsPath, ["familyId": fid, "memberId": memberId, "limit": "100"])
        var out: [Workout] = []
        for item in list.items {
            let d: WorkoutDTO = try await query(HealthWorkoutsContracts.getWorkoutPath, ["familyId": fid, "workoutId": item.workoutId])
            let items = d.exercises.enumerated().map { i, x in
                let e = exerciseCache[x.exerciseId] ?? Exercise(id: x.exerciseId, names: .init(x.exerciseName), primary: [],
                                                                 equipment: Self.equipment(x.equipment), logType: Self.logType(x.logType), origin: .family,
                                                                 stopwatch: Self.stopwatch(x.timerMode))
                return WorkoutItem(id: "\(d.workoutId)-\(i)", exercise: e,
                                   sets: x.sets.map { SetTarget(reps: $0.reps, durationSeconds: $0.durationSeconds, loadKg: $0.loadKg) },
                                   restSeconds: x.restSeconds, supersetId: Self.group(x.supersetGroup))
            }
            out.append(Workout(id: d.workoutId, memberId: d.memberId, name: d.name,
                               manualMinutes: d.estimatedMinutesSource == "manual" ? d.estimatedMinutes : nil, items: items,
                               lastSessionAt: Self.date(item.lastSessionAt), copiedFrom: d.copiedFrom))
        }
        return out
    }

    @discardableResult
    public func saveWorkout(_ w: Workout) async throws -> String {
        let fid = try await familyId()
        let existing = try await workouts(memberId: w.memberId).contains { $0.id == w.id }
        if existing {
            try await command(HealthWorkoutsContracts.updateWorkoutPath, UpdateWorkoutRequest(
                familyId: fid, workoutId: w.id, name: w.name, estimatedMinutes: w.manualMinutes, exercises: Self.body(w.items)))
            return w.id
        }
        return try await createWorkout(w, placement: nil)
    }

    @discardableResult
    public func createWorkout(_ w: Workout, placement: PlanPlacement?) async throws -> String {
        let place: PlanPlacementDTO? = switch placement {
        case nil: nil
        case .cycleEnd?: PlanPlacementDTO(cycle: "end")
        case .weekday(let d)?: PlanPlacementDTO(weekday: d.rawValue)
        }
        // O id provisório só serve de chave de idempotência; o treino fica com o do serviço.
        return try Self.aggregateId(try await command(HealthWorkoutsContracts.createWorkoutPath, CreateWorkoutRequest(
            familyId: try await familyId(), memberId: w.memberId, name: w.name, estimatedMinutes: w.manualMinutes, exercises: Self.body(w.items),
            placement: place), idempotencyKey: w.id))
    }

    public func deleteWorkout(id: String) async throws {
        let fid = try await familyId()
        try await command(HealthWorkoutsContracts.deleteWorkoutPath, ["familyId": fid, "workoutId": id])
    }

    public func trainingDefaults(memberId: String) async throws -> TrainingDefaults {
        let fid = try await familyId()
        let d: TrainingDefaultsDTO = try await query(HealthWorkoutsContracts.getTrainingDefaultsPath, ["familyId": fid, "memberId": memberId])
        return TrainingDefaults(sets: d.sets, reps: d.reps, durationSeconds: d.durationSeconds, restSeconds: d.restSeconds)
    }

    public func plan(memberId: String) async throws -> WorkoutPlan? {
        let fid = try await familyId()
        let d: GetWorkoutPlanResponse = try await query(HealthWorkoutsContracts.getWorkoutPlanPath, ["familyId": fid, "memberId": memberId])
        guard let a = d.active else { return nil }
        if a.model == "weekly" {
            var days: [Weekday: WeeklySlot] = [:]
            for day in a.days ?? [] { if let wd = Weekday(rawValue: day.weekday) { days[wd] = WeeklySlot(workoutId: day.workoutId, time: day.time) } }
            return WorkoutPlan(id: a.planId, memberId: memberId, name: a.name, model: .weekly(PlanRules.weekly([:]).merging(days) { $1 }),
                               createdBy: a.createdBy)
        }
        let cycle = (a.cycle ?? []).map { $0.workoutId.map(CycleSlot.workout) ?? .rest }
        var lastDone: Int?
        if let p = d.next?.position, !cycle.isEmpty {
            let back = (d.next?.restSuggestedBefore ?? 0) + 1
            lastDone = d.next?.restSuggestedBefore == nil && p == 0 ? nil : ((p - back) % cycle.count + cycle.count) % cycle.count
        }
        return WorkoutPlan(id: a.planId, memberId: memberId, name: a.name, model: .cycle(cycle), lastDonePosition: lastDone, createdBy: a.createdBy)
    }

    @discardableResult
    public func savePlan(_ p: WorkoutPlan) async throws -> String { try await setPlan(p, planId: p.id, key: nil) }

    /// The service gives the id: a `planId` it does not know is refused with `plan-not-found`.
    @discardableResult
    public func createPlan(_ p: WorkoutPlan) async throws -> String { try await setPlan(p, planId: nil, key: p.id) }

    private func setPlan(_ p: WorkoutPlan, planId: String?, key: String?) async throws -> String {
        let fid = try await familyId()
        let body: WorkoutPlanBodyDTO = switch p.model {
        case .cycle(let c): WorkoutPlanBodyDTO(name: p.name, model: "cycle", days: nil, cycle: c.map { PlanCycleSlotDTO(workoutId: $0.workoutId) })
        case .weekly(let d): WorkoutPlanBodyDTO(name: p.name, model: "weekly",
                                                days: Weekday.allCases.map { PlanDayDTO(weekday: $0.rawValue, workoutId: d[$0]?.workoutId, time: d[$0]?.time) },
                                                cycle: nil)
        }
        return try Self.aggregateId(try await command(HealthWorkoutsContracts.setWorkoutPlanPath,
                                                      SetWorkoutPlanRequest(familyId: fid, memberId: p.memberId, planId: planId, plan: body),
                                                      idempotencyKey: key))
    }

    public func removeFromPlan(_ p: WorkoutPlan, position: Int) async throws {
        let fid = try await familyId()
        try await command(HealthWorkoutsContracts.removeWorkoutFromPlanPath, p.isCycle
            ? RemoveWorkoutFromPlanRequest(familyId: fid, planId: p.id, position: position)
            : RemoveWorkoutFromPlanRequest(familyId: fid, planId: p.id, weekday: Weekday.allCases[position].rawValue))
    }

    public func plans(memberId: String) async throws -> PlanShelf {
        let r: ListWorkoutPlansResponse = try await query(HealthWorkoutsContracts.listWorkoutPlansPath,
                                                          ["familyId": try await familyId(), "memberId": memberId])
        return PlanShelf(active: r.active.map(Self.summary), saved: r.saved.map(Self.summary), free: r.freeWorkouts.map {
            FreeWorkout(id: $0.workoutId, name: $0.name, exerciseCount: $0.exerciseCount, minutes: $0.estimatedMinutes, lastSessionAt: Self.date($0.lastSessionAt))
        })
    }

    static func summary(_ d: WorkoutPlanSummaryDTO) -> PlanSummary {
        PlanSummary(id: d.planId, memberId: d.memberId, name: d.name, weekly: d.model == "weekly", days: d.days, workouts: d.workouts, rests: d.rests,
                    updatedAt: date(d.updatedAt) ?? .distantPast, slots: d.positions.map {
            PlanSlot(weekday: $0.weekday.flatMap(Weekday.init(rawValue:)), workoutName: $0.workoutId == nil ? nil : $0.workoutName ?? "",
                     exerciseCount: $0.exerciseCount ?? 0)
        })
    }

    public func archivePlan(id: String) async throws {
        try await command(HealthWorkoutsContracts.archiveWorkoutPlanPath, ["familyId": try await familyId(), "planId": id])
    }

    public func choosePlan(id: String, memberId: String) async throws {
        try await command(HealthWorkoutsContracts.chooseWorkoutPlanPath, ["familyId": try await familyId(), "memberId": memberId, "planId": id])
    }

    public func deletePlan(id: String) async throws {
        try await command(HealthWorkoutsContracts.deleteWorkoutPlanPath, ["familyId": try await familyId(), "planId": id])
    }

    @discardableResult
    public func copyPlan(_ planId: String, to memberId: String) async throws -> WorkoutCopy {
        let fid = try await familyId()
        return try Self.copyResult(try await command(HealthWorkoutsContracts.copyWorkoutPath,
                                                     CopyWorkoutRequest(familyId: fid, scope: "plan", sourceId: planId, targetMemberId: memberId)))
    }

    @discardableResult
    public func copyWorkout(_ workoutId: String, to memberId: String) async throws -> WorkoutCopy {
        let fid = try await familyId()
        return try Self.copyResult(try await command(HealthWorkoutsContracts.copyWorkoutPath,
                                                     CopyWorkoutRequest(familyId: fid, scope: "workout", sourceId: workoutId, targetMemberId: memberId)))
    }

    // MARK: Sessões

    static func finishRequest(_ s: WorkoutSession, familyId: String, options: SaveOptions) -> FinishWorkoutSessionRequest {
        let g = groups(s.exercises.map(\.supersetId))
        let finished = s.endedAt ?? s.lastActivityAt
        let paused = Int(SessionPause.pausedSeconds(s, at: finished).rounded())
        // Séries registradas antes de o campo existir contam no fim da sessão (cr01 SAU-001).
        let at = { (set: SessionSet) in iso(min(max(set.completedAt ?? finished, s.startedAt), finished)) }
        // Todas as séries vão, no lugar delas: só as feitas levam `completedAt`; as outras dizem ao treino que não se
        // perderam com "Atualizar o treino" (DIV-165, como o Android).
        let exercises = s.exercises.enumerated().map { i, ex in
            FinishSessionExerciseDTO(exerciseId: ex.exercise.id, exerciseName: ex.exercise.names.pt,
                                     sets: ex.sets.enumerated().map { k, set in
                                         HistorySetDTO(setIndex: k, reps: set.value.reps, durationSeconds: set.value.durationSeconds, loadKg: set.value.loadKg,
                                                       completedAt: set.done ? at(set) : nil)
                                     },
                                     restSeconds: ex.restSeconds, supersetGroup: g[i], note: ex.note.isEmpty ? nil : ex.note,
                                     skipped: ex.skipped ? true : nil,
                                     // O trocado hoje diz de quem é o lugar, e o acrescentado hoje, que não tem (DIV-166).
                                     replacesExerciseId: ex.swappedFrom.map { .some($0.id) } ?? (ex.addedToday ? .some(nil) : nil),
                                     replaced: ex.isReplaced ? true : nil)
        }
        return FinishWorkoutSessionRequest(familyId: familyId, memberId: s.memberId, sessionId: s.id, workoutId: s.workoutId,
                                           startedAt: iso(s.startedAt), finishedAt: iso(finished), exercises: exercises,
                                           note: s.note.isEmpty ? nil : s.note,
                                           updateWorkout: options.updateWorkout ? true : nil, useTodayLoadsAsTargets: options.useTodayLoads ? true : nil,
                                           saveAsNewWorkoutName: options.newWorkoutName,
                                           recordedBy: s.recordedBy == s.memberId ? nil : s.recordedBy,
                                           pausedSeconds: paused > 0 ? paused : nil)
    }

    public func finishSession(_ s: WorkoutSession, options: SaveOptions) async throws -> SessionFinish {
        let fid = try await familyId()
        // A chave de idempotência é a própria sessão: retomada e envio sem rede não duplicam (RN-SAU-EXECUCAO-010).
        defer { libraryCache = [:] }
        return try Self.finishResult(try await command(HealthWorkoutsContracts.finishWorkoutSessionPath, Self.finishRequest(s, familyId: fid, options: options), idempotencyKey: s.id))
    }

    public func discardSession(id: String) async throws {
        let fid = try await familyId()
        try await command(HealthWorkoutsContracts.discardWorkoutSessionPath, ["familyId": fid, "sessionId": id])
    }

    public func savedSession(id: String) async throws -> SavedSession {
        let fid = try await familyId()
        let d: WorkoutSessionSummaryResponse = try await query(HealthWorkoutsContracts.getWorkoutSessionSummaryPath, ["familyId": fid, "sessionId": id], of: id)
        // Os nomes e o tipo de registro vêm da biblioteca; sem ela, ou com o exercício excluído, ficam os da sessão.
        let library = (try? await exercises()) ?? []
        return try Self.savedSession(d, library: library)
    }

    static func savedSession(_ d: WorkoutSessionSummaryResponse, library: [Exercise]) throws -> SavedSession {
        guard let performed = date(d.performedAt) else { throw WorkoutsError(.network, "GetWorkoutSessionSummary sem performedAt") }
        let g = d.exercises.map { group($0.supersetGroup) }
        let exercises = d.exercises.enumerated().map { i, wire -> SessionExercise in
            let e = library.first { $0.id == wire.exerciseId } ?? unknown(wire)
            let ordered = wire.sets.sorted { $0.setIndex < $1.setIndex }
            let values = ordered.map { LoggedSet(loadKg: $0.loadKg, reps: $0.reps, durationSeconds: $0.durationSeconds) }
            let done = ordered.map { $0.completedAt != nil }
            let records = SavedRecords.sets(zip(values, done).map { $1 ? $0 : nil }, kinds: d.records.filter { $0.exerciseId == wire.exerciseId }.map(\.kind))
            let sets = values.indices.map { k in
                SessionSet(target: SetTarget(reps: values[k].reps, durationSeconds: values[k].durationSeconds, loadKg: values[k].loadKg), value: values[k],
                           done: done[k], record: records.contains(k), completedAt: date(ordered[k].completedAt))
            }
            let from = d.workoutChanges?.swaps.first { $0.to == wire.exerciseName || e.names.pt == $0.to || e.names.en == $0.to }?.from
            return SessionExercise(id: "\(d.sessionId)-\(i)", exercise: e, sets: sets, restSeconds: wire.restSeconds ?? 90, supersetId: g[i],
                                   skipped: wire.skipped ?? false, swappedFrom: from.map { named($0, in: library, like: e) }, note: wire.note ?? "")
        }
        let summary = SessionSummary(durationMinutes: d.durationMinutes, volumeKg: d.volumeKg, sets: d.setCount, primary: Set(d.musclesPrimary.compactMap(muscle)),
                                     secondary: Set(d.musclesSecondary.compactMap(muscle)), exercises: exercises)
        let changes = d.workoutChanges.map { c in
            SavedChanges(swaps: c.swaps.map { .init(from: $0.from, to: $0.to) }, rests: c.rests.map { .init(exercise: $0.exerciseName, seconds: $0.restSeconds) },
                         supersets: c.supersets, other: c.other, loadsDiffer: c.loadsDiffer)
        }
        return SavedSession(id: d.sessionId, memberId: d.memberId, workoutName: d.workoutName, performedAt: performed, summary: summary, changes: changes,
                            canSaveAsWorkout: d.canSaveAsWorkout ?? false)
    }

    /// Exercício que a biblioteca não tem mais: o nome da época, e o tipo de registro pelo que as séries trazem.
    private static func unknown(_ d: FinishSessionExerciseDTO) -> Exercise {
        let timed = d.sets.contains { $0.durationSeconds != nil }, loaded = d.sets.contains { $0.loadKg != nil }
        return Exercise(id: d.exerciseId, names: .init(d.exerciseName ?? d.exerciseId), primary: [], equipment: .other,
                        logType: timed ? .duration : loaded ? .weightReps : .reps, origin: .family)
    }

    /// O exercício que saiu do treino vem só pelo nome.
    private static func named(_ name: String, in library: [Exercise], like e: Exercise) -> Exercise {
        library.first { $0.names.pt == name || $0.names.en == name }
            ?? Exercise(id: "", names: .init(name), primary: [], equipment: e.equipment, logType: e.logType, origin: .family)
    }

    public func takeToWorkout(sessionId: String, options: SaveOptions, key: String) async throws -> SavedTake {
        let fid = try await familyId()
        do {
            try await command(HealthWorkoutsContracts.updateWorkoutFromSessionPath,
                              UpdateWorkoutFromSessionRequest(familyId: fid, sessionId: sessionId, updateWorkout: options.updateWorkout ? true : nil,
                                                              useTodayLoadsAsTargets: options.useTodayLoads ? true : nil, saveAsNewWorkoutName: options.newWorkoutName),
                              idempotencyKey: key)
            return .updated
        } catch let e as WorkoutsError where e.code == "workout-changed" { return .workoutChanged }
    }
}
