import Foundation

// Sessão guiada (RN-SAU-EXECUCAO-001 a -011). Estado puro: a tela chama estas mutações e o adaptador guarda a sessão
// no aparelho a cada série (RN-SAU-EXECUCAO-010).

public struct SessionSet: Sendable, Equatable, Hashable, Codable {
    public var target: SetTarget
    /// Valores mostrados (sugeridos ou digitados) e, depois de feita, os registrados.
    public var value: LoggedSet
    public var done: Bool
    public var record: Bool
    /// Quando foi registrada: o FinishWorkoutSession só conta as séries que a trazem (cr01 SAU-001).
    public var completedAt: Date?
    public init(target: SetTarget, value: LoggedSet, done: Bool = false, record: Bool = false, completedAt: Date? = nil) {
        self.target = target; self.value = value; self.done = done; self.record = record; self.completedAt = completedAt
    }
}

public struct SessionExercise: Sendable, Equatable, Identifiable, Codable {
    public let id: String
    public var exercise: Exercise
    public var sets: [SessionSet]
    public var restSeconds: Int
    public var supersetId: String?
    public var skipped: Bool
    /// Nome no treino quando foi trocado só hoje ("Trocada hoje: no treino é …").
    public var swappedFrom: Exercise?
    /// Entrou só nesta sessão.
    public var addedToday: Bool
    public var note: String
    /// "Nota da última vez" (RN-SAU-EXECUCAO-009).
    public var lastNote: String?
    /// Sessões anteriores do exercício (sugestões e recordes).
    public var history: [ExerciseHistoryEntry]
    /// `false` enquanto o histórico não foi lido: a sessão abre sem esperar por ele (RN-SAU-EXECUCAO-010). Opcional
    /// para ler as sessões já guardadas no aparelho.
    public var historyRead: Bool?
    /// Descanso mudado hoje com "Usar {tempo} sempre" (RN-SAU-EXECUCAO-005).
    public var restChanged: Bool?
    /// Trocado hoje depois de ter séries feitas (RF-SAU-EXECUCAO-005 C09): fica na sessão só com elas, e quem tomou o
    /// lugar dele vem logo depois. Opcional, como os de baixo, para ler as sessões já guardadas no aparelho.
    public var replaced: Bool?
    /// Entrou por uma troca com a única série que tem, porque o de antes já tinha feito todas (C10): ela não volta com ele.
    public var extraSet: Bool?
    /// As séries começaram pelo padrão do app, sem o histórico: quando ele chega, vale a última sessão.
    public var usualValues: Bool?
    public init(id: String, exercise: Exercise, sets: [SessionSet], restSeconds: Int, supersetId: String? = nil, skipped: Bool = false,
                swappedFrom: Exercise? = nil, addedToday: Bool = false, note: String = "", lastNote: String? = nil,
                history: [ExerciseHistoryEntry] = [], historyRead: Bool? = nil) {
        self.historyRead = historyRead
        self.id = id; self.exercise = exercise; self.sets = sets; self.restSeconds = restSeconds; self.supersetId = supersetId
        self.skipped = skipped; self.swappedFrom = swappedFrom; self.addedToday = addedToday; self.note = note
        self.lastNote = lastNote; self.history = history
    }

    public var doneCount: Int { sets.filter(\.done).count }
    /// A série que "Remover série" tira: a última ainda por fazer, nunca a única do exercício (RF-SAU-EXECUCAO-003 C02).
    public var removableSet: Int? { sets.count > 1 ? sets.lastIndex { !$0.done } : nil }
    public var currentSetIndex: Int? { sets.firstIndex { !$0.done } }
    public var isComplete: Bool { !sets.isEmpty && sets.allSatisfy(\.done) }
    public var isReplaced: Bool { replaced == true }
    /// Com registro e não concluído: o segmento fica pela metade (RF-SAU-EXECUCAO-005 C06).
    public var isPartial: Bool { doneCount > 0 && !isComplete }
}

public struct RestState: Sendable, Equatable, Codable {
    public var endsAt: Date
    public var totalSeconds: Int
    /// Segundos que faltavam quando o descanso parou: sozinho ("Pausar" do contador) ou com o treino (RN-SAU-EXECUCAO-014).
    public var pausedLeft: Double?
    public var pausedWithWorkout: Bool?
    /// ±15 s somados neste descanso: "Usar {tempo} sempre" leva ao exercício (RN-SAU-EXECUCAO-005).
    public var adjustedBy: Int?
    /// O exercício cuja série começou o descanso.
    public var from: Int?
    public init(endsAt: Date, totalSeconds: Int, from: Int? = nil) { self.endsAt = endsAt; self.totalSeconds = totalSeconds; self.from = from }
    public var isPaused: Bool { pausedLeft != nil }
    public func remaining(at now: Date) -> Int {
        max(0, Int((pausedLeft ?? endsAt.timeIntervalSince(now)).rounded(.up)))
    }
}

public enum SessionState: String, Sendable, Equatable, Codable { case inProgress, completed, discarded }

public struct WorkoutSession: Sendable, Equatable, Identifiable, Codable {
    /// Whose session it is, kept with it on the device: without network after a restart the family is not known, and the
    /// session of a dependent still has to say whose it is (RN-SAU-EXECUCAO-010, RN-SAU-EXECUCAO-011).
    public struct Member: Sendable, Equatable, Codable {
        public let name: String
        /// A dependent gets no load suggestion (RN-SAU-EXECUCAO-015); `nil` in a session started by an older build.
        public let dependent: Bool?
        public init(name: String, dependent: Bool? = nil) { self.name = name; self.dependent = dependent }
    }

    public let id: String
    public var memberId: String
    /// Quem registrou (responsável conduzindo o dependente, RN-SAU-EXECUCAO-011).
    public var recordedBy: String
    public var workoutId: String?
    public var workoutName: String
    public var startedAt: Date
    public var lastActivityAt: Date
    public var endedAt: Date?
    public var currentIndex: Int
    public var exercises: [SessionExercise]
    public var note: String
    public var rest: RestState?
    public var state: SessionState
    /// Salva sem rede, aguardando envio (RN-SAU-EXECUCAO-010).
    public var synced: Bool
    /// Opções escolhidas ao salvar sem rede, reenviadas com a sessão.
    public var pendingOptions: SaveOptions?
    /// `nil` in a session started by an older build.
    public var member: Member?
    /// The signed-in user who saved it: only they send it (DEC-445); `nil` in what an older build left in the queue.
    public var savedBy: String?
    /// Treino em pausa desde (RF-SAU-EXECUCAO-011); `pausedTotal` soma as pausas já encerradas, em segundos.
    public var pausedAt: Date?
    public var pausedTotal: Double?
    /// Supersets mudados na sessão (RF-SAU-EXECUCAO-005 C07): a sessão não segue mais os do treino.
    public var regrouped: Bool?
    /// The clock of the set done by time that is running (RF-SAU-EXECUCAO-016); one at a time.
    public var timer: SetTimer?
    /// Version of the workout the session copied (DIV-2349); `nil` in a free workout and in a session started by an older build.
    public var workoutVersion: Int?
    public init(id: String, memberId: String, recordedBy: String, workoutId: String?, workoutName: String, startedAt: Date,
                exercises: [SessionExercise], currentIndex: Int = 0, workoutVersion: Int? = nil) {
        self.id = id; self.memberId = memberId; self.recordedBy = recordedBy; self.workoutId = workoutId; self.workoutName = workoutName
        self.startedAt = startedAt; self.lastActivityAt = startedAt; self.endedAt = nil; self.currentIndex = currentIndex
        self.exercises = exercises; self.note = ""; self.rest = nil; self.state = .inProgress; self.synced = true
        self.workoutVersion = workoutVersion
    }

