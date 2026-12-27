import Foundation

// Plano de treino (RN-SAU-TREINO-005 e -010): semanal (dia da semana) ou por estrutura (ciclo de treinos e folgas).

public enum Weekday: String, Sendable, CaseIterable, Hashable {
    case mon, tue, wed, thu, fri, sat, sun
    /// `Calendar.component(.weekday)`: 1 = domingo.
    public init(calendarWeekday: Int) { self = [.sun, .mon, .tue, .wed, .thu, .fri, .sat][(calendarWeekday - 1) % 7] }
}

public struct WeeklySlot: Sendable, Equatable {
    public var workoutId: String?
    /// "HH:MM", opcional.
    public var time: String?
    public init(workoutId: String? = nil, time: String? = nil) { self.workoutId = workoutId; self.time = time }
}

/// Posição do ciclo: um treino ou uma folga.
public enum CycleSlot: Sendable, Equatable, Hashable {
    case workout(String)
    case rest
    public var workoutId: String? { if case .workout(let id) = self { id } else { nil } }
}

public enum PlanModel: Sendable, Equatable {
    case weekly([Weekday: WeeklySlot])
    case cycle([CycleSlot])
}

public struct WorkoutPlan: Sendable, Equatable, Identifiable {
    public let id: String
    public var memberId: String
    public var name: String
    public var model: PlanModel
    /// Posição (0-based) da última sessão feita do ciclo; `nil` sem sessão.
    public var lastDonePosition: Int?
    /// Who built it: a member id, or `teamAuthor`.
    public var createdBy: String?
    /// What the service sends when the team built the plan (RN-BKO-API-004).
    public static let teamAuthor = "Equipe My Family Pal"
    public init(id: String, memberId: String, name: String, model: PlanModel, lastDonePosition: Int? = nil, createdBy: String? = nil) {
        self.id = id; self.memberId = memberId; self.name = name; self.model = model; self.lastDonePosition = lastDonePosition
        self.createdBy = createdBy
    }

    public var cycle: [CycleSlot] { if case .cycle(let c) = model { c } else { [] } }
    public var isCycle: Bool { if case .cycle = model { true } else { false } }
}

public enum PlanRules {
    /// Treinos do plano semanal (vazio no plano por estrutura).
    public static func weeklyWorkoutIds(_ plan: WorkoutPlan) -> [String] {
        guard case .weekly(let slots) = plan.model else { return [] }
        return Weekday.allCases.compactMap { slots[$0]?.workoutId }
    }

    public static let maxPositions = 28

    public enum ValidationError: Error, Equatable, Sendable { case noWorkout, tooLong, nameRequired }

    public static func validate(name: String, cycle: [CycleSlot]) -> [ValidationError] {
        var e: [ValidationError] = []
        if name.trimmingCharacters(in: .whitespaces).isEmpty { e.append(.nameRequired) }
        if !cycle.contains(where: { $0.workoutId != nil }) { e.append(.noWorkout) }
        if cycle.count > maxPositions { e.append(.tooLong) }
        return e
    }

    /// "Ciclo de 8 dias · 6 treinos, 2 folgas".
    public static func counts(_ cycle: [CycleSlot]) -> (days: Int, workouts: Int, rests: Int) {
        let w = cycle.filter { $0.workoutId != nil }.count
        return (cycle.count, w, cycle.count - w)
    }

    /// Monta o ciclo a partir de uma estrutura como "A B C folga A B C folga" (RF-SAU-TREINO-010 C02).
    public static func cycle(from structure: String, workouts: [String: String], restWord: String) -> [CycleSlot] {
        structure.split(separator: " ").map { token in
            let t = String(token)
            return t.lowercased() == restWord.lowercased() ? .rest : .workout(workouts[t] ?? t)
        }
    }

    /// Próximo treino (RN-SAU-TREINO-010): a primeira posição de treino depois da última feita; as folgas no caminho são
    /// "Folga sugerida"; depois da última, volta ao início; sem sessão, o primeiro treino. O tempo não pula posições.
    public static func next(_ cycle: [CycleSlot], lastDone: Int?) -> (position: Int, suggestedRests: [Int])? {
        guard cycle.contains(where: { $0.workoutId != nil }) else { return nil }
        var rests: [Int] = []
        var i = lastDone.map { ($0 + 1) % cycle.count } ?? 0
        for _ in 0..<cycle.count {
            if cycle[i].workoutId != nil { return (i, lastDone == nil ? [] : rests) }
            rests.append(i)
            i = (i + 1) % cycle.count
        }
        return nil
    }

    /// The position a quick log of `workoutId` counts as done in a plan by structure (RN-SAU-TREINO-010): the first one with
    /// the workout from the next of the plan on, the same the service picks. Nil when it is not in the cycle.
    public static func positionDone(_ plan: WorkoutPlan?, workoutId: String) -> Int? {
        guard let plan, plan.isCycle, let start = next(plan.cycle, lastDone: plan.lastDonePosition)?.position else { return nil }
        return plan.cycle.indices.map { (start + $0) % plan.cycle.count }.first { plan.cycle[$0].workoutId == workoutId }
    }

