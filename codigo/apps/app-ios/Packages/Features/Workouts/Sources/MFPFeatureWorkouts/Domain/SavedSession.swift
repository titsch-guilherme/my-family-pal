import Foundation

/// O que um treino salvo ainda pode levar para o treino (RN-SAU-EXECUCAO-018).
public struct SavedChanges: Sendable, Equatable {
    public struct Swap: Sendable, Equatable {
        public let from: String, to: String
        public init(from: String, to: String) { self.from = from; self.to = to }
    }
    public struct Rest: Sendable, Equatable {
        public let exercise: String, seconds: Int
        public init(exercise: String, seconds: Int) { self.exercise = exercise; self.seconds = seconds }
    }
    /// Another number of sets for an exercise that stays in the workout.
    public struct Sets: Sendable, Equatable {
        public let exercise: String, count: Int
        public init(exercise: String, count: Int) { self.exercise = exercise; self.count = count }
    }
    public let swaps: [Swap]
    /// Names of the exercises that enter the workout.
    public let added: [String]
    public let sets: [Sets]
    public let rests: [Rest]
    /// Nomes dos exercícios de cada superset, quando os grupos do dia não são os do treino.
    public let supersets: [[String]]
    /// Names of the exercises of each superset of the workout undone today.
    public let undone: [[String]]
    public let reordered: Bool
    /// The service says there is a change besides swaps, rests and supersets. It stays true with the lines above, and it is
    /// the only sign of an exercise the session no longer has, which has no line (SAU-P-44).
    public let other: Bool
    public let loadsDiffer: Bool
    public init(swaps: [Swap] = [], added: [String] = [], sets: [Sets] = [], rests: [Rest] = [], supersets: [[String]] = [], undone: [[String]] = [],
                reordered: Bool = false, other: Bool = false, loadsDiffer: Bool = false) {
        self.added = added; self.sets = sets; self.undone = undone; self.reordered = reordered
        self.swaps = swaps; self.rests = rests; self.supersets = supersets; self.other = other; self.loadsDiffer = loadsDiffer
    }

    /// Há o que levar com "Atualizar o treino com essas mudanças".
    public var structure: Bool { !swaps.isEmpty || !added.isEmpty || !sets.isEmpty || !rests.isEmpty || !supersets.isEmpty || !undone.isEmpty || reordered || other }
}

/// Um treino já salvo, aberto pelo assistente para ler (RF-SAU-EXECUCAO-017).
public struct SavedSession: Sendable, Equatable, Identifiable {
    public let id: String
    public let memberId: String
    /// Nulo no treino livre.
    public let workoutName: String?
    public let performedAt: Date
    public let summary: SessionSummary
    /// Nulo quando não há o que levar, ou quando o treino mudou depois da sessão.
    public let changes: SavedChanges?
    /// Treino livre que ainda não virou treino da lista.
    public let canSaveAsWorkout: Bool
    /// "Nota do treino", only to be read; nil without one (RN-SAU-EXECUCAO-009).
    public let note: String?
    public init(id: String, memberId: String, workoutName: String?, performedAt: Date, summary: SessionSummary, changes: SavedChanges?, canSaveAsWorkout: Bool,
                note: String? = nil) {
        self.id = id; self.memberId = memberId; self.workoutName = workoutName; self.performedAt = performedAt
        self.summary = summary; self.changes = changes; self.canSaveAsWorkout = canSaveAsWorkout; self.note = note
    }

    /// Depois de levar a troca para o treino, ela deixa de ser "só de hoje".
    func withoutSwaps() -> SavedSession {
        let exercises = summary.exercises.map { row in var e = row.exercise; e.swappedFrom = nil; return e }
        let s = SessionSummary(durationMinutes: summary.durationMinutes, volumeKg: summary.volumeKg, sets: summary.sets,
                               primary: summary.primary, secondary: summary.secondary, exercises: exercises)
        return SavedSession(id: id, memberId: memberId, workoutName: workoutName, performedAt: performedAt, summary: s, changes: nil, canSaveAsWorkout: false,
                            note: note)
    }
}

/// `workoutChanged`: alguém editou o treino depois que a sessão começou, e nada foi levado.
public enum SavedTake: Sendable, Equatable { case updated, workoutChanged }

public enum SavedRecords {
    /// A série que leva a marca "Recorde" de cada recorde do exercício (maior carga, 1RM estimado, mais repetições): a
    /// primeira com o maior valor. O volume do exercício não é de uma série só, então não marca nenhuma.
    public static func sets(_ values: [LoggedSet?], kinds: [String]) -> Set<Int> {
        Set(kinds.compactMap { kind in
            let of: (LoggedSet) -> Double?
            switch kind {
            case "max_load": of = { $0.loadKg }
            case "max_estimated_1rm": of = { OneRepMax.estimate(loadKg: $0.loadKg, reps: $0.reps) }
            case "max_reps": of = { $0.reps.map(Double.init) }
            default: return nil
            }
            let all = values.map { $0.flatMap(of) ?? 0 }
            guard let top = all.max(), top > 0 else { return nil }
            return all.firstIndex(of: top)
        })
    }
}