    public var isFree: Bool { workoutId == nil }
    public var current: SessionExercise? { exercises.indices.contains(currentIndex) ? exercises[currentIndex] : nil }
    public var doneSets: Int { exercises.reduce(0) { $0 + $1.doneCount } }
    /// De um exercício pulado contam só as séries feitas: o total nunca fica abaixo das feitas.
    public var totalSets: Int { exercises.reduce(0) { $0 + ($1.skipped ? $1.doneCount : $1.sets.count) } }
    public var canSave: Bool { doneSets > 0 }
    public var recordCount: Int { exercises.reduce(0) { $0 + $1.sets.filter(\.record).count } }
}

public enum SessionRules {
    public static let restStep = 15
    public static let restMax = 600
    public static let noteMax = 500
    public static let forgottenAfter: TimeInterval = 6 * 3600

    /// Exercício da sessão a partir do treino, com os valores sugeridos (RN-SAU-EXECUCAO-003): o alvo da série; sem
    /// alvo de carga, a carga da mesma série na última sessão; senão, em branco.
    public static func sessionExercise(id: String, item: WorkoutItem, history: [ExerciseHistoryEntry]) -> SessionExercise {
        let last = history.max { $0.date < $1.date }
        let sets = item.sets.enumerated().map { i, t -> SessionSet in
            let lastSet = last.flatMap { $0.sets.indices.contains(i) ? $0.sets[i] : $0.sets.last }
            let load = item.exercise.logType.hasLoad ? (t.loadKg ?? lastSet?.loadKg) : nil
            return SessionSet(target: t, value: LoggedSet(loadKg: load, reps: t.reps ?? lastSet?.reps, durationSeconds: t.durationSeconds))
        }
        return SessionExercise(id: id, exercise: item.exercise, sets: sets, restSeconds: item.restSeconds, supersetId: item.supersetId,
                               lastNote: last?.note, history: history)
    }

    /// Início (RN-SAU-EXECUCAO-002): cópia do treino; sem treino, sessão livre vazia.
    public static func start(id: String, workout: Workout?, memberId: String, recordedBy: String, at now: Date, freeName: String,
                             history: [String: [ExerciseHistoryEntry]]) -> WorkoutSession {
        let exercises = (workout?.items ?? []).enumerated().map { i, item in
            var ex = sessionExercise(id: "\(id)-\(i)", item: item, history: history[item.exercise.id] ?? [])
            if history[item.exercise.id] == nil { ex.historyRead = false }
            return ex
        }
        return WorkoutSession(id: id, memberId: memberId, recordedBy: recordedBy, workoutId: workout?.id,
                              workoutName: workout?.name ?? freeName, startedAt: now, exercises: exercises, workoutVersion: workout?.version)
    }

    /// Someone edited the workout after the session copied it (RN-SAU-EXECUCAO-006). By version: the start is of the clock of
    /// this device and the edit of the clock of the service (DIV-2349). The hours are left for when one of the two is missing.
    public static func edited(_ workout: Workout, since s: WorkoutSession) -> Bool {
        if let now = workout.version, let copied = s.workoutVersion { return now > copied }
        return workout.updatedAt.map { $0 > s.startedAt } ?? false
    }

    /// Superset do exercício `index` (índices consecutivos), sem os trocados hoje que ficaram na sessão: esses estão fora
    /// dele, sozinhos (RF-SAU-EXECUCAO-005 C12).
    public static func group(of index: Int, in s: WorkoutSession) -> [Int] {
        s.exercises[index].isReplaced ? [index] : run(of: index, in: s).filter { !s.exercises[$0].isReplaced }
    }

    /// Os exercícios seguidos com o mesmo superset, com os trocados hoje no meio deles.
    static func run(of index: Int, in s: WorkoutSession) -> [Int] {
        guard let g = s.exercises[index].supersetId else { return [index] }
        var lo = index, hi = index
        while lo > 0, s.exercises[lo - 1].supersetId == g { lo -= 1 }
        while hi + 1 < s.exercises.count, s.exercises[hi + 1].supersetId == g { hi += 1 }
        return Array(lo...hi)
    }

    /// Quem está hoje no lugar do exercício: ele mesmo, ou o que veio depois do trocado.
    static func taker(of index: Int, in s: WorkoutSession) -> Int {
        var i = index
        while s.exercises[i].isReplaced, i + 1 < s.exercises.count { i += 1 }
        return i
    }

    /// Cada superset é uma sequência só: cortado por um exercício no meio, vira dois, e quem fica sem outro não tem nenhum.
    /// O serviço recusa o mesmo grupo em dois lugares (RN-SAU-TREINO-013).
    static func splitSupersets(_ s: inout WorkoutSession) {
        var seen: Set<String> = [], i = 0
        while i < s.exercises.count {
            guard let g = s.exercises[i].supersetId else { i += 1; continue }
            let run = run(of: i, in: s)
            var id: String? = g
            if run.filter({ !s.exercises[$0].isReplaced }).count < 2 { id = nil }
            else if seen.contains(g) { id = "\(g)-\(s.exercises[i].id)" }
            if let id { seen.insert(id) }
            for k in run { s.exercises[k].supersetId = id }
            i = (run.last ?? i) + 1
        }
    }

    /// Registra a série atual do exercício atual com os valores mostrados (botão, check da linha ou tecla de envio:
    /// RN-SAU-EXECUCAO-004). Num superset, segue para o próximo do grupo sem descanso; depois do último, o descanso é a
    /// soma do grupo (RN-SAU-TREINO-013). Fora do superset, o descanso do exercício começa sozinho.
    @discardableResult
    public static func logCurrentSet(_ s: inout WorkoutSession, value: LoggedSet? = nil, at now: Date) -> Bool {
        guard let ex = s.current, let i = ex.currentSetIndex else { return false }
        return logSet(&s, exercise: s.currentIndex, set: i, value: value, at: now)
    }