    /// Arrastar uma posição (RF-SAU-TREINO-010 C06): as posições são renumeradas; o histórico não muda.
    public static func move(_ cycle: [CycleSlot], from: Int, to: Int) -> [CycleSlot] {
        guard cycle.indices.contains(from), cycle.indices.contains(to) else { return cycle }
        var c = cycle
        let slot = c.remove(at: from)
        c.insert(slot, at: to)
        return c
    }

    /// The plan with a day of the cycle in another position (RF-SAU-TREINO-010 C07): the last done one follows its workout.
    public static func movingDay(_ from: Int, to: Int, in plan: WorkoutPlan) -> WorkoutPlan {
        guard from != to, plan.cycle.indices.contains(from), plan.cycle.indices.contains(to) else { return plan }
        var p = plan
        p.model = .cycle(move(plan.cycle, from: from, to: to))
        p.lastDonePosition = plan.lastDonePosition.map { position($0, movingDay: from, to: to) }
        return p
    }

    /// `plan` in the order of `other`, which may have been made before `plan` changed: its new days stay at the end, and the
    /// ones it no longer has stay out.
    public static func ordering(_ plan: WorkoutPlan, like other: WorkoutPlan) -> WorkoutPlan {
        var left = plan.cycle
        var order: [CycleSlot] = []
        var done: Int?
        for (i, slot) in other.cycle.enumerated() {
            guard let at = left.firstIndex(of: slot) else { continue }
            if i == other.lastDonePosition { done = order.count }
            order.append(left.remove(at: at))
        }
        var p = plan
        p.model = .cycle(order + left)
        p.lastDonePosition = done
        return p
    }

    /// Where the day at `position` ends up when the day `from` goes to `to`.
    public static func position(_ position: Int, movingDay from: Int, to: Int) -> Int {
        if position == from { return to }
        if from < position, to >= position { return position - 1 }
        if from > position, to <= position { return position + 1 }
        return position
    }

    /// Plano semanal a partir de atribuições; dias sem treino são folga (RF-SAU-TREINO-006 C01/C03).
    public static func weekly(_ assignments: [Weekday: String], times: [Weekday: String] = [:]) -> [Weekday: WeeklySlot] {
        Dictionary(uniqueKeysWithValues: Weekday.allCases.map { ($0, WeeklySlot(workoutId: assignments[$0], time: times[$0])) })
    }

    /// Próximo treino do plano semanal a partir de agora (RN-SAU-TREINO-005).
    public static func nextWeekly(_ days: [Weekday: WeeklySlot], now: Date, calendar: Calendar) -> (date: Date, weekday: Weekday, slot: WeeklySlot)? {
        for offset in 0..<8 {
            guard let day = calendar.date(byAdding: .day, value: offset, to: calendar.startOfDay(for: now)) else { continue }
            let wd = Weekday(calendarWeekday: calendar.component(.weekday, from: day))
            guard let slot = days[wd], slot.workoutId != nil else { continue }
            var start = day
            if let time = slot.time {
                let hm = time.split(separator: ":").compactMap { Int($0) }
                if hm.count == 2 { start = calendar.date(bySettingHour: hm[0], minute: hm[1], second: 0, of: day) ?? day }
            }
            if offset == 0 && slot.time != nil && start < now { continue }
            return (start, wd, slot)
        }
        return nil
    }

    /// Troca de modelo (RF-SAU-TREINO-010 C07): por estrutura → semanal pede a atribuição de cada treino a um dia,
    /// mantendo os treinos; aqui começa com todos os dias de folga e a lista dos treinos a atribuir.
    public static func toWeekly(_ plan: WorkoutPlan) -> (plan: WorkoutPlan, toAssign: [String]) {
        var ids: [String] = []
        for slot in plan.cycle { if let id = slot.workoutId, !ids.contains(id) { ids.append(id) } }
        var p = plan
        p.model = .weekly(weekly([:]))
        p.lastDonePosition = nil
        return (p, ids)
    }

    /// Salvar uma sessão faz o plano avançar (RN-SAU-EXECUCAO-008): a posição feita passa a ser a do treino.
    public static func advance(_ plan: WorkoutPlan, doneWorkoutId: String?) -> WorkoutPlan {
        guard let doneWorkoutId, plan.isCycle else { return plan }
        var p = plan
        if let n = next(plan.cycle, lastDone: plan.lastDonePosition), plan.cycle[n.position].workoutId == doneWorkoutId {
            p.lastDonePosition = n.position
        } else if let pos = plan.cycle.firstIndex(of: .workout(doneWorkoutId)) {
            p.lastDonePosition = pos
        }
        return p
    }
}