    @discardableResult
    public static func logSet(_ s: inout WorkoutSession, exercise e: Int, set i: Int, value: LoggedSet? = nil, at now: Date) -> Bool {
        guard s.exercises.indices.contains(e), s.exercises[e].sets.indices.contains(i) else { return false }
        // Registrar uma série retoma o treino em pausa (RN-SAU-EXECUCAO-014).
        SessionPause.resume(&s, at: now)
        if let value { s.exercises[e].sets[i].value = value }
        // Sem carga sugerida, as séries seguintes mostram a carga desta (RN-SAU-EXECUCAO-003, RF-SAU-EXECUCAO-002 C10).
        if s.exercises[e].exercise.logType.hasLoad, let load = s.exercises[e].sets[i].value.loadKg {
            for k in s.exercises[e].sets.indices where k > i && !s.exercises[e].sets[k].done && s.exercises[e].sets[k].value.loadKg == nil {
                s.exercises[e].sets[k].value.loadKg = load
            }
        }
        s.exercises[e].sets[i].done = true
        // Fazer uma série de um exercício pulado o traz de volta.
        s.exercises[e].skipped = false
        SetTimerRules.drop(&s, exercise: e, set: i)
        s.exercises[e].sets[i].completedAt = s.exercises[e].sets[i].completedAt ?? now
        recomputeRecords(&s, exercise: e)
        s.lastActivityAt = now
        let group = group(of: e, in: s)
        if group.count > 1, let pos = group.firstIndex(of: e), pos < group.count - 1 {
            s.currentIndex = group[pos + 1]
            s.rest = nil
            return true
        }
        let rest = group.count > 1 ? group.map { s.exercises[$0].restSeconds }.reduce(0, +) : s.exercises[e].restSeconds
        if group.count > 1 { s.currentIndex = group[0] }
        if s.exercises[s.currentIndex].currentSetIndex == nil, let next = nextPending(s, after: group.last ?? e) { s.currentIndex = next }
        s.rest = rest > 0 ? RestState(endsAt: now.addingTimeInterval(TimeInterval(rest)), totalSeconds: rest, from: e) : nil
        return true
    }

    /// Corrige uma série já feita: volume e recordes da sessão recalculados (RF-SAU-EXECUCAO-002 C07).
    public static func correct(_ s: inout WorkoutSession, exercise e: Int, set i: Int, value: LoggedSet) {
        guard s.exercises.indices.contains(e), s.exercises[e].sets.indices.contains(i) else { return }
        s.exercises[e].sets[i].value = value
        recomputeRecords(&s, exercise: e)
    }

    /// Os exercícios cujo histórico falta ler, o da tela primeiro.
    public static func withoutHistory(_ s: WorkoutSession) -> [String] {
        var ids: [String] = []
        for e in [s.current].compactMap({ $0 }) + s.exercises where e.historyRead == false && !ids.contains(e.exercise.id) { ids.append(e.exercise.id) }
        return ids
    }

    /// O que o histórico traz quando chega: os valores da última vez onde a série por fazer está em branco
    /// (RN-SAU-EXECUCAO-003), a última nota e os recordes das séries feitas.
    public static func withHistory(_ s: inout WorkoutSession, exerciseId: String, _ history: [ExerciseHistoryEntry]) {
        for i in s.exercises.indices where s.exercises[i].exercise.id == exerciseId && s.exercises[i].historyRead == false {
            let last = history.max { $0.date < $1.date }
            s.exercises[i].history = history
            s.exercises[i].historyRead = true
            s.exercises[i].lastNote = last?.note
            for k in s.exercises[i].sets.indices where !s.exercises[i].sets[k].done {
                let known = last.flatMap { $0.sets.indices.contains(k) ? $0.sets[k] : $0.sets.last }
                if s.exercises[i].usualValues == true, let known, s.exercises[i].sets[k].value == usual(s.exercises[i].exercise, last: nil) {
                    let value = usual(s.exercises[i].exercise, last: known)
                    s.exercises[i].sets[k] = SessionSet(target: target(value), value: value)
                }
                let value = s.exercises[i].sets[k].value
                if value.loadKg == nil, s.exercises[i].exercise.logType.hasLoad { s.exercises[i].sets[k].value.loadKg = known?.loadKg }
                if value.reps == nil { s.exercises[i].sets[k].value.reps = known?.reps }
            }
            s.exercises[i].usualValues = nil
            recomputeRecords(&s, exercise: i)
        }
    }

    /// A sessão com os supersets que o treino tem agora (DEC-524): feitos ou desfeitos no treino com a sessão aberta,
    /// aparecem nela. Só o agrupamento acompanha, e só enquanto o treino ainda tem os exercícios de que a sessão foi
    /// copiada (RN-SAU-EXECUCAO-002).
    public static func followSupersets(_ s: inout WorkoutSession, of items: [WorkoutItem]) {
        // Mudados na sessão, os supersets são os da pessoa hoje.
        if s.regrouped == true { return }
        var left = items
        var groups: [String?] = []
        for e in s.exercises {
            if e.addedToday || e.isReplaced { groups.append(nil); continue }
            let original = e.swappedFrom?.id ?? e.exercise.id
            guard let at = left.firstIndex(where: { $0.exercise.id == original }) else { return }
            groups.append(left.remove(at: at).supersetId)
        }
        guard left.isEmpty else { return }
        for i in groups.indices { s.exercises[i].supersetId = groups[i] }
        // O trocado que ficou divide o lugar com quem o tomou.
        for i in groups.indices where s.exercises[i].isReplaced { s.exercises[i].supersetId = groups[taker(of: i, in: s)] }
        splitSupersets(&s)
    }

    static func recomputeRecords(_ s: inout WorkoutSession, exercise e: Int) {
        // Histórico ainda não lido: os recordes ficam como estão até `withHistory`.
        guard s.exercises[e].historyRead != false else { return }
        var previous = s.exercises[e].history
        var sets = s.exercises[e].sets
        var today: [LoggedSet] = []
        for k in sets.indices {
            guard sets[k].done else { sets[k].record = false; continue }
            let compare = previous + (today.isEmpty ? [] : [ExerciseHistoryEntry(sessionId: "today", date: .distantFuture, workoutName: "", sets: today)])
            sets[k].record = !previous.isEmpty && Records.isRecord(sets[k].value, previous: compare)
            today.append(sets[k].value)
        }
        // A marca só vale para a melhor série da sessão em cada métrica: uma série que só bateu outra série de hoje
        // continua recorde (supera as anteriores); recordes antigos não mudam.
        previous.removeAll()
        s.exercises[e].sets = sets
    }

    static func nextPending(_ s: WorkoutSession, after index: Int) -> Int? {
        let order = Array(s.exercises.indices.dropFirst(index + 1)) + Array(s.exercises.indices.prefix(index + 1))
        return order.first { !s.exercises[$0].skipped && s.exercises[$0].currentSetIndex != nil }
    }

    /// ±15 s, entre 0 e 10 min (RN-SAU-EXECUCAO-005), também com o descanso parado.
    public static func adjustRest(_ s: inout WorkoutSession, by delta: Int, at now: Date) {
        guard var rest = s.rest else { return }
        let remaining = min(restMax, max(0, rest.remaining(at: now) + delta))
        rest.endsAt = now.addingTimeInterval(TimeInterval(remaining))
        rest.totalSeconds = max(rest.totalSeconds + delta, remaining)
        rest.adjustedBy = (rest.adjustedBy ?? 0) + delta
        if rest.pausedLeft != nil { rest.pausedLeft = Double(remaining) }
        s.rest = rest
        s.lastActivityAt = now
    }

    /// O tempo que "Usar {tempo} sempre" oferece: nil sem mudança, e num superset, onde o descanso é a soma do grupo.
    public static func restToKeep(_ s: WorkoutSession) -> Int? {
        guard let r = s.rest, let by = r.adjustedBy, by != 0, let e = r.from, s.exercises.indices.contains(e),
              group(of: e, in: s).count == 1 else { return nil }
        let seconds = min(restMax, max(0, s.exercises[e].restSeconds + by))
        return seconds == s.exercises[e].restSeconds ? nil : seconds
    }

    /// "Usar {tempo} sempre": as próximas séries do exercício descansam o novo tempo, e salvar com "Atualizar o treino"
    /// leva o tempo ao treino (RF-SAU-EXECUCAO-004 C10).
    public static func keepRest(_ s: inout WorkoutSession, at now: Date) {
        guard let seconds = restToKeep(s), let e = s.rest?.from else { return }
        s.exercises[e].restSeconds = seconds
        s.exercises[e].restChanged = true
        s.rest?.adjustedBy = 0
        s.lastActivityAt = now
    }

    public static func skipRest(_ s: inout WorkoutSession) { s.rest = nil }

    /// "Adicionar série": copia a última (RN-SAU-EXECUCAO-004).
    public static func addSet(_ s: inout WorkoutSession, exercise e: Int) {
        guard s.exercises.indices.contains(e), !s.exercises[e].isReplaced else { return }
        let last = s.exercises[e].sets.last
        let target = last?.target ?? SetTarget(reps: 12)
        s.exercises[e].sets.append(SessionSet(target: target, value: last?.value ?? LoggedSet(reps: target.reps)))
    }

    /// Remove uma série ainda não feita, sem confirmação; devolve o que precisa para "Desfazer".
    public static func removeSet(_ s: inout WorkoutSession, exercise e: Int, set i: Int) -> SessionSet? {
        guard s.exercises.indices.contains(e), s.exercises[e].sets.indices.contains(i), !s.exercises[e].sets[i].done else { return nil }
        SetTimerRules.drop(&s, exercise: e, set: i)
        return s.exercises[e].sets.remove(at: i)
    }

    /// Volta ao exercício de onde saiu, também com outro acrescentado antes dele; trocado nesse meio-tempo, não volta.
    public static func undoRemove(_ s: inout WorkoutSession, from exercise: SessionExercise, set i: Int, _ removed: SessionSet) {
        guard let e = s.exercises.firstIndex(where: { $0.id == exercise.id && $0.exercise.id == exercise.exercise.id && !$0.isReplaced }) else { return }
        s.exercises[e].sets.insert(removed, at: min(i, s.exercises[e].sets.count))
    }

    /// Ir para outro exercício pelo segmento da barra (o que estava em andamento fica guardado). Passar por um pulado não
    /// tira a marca dele (RF-SAU-EXECUCAO-005 C04).
    public static func go(_ s: inout WorkoutSession, to index: Int) {
        if s.exercises.indices.contains(index) { s.currentIndex = index }
    }

    /// Os que ficariam juntos ligando o exercício ao seguinte: os dois grupos e o trocado hoje que estiver entre eles.
    private static func joinedWithNext(_ s: WorkoutSession, exercise e: Int) -> Set<Int> {
        let next = taker(of: e + 1, in: s)
        return Set(run(of: e, in: s) + Array(e + 1...next) + run(of: next, in: s))
    }

    /// O exercício tem um seguinte, e o superset dos dois fica com no máximo 4 (RN-SAU-TREINO-013).
    public static func canLinkSuperset(_ s: WorkoutSession, exercise e: Int) -> Bool {
        s.exercises.indices.contains(e + 1) && !s.exercises[e].isReplaced
            && joinedWithNext(s, exercise: e).filter { !s.exercises[$0].isReplaced }.count <= WorkoutRules.supersetMax
    }

    /// Liga o exercício ao seguinte num superset só nesta sessão (RF-SAU-EXECUCAO-005 C07); grupos já feitos se juntam.
    public static func linkSuperset(_ s: inout WorkoutSession, exercise e: Int, at now: Date) {
        guard canLinkSuperset(s, exercise: e) else { return }
        let joined = joinedWithNext(s, exercise: e)
        let id = s.exercises[e].supersetId ?? s.exercises[taker(of: e + 1, in: s)].supersetId ?? "session-\(s.exercises[e].id)"
        for i in joined { s.exercises[i].supersetId = id }
        s.regrouped = true
        s.lastActivityAt = now
    }

    /// Desfaz o superset do exercício, só nesta sessão.
    public static func unlinkSuperset(_ s: inout WorkoutSession, exercise e: Int, at now: Date) {
        guard group(of: e, in: s).count > 1 else { return }
        for i in run(of: e, in: s) { s.exercises[i].supersetId = nil }
        s.regrouped = true
        s.lastActivityAt = now
    }

    /// "Usar" da sugestão de carga (RF-SAU-EXECUCAO-012 C05): a carga sugerida vai para as séries que faltam do exercício.
    public static func applyLoad(_ s: inout WorkoutSession, exercise: Int, kg: Double) {
        guard s.exercises.indices.contains(exercise) else { return }
        for i in s.exercises[exercise].sets.indices where !s.exercises[exercise].sets[i].done {
            s.exercises[exercise].sets[i].value.loadKg = kg
        }
    }

    /// Pular exercício: segmento marcado como pulado e vai para o próximo (RF-SAU-EXECUCAO-005 C04).
    public static func skip(_ s: inout WorkoutSession) {
        guard let e = s.current, !e.isReplaced else { return }
        s.exercises[s.currentIndex].skipped = true
        SetTimerRules.drop(&s, exercise: s.currentIndex)
        let from = s.currentIndex
        if let next = nextPending(s, after: from), next != from { s.currentIndex = next }
        s.rest = nil
    }

    /// O valor de uma série sem alvo: o da última sessão ou o padrão, 12 repetições ou 60 s (RN-SAU-EXECUCAO-006).
    private static func usual(_ exercise: Exercise, last: LoggedSet?) -> LoggedSet {
        let standard = WorkoutRules.newSessionItem(id: "", exercise: exercise).sets.first
        return exercise.logType.hasDuration ? LoggedSet(durationSeconds: last?.durationSeconds ?? standard?.durationSeconds)
            : LoggedSet(loadKg: exercise.logType.hasLoad ? last?.loadKg : nil, reps: last?.reps ?? standard?.reps)
    }

    private static func target(_ v: LoggedSet) -> SetTarget { SetTarget(reps: v.reps, durationSeconds: v.durationSeconds) }

    /// Séries por fazer de um exercício que começa do zero na sessão.
    private static func usualSets(_ exercise: Exercise, count: Int, history: [ExerciseHistoryEntry]?) -> [SessionSet] {
        let last = history?.max { $0.date < $1.date }?.sets ?? []
        return (0..<count).map { i in
            let value = usual(exercise, last: last.indices.contains(i) ? last[i] : last.last)
            return SessionSet(target: target(value), value: value)
        }
    }

    /// Trocar só hoje (RN-SAU-EXECUCAO-006): o treino não muda. As séries feitas são do exercício que as fez: ele fica na
    /// sessão só com elas, e o novo entra logo depois com as que faltam (C09, DEC-2070). Sem nenhuma feita, o novo só toma o
    /// lugar; e, trocado de volta pelo de antes ainda sem nenhuma, os dois viram um de novo (C11).
    public static func swap(_ s: inout WorkoutSession, to exercise: Exercise, history: [ExerciseHistoryEntry]?) {
        guard let ex = s.current, !ex.isReplaced else { return }
        let at = s.currentIndex
        if ex.doneCount == 0, at > 0, s.exercises[at - 1].isReplaced, s.exercises[at - 1].exercise.id == exercise.id { return swapBack(&s) }
        let original = ex.swappedFrom ?? ex.exercise
        let sameKind = ex.exercise.logType.hasDuration == exercise.logType.hasDuration
        let pending = ex.sets.count - ex.doneCount
        let startsOver = ex.doneCount > 0 || !sameKind
        let item = WorkoutRules.swap(WorkoutItem(id: ex.id, exercise: ex.exercise, sets: ex.sets.map(\.target), restSeconds: ex.restSeconds,
                                                 supersetId: ex.supersetId), to: exercise)
        var new = sessionExercise(id: ex.doneCount > 0 ? "\(ex.id)+" : ex.id, item: item, history: history ?? [])
        if startsOver {
            new.sets = usualSets(exercise, count: max(1, pending), history: history)
            if history == nil { new.usualValues = true }
        }
        if history == nil { new.historyRead = false }
        // O que entrou hoje continua "adicionado hoje": não havia outro no treino para dizer de onde veio.
        new.addedToday = ex.addedToday
        new.swappedFrom = ex.addedToday || original.id == exercise.id ? nil : original
        new.restChanged = ex.restChanged
        // A clock belongs to the set that started it: it goes, and the ones further on follow their exercise.
        SetTimerRules.drop(&s, exercise: at)
        guard ex.doneCount > 0 else {
            new.note = ex.note
            new.extraSet = ex.extraSet
            s.exercises[at] = new
            return
        }
        if pending == 0 { new.extraSet = true }
        s.exercises[at].sets = ex.sets.filter(\.done)
        s.exercises[at].skipped = false
        s.exercises[at].replaced = true
        s.exercises.insert(new, at: at + 1)
        s.currentIndex = at + 1
        // O descanso é do lugar: "Usar {tempo} sempre" passa a valer para quem entrou.
        if let from = s.rest?.from, from >= at { s.rest?.from = from + 1 }
        if let t = s.timer, t.exercise > at { s.timer?.exercise += 1 }
    }

    /// O de antes recebe de volta as séries que faltam, e o que estava no lugar dele sai da sessão.
    private static func swapBack(_ s: inout WorkoutSession) {
        let at = s.currentIndex
        SetTimerRules.drop(&s, exercise: at)
        let leaving = s.exercises.remove(at: at)
        s.currentIndex = at - 1
        var back = s.exercises[at - 1]
        let missing = leaving.sets.count - (leaving.extraSet == true ? 1 : 0)
        back.replaced = nil
        let last = back.sets.last
        back.sets += (0..<missing).map { _ in SessionSet(target: last?.target ?? SetTarget(reps: 12), value: last?.value ?? LoggedSet(reps: 12)) }
        // O descanso e o superset são do lugar: o que mudou enquanto o outro estava nele fica.
        back.restSeconds = leaving.restSeconds
        back.restChanged = leaving.restChanged
        back.supersetId = leaving.supersetId
        if back.note.isEmpty { back.note = leaving.note }
        s.exercises[at - 1] = back
        if let from = s.rest?.from, from >= at { s.rest?.from = from - 1 }
        if let t = s.timer, t.exercise > at { s.timer?.exercise -= 1 }
    }

    /// Os que a troca não oferece: os que já estão na sessão. O que acabou de ser trocado é a exceção, enquanto quem está no
    /// lugar dele não tem série feita: escolhê-lo desfaz a troca (C11).
    public static func swapExcluded(_ s: WorkoutSession) -> Set<String> {
        let i = s.currentIndex
        let back = i > 0 && s.current?.doneCount == 0 && s.exercises[i - 1].isReplaced ? i - 1 : nil
        return Set(s.exercises.indices.filter { $0 != back }.map { s.exercises[$0].exercise.id })
    }

    /// Adicionar exercício na hora: entra depois do atual, com 3 séries (RF-SAU-EXECUCAO-005 C03); com cronômetro, uma.
    public static func addExercise(_ s: inout WorkoutSession, _ exercise: Exercise, id: String, history: [ExerciseHistoryEntry]?) {
        var ex = sessionExercise(id: id, item: WorkoutRules.newSessionItem(id: id, exercise: exercise), history: history ?? [])
        if history == nil { ex.historyRead = false }
        ex.addedToday = true
        // Depois de um trocado hoje vem sempre quem tomou o lugar dele.
        let at = s.exercises.isEmpty ? 0 : taker(of: s.currentIndex, in: s) + 1
        s.exercises.insert(ex, at: at)
        if let t = s.timer, t.exercise >= at { s.timer?.exercise += 1 }
        s.currentIndex = at
        if let from = s.rest?.from, from >= at { s.rest?.from = from + 1 }
        splitSupersets(&s)
    }

    /// "Descanso 1:30" of the screen: another rest for the next sets of the exercise. Saving with "Atualizar o treino" takes
    /// it to the workout (RF-SAU-EXECUCAO-004).
    public static func changeRest(_ s: inout WorkoutSession, exercise e: Int, by delta: Int, at now: Date) {
        guard s.exercises.indices.contains(e) else { return }
        let seconds = min(restMax, max(0, s.exercises[e].restSeconds + delta))
        guard seconds != s.exercises[e].restSeconds else { return }
        s.exercises[e].restSeconds = seconds
        s.exercises[e].restChanged = true
        s.lastActivityAt = now
    }

    public static func setNote(_ s: inout WorkoutSession, exercise e: Int, _ text: String) {
        if s.exercises.indices.contains(e) { s.exercises[e].note = String(text.prefix(noteMax)) }
    }

    public static func setSessionNote(_ s: inout WorkoutSession, _ text: String) { s.note = String(text.prefix(noteMax)) }

    /// "Concluir com {feitas} de {total} séries?" quando faltam séries (RN-SAU-EXECUCAO-008).
    public static func needsCompletionConfirmation(_ s: WorkoutSession) -> (done: Int, total: Int)? {
        s.doneSets < s.totalSets ? (s.doneSets, s.totalSets) : nil
    }

    /// Exercícios que ainda têm séries por fazer ("Faltam Rosca direta e Tríceps corda").
    public static func pendingExercises(_ s: WorkoutSession) -> [SessionExercise] {
        s.exercises.filter { !$0.skipped && $0.doneCount == 0 }
    }

    /// Sessão esquecida (RN-SAU-EXECUCAO-010): sem atividade há 6 horas.
    public static func isForgotten(_ s: WorkoutSession, now: Date) -> Bool {
        s.state == .inProgress && now.timeIntervalSince(s.lastActivityAt) >= forgottenAfter
    }

    /// Houve mudança de estrutura hoje que o treino pode receber (trocar, adicionar, séries a mais ou a menos)? Pular vale
    /// só para o dia (DEC-566): o trocado e pulado devolve o lugar ao do treino, e o acrescentado e pulado não entra.
    public static func structureChanged(_ s: WorkoutSession, original: Workout?) -> Bool {
        guard let original else { return false }
        if s.regrouped == true || s.exercises.contains(where: { !$0.isReplaced && $0.restChanged == true }) { return true }
        let entering = s.exercises.indices.filter { !s.exercises[$0].isReplaced && !(s.exercises[$0].skipped && s.exercises[$0].addedToday) }
        if entering.contains(where: { s.exercises[$0].addedToday }) { return true }
        let ids = entering.map { i in let e = s.exercises[i]; return e.skipped ? e.swappedFrom?.id ?? e.exercise.id : e.exercise.id }
        if ids != original.items.map(\.exercise.id) { return true }
        // Quem tomou o lugar de outro no meio leva o número de séries que o treino tinha.
        return zip(entering, original.items).contains { i, item in
            let e = s.exercises[i]
            return !(i > 0 && s.exercises[i - 1].isReplaced) && !(e.skipped && e.swappedFrom != nil) && e.sets.count != item.sets.count
                && !keepsTheOtherSets(e, of: item)
        }
    }

    /// Skipped with every set left done: the service reads the ones missing as not done today, and the workout keeps them (DEC-566).
    private static func keepsTheOtherSets(_ e: SessionExercise, of item: WorkoutItem) -> Bool {
        e.skipped && e.isComplete && e.sets.count < item.sets.count
    }

    /// What "Atualizar o treino" would take, as the summary lists it (RN-SAU-EXECUCAO-006): one line for each swap, exercise
    /// added, number of sets, rest and superset made or undone, and one for the order. It compares the workout with what saving
    /// would write, so the list never says less than what changes. What was added and then skipped does not go (DEC-566).
    public static func changes(_ s: WorkoutSession, original: Workout, language: AppLanguage) -> SavedChanges {
        let updated = updatedWorkout(original, from: s, applyChanges: true, useLoads: false).items
        let entering = s.exercises.filter { !$0.isReplaced && !($0.skipped && $0.addedToday) }
        // The place in the workout of each exercise that enters; nil for the ones added today.
        var left = Array(original.items.indices)
        let places: [Int?] = entering.map { e in
            guard !e.addedToday, let k = left.firstIndex(where: { original.items[$0].exercise.id == (e.swappedFrom ?? e.exercise).id }) else { return nil }
            return left.remove(at: k)
        }
        var swaps: [SavedChanges.Swap] = [], added: [String] = [], sets: [SavedChanges.Sets] = [], rests: [SavedChanges.Rest] = []
        for (i, e) in entering.enumerated() {
            let item = updated[i], name = item.exercise.name(language)
            guard let place = places[i] else { added.append(name); continue }
            let was = original.items[place]
            if was.exercise.id != item.exercise.id { swaps.append(.init(from: was.exercise.name(language), to: name)) }
            if was.sets.count != item.sets.count { sets.append(.init(exercise: name, count: item.sets.count)) }
            if e.restChanged == true, !(e.skipped && e.swappedFrom != nil) { rests.append(.init(exercise: name, seconds: item.restSeconds)) }
        }
        let known = places.compactMap(\.self)
        // Only the supersets that are not the ones of the workout: the others did not change. An exercise added in the middle
        // of one undoes it too.
        let before = supersets(original.items), after = supersets(updated)
        let made = after.filter { block in
            let was = block.compactMap { places[$0] }
            return was.count != block.count || !before.contains(was)
        }
        let undone = before.filter { block in
            !after.contains { $0.filter { places[$0].map(block.contains) == true }.count > 1 }
        }
        func names(_ block: [Int]) -> [String] { block.map { updated[$0].exercise.name(language) } }
        return SavedChanges(swaps: swaps, added: added, sets: sets, rests: rests, supersets: made.map(names),
                            undone: undone.map { block in names(block.compactMap { places.firstIndex(of: $0) }) }, reordered: known != known.sorted())
    }

    /// The places of the exercises of each superset, in a row with the same group.
    private static func supersets(_ items: [WorkoutItem]) -> [[Int]] {
        var out: [[Int]] = []
        for i in items.indices {
            if let g = items[i].supersetId, i > 0, items[i - 1].supersetId == g { out[out.count - 1].append(i) } else { out.append([i]) }
        }
        return out.filter { $0.count > 1 }
    }

    /// A troca que "Atualizar o treino" leva: não a que foi pulada depois, que devolve o lugar ao do treino.
    public static func swapToKeep(_ s: WorkoutSession) -> SessionExercise? {
        s.exercises.first { $0.swappedFrom != nil && !$0.isReplaced && !$0.skipped }
    }

    /// Ao salvar (RN-SAU-EXECUCAO-006): "Atualizar o treino com essas mudanças" e/ou "Usar as cargas de hoje como alvo".
    public static func updatedWorkout(_ original: Workout, from s: WorkoutSession, applyChanges: Bool, useLoads: Bool) -> Workout {
        var w = original
        if applyChanges {
            // Pular vale só para o dia (DEC-566): o acrescentado hoje e pulado não entra; o trocado hoje e pulado devolve o
            // lugar ao do treino.
            w.items = s.exercises.indices.filter { !s.exercises[$0].isReplaced && !(s.exercises[$0].skipped && s.exercises[$0].addedToday) }.map { i in
                let ex = s.exercises[i]
                let item = original.items.first { $0.exercise.id == (ex.swappedFrom ?? ex.exercise).id }
                if ex.skipped, ex.swappedFrom != nil, var it = item { it.supersetId = ex.supersetId; return it }
                var sets = ex.sets.map(\.target)
                if let item, keepsTheOtherSets(ex, of: item) { sets += item.sets.dropFirst(sets.count) }
                if i > 0, s.exercises[i - 1].isReplaced, let last = sets.last {
                    // Tomou o lugar de outro no meio: hoje fez só as que faltavam, e o treino mantém o número que tinha.
                    var before = 0, k = i - 1
                    while k >= 0, s.exercises[k].isReplaced { before += s.exercises[k].sets.count; k -= 1 }
                    let count = ex.addedToday ? sets.count + before : item?.sets.count ?? sets.count + before
                    sets = (0..<count).map { sets.indices.contains($0) ? sets[$0] : last }
                }
                return WorkoutItem(id: ex.id, exercise: ex.exercise, sets: sets, restSeconds: ex.restSeconds, supersetId: ex.supersetId)
            }
        }
        if useLoads {
            w.items = w.items.map { item in
                guard let ex = s.exercises.first(where: { $0.exercise.id == item.exercise.id }) else { return item }
                var it = item
                it.sets = item.sets.enumerated().map { i, t in
                    var t = t
                    if ex.sets.indices.contains(i), ex.sets[i].done, let load = ex.sets[i].value.loadKg { t.loadKg = load }
                    return t
                }
                return it
            }
        }
        return w
    }

    /// Treino novo a partir de uma sessão livre ("Salvar como treino novo").
    public static func newWorkout(from s: WorkoutSession, id: String, name: String) -> Workout {
        Workout(id: id, memberId: s.memberId, name: name, items: s.exercises.filter { !$0.isReplaced }.map {
            WorkoutItem(id: $0.id, exercise: $0.exercise, sets: $0.sets.map(\.target), restSeconds: $0.restSeconds, supersetId: $0.supersetId)
        })
    }
}

/// Resumo do treino concluído (RN-SAU-EXECUCAO-007/-008).
public struct SessionSummary: Sendable, Equatable {
    /// `index`: lugar da série no exercício, que não é o da lista quando uma série do meio ficou por fazer.
    public struct Row: Sendable, Equatable { public let index: Int; public let set: SessionSet; public let oneRepMax: Double? }
    public struct ExerciseRow: Sendable, Equatable { public let exercise: SessionExercise; public let rows: [Row] }
    public let durationMinutes: Int
    public let volumeKg: Double
    public let sets: Int
    public let records: Int
    public let primary: Set<MuscleGroup>
    public let secondary: Set<MuscleGroup>
    public let exercises: [ExerciseRow]

    /// O resumo que o serviço guardou de um treino salvo (RF-SAU-EXECUCAO-017).
    public init(durationMinutes: Int, volumeKg: Double, sets: Int, primary: Set<MuscleGroup>, secondary: Set<MuscleGroup>, exercises done: [SessionExercise]) {
        self.durationMinutes = durationMinutes; self.volumeKg = volumeKg; self.sets = sets
        self.primary = primary; self.secondary = secondary
        records = done.reduce(0) { $0 + $1.sets.filter(\.record).count }
        exercises = Self.rows(done)
    }

    public init(_ s: WorkoutSession, endedAt: Date) {
        // O tempo em pausa não entra na duração (RN-SAU-EXECUCAO-014).
        durationMinutes = max(0, Int((SessionPause.elapsed(s, at: endedAt) / 60).rounded()))
        let worked = s.exercises.filter { $0.doneCount > 0 }
        volumeKg = worked.reduce(0) { $0 + Records.volume($1.sets.filter(\.done).map(\.value), equipment: $1.exercise.equipment) }
        sets = s.doneSets
        records = s.recordCount
        let p = Set(worked.flatMap(\.exercise.primary))
        primary = p
        secondary = Set(worked.flatMap(\.exercise.secondary)).subtracting(p)
        exercises = Self.rows(worked)
    }

    /// Só os exercícios com série feita, e só as séries feitas.
    private static func rows(_ exercises: [SessionExercise]) -> [ExerciseRow] {
        exercises.filter { $0.doneCount > 0 }.map { ex in
            ExerciseRow(exercise: ex, rows: ex.sets.enumerated().filter(\.element.done).map { i, set in
                Row(index: i, set: set, oneRepMax: ex.exercise.logType.hasLoad ? OneRepMax.estimate(loadKg: set.value.loadKg, reps: set.value.reps) : nil)
            })
        }
    }
}

/// O que aparece fora do app durante a sessão (Live Activity no iOS, ADR-0039; aviso do fim do descanso).
public struct SessionGlance: Sendable, Equatable, Codable {
    /// The clock of the set outside the app (RF-SAU-EXECUCAO-016 C11). The system counts from the dates by itself; while
    /// the person takes position, it shows the time about to start.
    public struct Clock: Sendable, Equatable, Codable, Hashable {
        public let stopwatch: Bool
        public let startsAt: Date
        /// Zero of the countdown, of this side; nil in a stopwatch.
        public let endsAt: Date?
        public let targetSeconds: Int?
        /// The first of two sides: the action changes sides.
        public let firstSide: Bool
        /// Standing still: the seconds on display.
        public let pausedSeconds: Int?

        init(_ t: SetTimer) {
            let target = Double(t.targetSeconds ?? 0)
            let start = t.phase == .run ? t.startedAt : t.startedAt.addingTimeInterval(Double(SetTimerRules.prepareSeconds))
            stopwatch = t.stopwatch; targetSeconds = t.targetSeconds; startsAt = start
            endsAt = t.stopwatch ? nil : start.addingTimeInterval(target)
            firstSide = t.perSide && t.firstSide == nil
            // The reading of a paused clock does not depend on the time.
            pausedSeconds = !t.isPaused ? nil : t.phase == .run ? SetTimerRules.read(t, at: t.startedAt).seconds : t.targetSeconds
        }
    }

    public let memberId: String
    public let workoutName: String
    public let exerciseName: String
    /// Série atual (1-based) e total do exercício.
    public let setNumber: Int
    public let setCount: Int
    public let loadKg: Double?
    public let reps: Int?
    /// Fim do descanso que está correndo; nil com o descanso parado, para não avisar o fim (RF-SAU-EXECUCAO-011 C03).
    public let restEndsAt: Date?
    public let restTotalSeconds: Int?
    /// O treino em pausa, e o que faltava do descanso quando ele parou.
    public let paused: Bool
    public let restPausedLeft: Int?
    public let durationSeconds: Int?
    public let clock: Clock?

    public init?(_ s: WorkoutSession, language: AppLanguage) {
        // A clock running is what the person wants to see, also with another exercise on screen.
        let timed = s.timer.flatMap { s.exercises.indices.contains($0.exercise) ? $0 : nil }
        guard s.state == .inProgress, let ex = timed.map({ s.exercises[$0.exercise] }) ?? s.current else { return nil }
        clock = timed.map(Clock.init)
        memberId = s.memberId
        workoutName = s.workoutName
        exerciseName = ex.exercise.name(language)
        setCount = ex.sets.count
        let index = timed?.set ?? ex.currentSetIndex ?? max(0, ex.sets.count - 1)
        setNumber = min(ex.sets.count, index + 1)
        let set = ex.sets.indices.contains(index) ? ex.sets[index].value : LoggedSet()
        loadKg = set.loadKg
        reps = set.reps
        durationSeconds = timed?.targetSeconds ?? set.durationSeconds
        let held = s.rest?.isPaused == true
        restEndsAt = held ? nil : s.rest?.endsAt
        restTotalSeconds = s.rest?.totalSeconds
        paused = s.pausedAt != nil
        restPausedLeft = held ? s.rest?.pausedLeft.map { Int($0.rounded(.up)) } : nil
    }
}

public enum RestCues {
    /// Três pulsos nos últimos 3 segundos (RN-SAU-EXECUCAO-005), com 1 s de intervalo.
    public static func pulse(remaining: Int) -> Bool { (1...3).contains(remaining) }
    /// O som de 4 s começa a 3 s do fim; desligado no menu da execução, nada toca (a vibração do fim continua).
    public static func plays(remaining: Int, soundOn: Bool) -> Bool { soundOn && remaining == 3 }
    /// O descanso acabou agora, com a contagem na tela (não quando a pessoa volta ao app com ele já acabado).
    public static func finished(from old: Int, to new: Int) -> Bool { new == 0 && pulse(remaining: old) }
    /// A contagem em que o som começou não vale mais: o descanso foi pulado, ajustado ou pausado, ou deu lugar a outro.
    public static func cancels(from old: RestState?, to new: RestState?) -> Bool {
        guard let old else { return false }
        return old.endsAt != new?.endsAt || old.pausedLeft != new?.pausedLeft
    }
}

/// Pausa da sessão guiada (RF-SAU-EXECUCAO-011, RN-SAU-EXECUCAO-014): pausar o treino para o relógio e o descanso;
/// pausar só o descanso deixa o relógio do treino andar. O tempo em pausa não entra na duração.
public enum SessionPause {
    /// Segundos em pausa até `now`, com a pausa em curso.
    public static func pausedSeconds(_ s: WorkoutSession, at now: Date) -> Double {
        (s.pausedTotal ?? 0) + (s.pausedAt.map { max(0, now.timeIntervalSince($0)) } ?? 0)
    }

    /// Tempo de treino até `now`, sem as pausas: parado enquanto o treino está em pausa.
    public static func elapsed(_ s: WorkoutSession, at now: Date) -> Double {
        max(0, now.timeIntervalSince(s.startedAt) - pausedSeconds(s, at: now))
    }

    public static func pause(_ s: inout WorkoutSession, at now: Date) {
        guard s.pausedAt == nil else { return }
        s.pausedAt = now
        if var r = s.rest { hold(&r, withWorkout: true, at: now); s.rest = r }
        if var t = s.timer { SetTimerRules.hold(&t, withWorkout: true, at: now); s.timer = t }
        s.lastActivityAt = now
    }

    /// Retoma o treino; um descanso que a pessoa parou sozinho continua parado.
    public static func resume(_ s: inout WorkoutSession, at now: Date) {
        guard s.pausedAt != nil else { return }
        s.pausedTotal = pausedSeconds(s, at: now)
        s.pausedAt = nil
        if var r = s.rest, r.pausedWithWorkout == true { release(&r, at: now); s.rest = r }
        if var t = s.timer, t.pausedWithWorkout == true { SetTimerRules.release(&t, at: now); s.timer = t }
        s.lastActivityAt = now
    }

    /// "Pausar" e "Retomar" do contador de descanso. Com o treino em pausa, retomar o descanso retoma o treino.
    public static func toggleRest(_ s: inout WorkoutSession, at now: Date) {
        guard var r = s.rest else { return }
        if !r.isPaused {
            hold(&r, withWorkout: false, at: now); s.rest = r; s.lastActivityAt = now
            return
        }
        resume(&s, at: now)
        if var r = s.rest { release(&r, at: now); s.rest = r }
        s.lastActivityAt = now
    }

    private static func hold(_ r: inout RestState, withWorkout: Bool, at now: Date) {
        let left = r.endsAt.timeIntervalSince(now)
        guard !r.isPaused, left > 0 else { return }
        r.pausedLeft = left; r.pausedWithWorkout = withWorkout
    }

    private static func release(_ r: inout RestState, at now: Date) {
        guard let left = r.pausedLeft else { return }
        r.endsAt = now.addingTimeInterval(left); r.pausedLeft = nil; r.pausedWithWorkout = nil
    }
}

/// Sugestão de aumentar, manter ou diminuir a carga (RF-SAU-EXECUCAO-012, RN-SAU-EXECUCAO-015): conta fixa sobre as
/// últimas sessões do membro no exercício. Nunca muda a carga sozinha.
public struct LoadSuggestion: Sendable, Equatable {
    public enum Change: Sendable, Equatable { case raise, keep, lower }
    public let change: Change
    /// Carga sugerida.
    public let loadKg: Double
    /// Carga das últimas sessões, a base da sugestão.
    public let currentKg: Double
    /// Manter só porque as últimas sessões não foram todas nesta carga: todas as séries chegaram ao alvo (DEC-565 k).
    public var newLoad = false

    static let sessionsToRaise = 3
    static let sessionsToLower = 2

    /// Um passo de carga: 1 kg em halteres e kettlebell, 2,5 kg em barra e máquina (RN-SAU-EXECUCAO-004).
    public static func step(_ equipment: Equipment) -> Double {
        [.dumbbellPair, .dumbbellSingle, .kettlebell].contains(equipment) ? 1 : 2.5
    }

    /// Um passo de carga em libras: 2 lb em halteres e kettlebell, 5 lb em barra e máquina (RF-SAU-EXECUCAO-013 C03).
    public static func stepLb(_ equipment: Equipment) -> Double {
        [.dumbbellPair, .dumbbellSingle, .kettlebell].contains(equipment) ? 2 : 5
    }

    private static let kgPerLb = 0.45359237

    /// A carga um passo acima (`direction` 1) ou abaixo (-1), guardada em kg com duas casas. Em libras, o passo vale sobre
    /// a carga como a tela mostra (uma casa, DEC-647): 61,23 kg (135 lb) + 5 lb = 63,5 kg (140 lb).
    public static func stepLoad(_ kg: Double, _ equipment: Equipment, _ direction: Double, inPounds: Bool = false) -> Double {
        guard inPounds else { return hundredths(kg + direction * step(equipment)) }
        let shown = (kg / kgPerLb * 10).rounded() / 10
        return hundredths((shown + direction * stepLb(equipment)) * kgPerLb)
    }

    private static func hundredths(_ kg: Double) -> Double { (kg * 100).rounded() / 100 }

    /// A carga da maioria das séries da sessão (a maior, no empate).
    private static func mainLoad(_ sets: [LoggedSet]) -> Double? {
        let counts = Dictionary(sets.compactMap { $0.loadKg }.filter { $0 > 0 }.map { ($0, 1) }, uniquingKeysWith: +)
        return counts.max { ($0.value, $0.key) < ($1.value, $1.key) }?.key
    }

    /// `targets`: repetições alvo de cada série. Nil com menos de 3 sessões, sem repetições alvo ou sem carga na última.
    public static func of(_ history: [ExerciseHistoryEntry], targets: [Int?], equipment: Equipment,
                          inPounds: Bool = false) -> LoadSuggestion? {
        let sessions = history.filter { !$0.sets.isEmpty }.sorted { $0.date > $1.date }
        guard let fallback = targets.last(where: { $0 != nil }) ?? nil, sessions.count >= sessionsToRaise,
              let load = mainLoad(sessions[0].sets) else { return nil }
        let step = step(equipment)
        // Uma série além dos alvos de hoje segue o último alvo.
        func reached(_ i: Int, _ set: LoggedSet) -> Bool { (set.reps ?? 0) >= ((targets.indices.contains(i) ? targets[i] : nil) ?? fallback) }
        let lastThree = sessions.prefix(sessionsToRaise)
        let allReached = lastThree.allSatisfy { $0.sets.enumerated().allSatisfy { reached($0.offset, $0.element) } }
        if allReached, lastThree.allSatisfy({ $0.sets.allSatisfy { $0.loadKg == load } }) {
            return LoadSuggestion(change: .raise, loadKg: stepLoad(load, equipment, 1, inPounds: inPounds), currentKg: load)
        }
        func missed(_ h: ExerciseHistoryEntry) -> Bool {
            mainLoad(h.sets) == load && h.sets.enumerated().filter { !reached($0.offset, $0.element) }.count * 2 >= h.sets.count
        }
        if load > step, sessions.prefix(sessionsToLower).allSatisfy(missed) {
            return LoadSuggestion(change: .lower, loadKg: stepLoad(load, equipment, -1, inPounds: inPounds), currentKg: load)
        }
        return LoadSuggestion(change: .keep, loadKg: load, currentKg: load, newLoad: allReached)
    }

    /// A sugestão do exercício da sessão: só com carga e repetições alvo.
    /// `inPounds`: o passo é o de libras, para quem usa lb (RF-SAU-EXECUCAO-013 C03).
    public static func of(_ e: SessionExercise, inPounds: Bool = false) -> LoadSuggestion? {
        guard e.exercise.logType == .weightReps, e.historyRead != false else { return nil }
        return of(e.history, targets: e.sets.map(\.target.reps), equipment: e.exercise.equipment, inPounds: inPounds)
    }
}
