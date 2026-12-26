import Foundation

// Biblioteca de exercícios (RN-SAU-EXERCICIO-001 a -007): atributos, busca, 1RM estimado e recordes.
// Regras puras; o serviço de saúde continua sendo a autoridade (RN-SAU-EXERCICIO-008).

/// Idioma do app (RN-SAU-EXERCICIO-004: a busca é no idioma do app).
public enum AppLanguage: Sendable, Equatable { case ptBR, enUS }

/// Texto do catálogo base nos dois idiomas; o personalizado da família tem um só (o mesmo nos dois).
public struct Localized<Value: Sendable & Equatable & Codable>: Sendable, Equatable, Codable {
    public var pt: Value, en: Value
    public init(pt: Value, en: Value) { self.pt = pt; self.en = en }
    public init(_ value: Value) { pt = value; en = value }
    public func callAsFunction(_ language: AppLanguage) -> Value { language == .ptBR ? pt : en }
}

/// Lista fechada de grupos musculares (RN-SAU-EXERCICIO-002).
public enum MuscleGroup: String, Sendable, CaseIterable, Hashable, Codable {
    case chest, back, shoulders, biceps, triceps, forearms, abs, lowerBack = "lower_back", glutes
    case quadriceps, hamstrings, calves, fullBody = "full_body", cardio

    /// Região dos rótulos curtos ("Costas e bíceps"): pernas juntam quadríceps, posteriores e panturrilhas.
    public var region: MuscleRegion {
        switch self {
        case .chest: .chest
        case .back, .lowerBack: .back
        case .shoulders: .shoulders
        case .biceps: .biceps
        case .triceps: .triceps
        case .forearms: .arms
        case .abs: .abs
        case .glutes: .glutes
        case .quadriceps, .hamstrings, .calves: .legs
        case .fullBody: .fullBody
        case .cardio: .cardio
        }
    }
}

/// Regiões dos filtros e dos rótulos curtos.
public enum MuscleRegion: String, Sendable, CaseIterable, Hashable {
    case back, chest, legs, shoulders, arms, biceps, triceps, glutes, abs, fullBody, cardio

    /// Grupos que a região cobre no filtro da biblioteca ("Braços" cobre bíceps, tríceps e antebraços). Costas filtra só
    /// `back`, sem a lombar (DIV-056, fechada na r11).
    public var groups: Set<MuscleGroup> {
        switch self {
        case .back: [.back]
        case .chest: [.chest]
        case .legs: [.quadriceps, .hamstrings, .calves, .glutes]
        case .shoulders: [.shoulders]
        case .arms: [.biceps, .triceps, .forearms]
        case .biceps: [.biceps]
        case .triceps: [.triceps]
        case .glutes: [.glutes]
        case .abs: [.abs]
        case .fullBody: [.fullBody]
        case .cardio: [.cardio]
        }
    }

    /// Filtros de grupo muscular da biblioteca, na ordem do protótipo.
    public static let libraryFilters: [MuscleRegion] = [.back, .chest, .legs, .shoulders, .arms, .abs, .cardio]
}

public enum Equipment: String, Sendable, CaseIterable, Hashable, Codable {
    case barbell, dumbbellPair = "dumbbell_pair", dumbbellSingle = "dumbbell_single", machine, cable, kettlebell, band, bodyweight, other

    /// Filtro "Halteres" cobre par e único.
    public var filterFamily: Equipment { self == .dumbbellSingle ? .dumbbellPair : self }
    /// Filtros de equipamento da biblioteca, na ordem do protótipo.
    public static let libraryFilters: [Equipment] = [.dumbbellPair, .barbell, .machine, .cable, .bodyweight]
}

/// Tipo de registro: define as colunas da série (RN-SAU-EXERCICIO-002).
public enum LogType: String, Sendable, CaseIterable, Hashable, Codable {
    case weightReps = "weight_reps", reps, duration, distanceDuration = "distance_duration"
    public var hasLoad: Bool { self == .weightReps }
    public var hasReps: Bool { self == .weightReps || self == .reps }
    public var hasDuration: Bool { self == .duration || self == .distanceDuration }
}

/// "Como registrar" of the form: the type of record and, by time, how the time is counted (RN-SAU-EXERCICIO-010).
public enum RecordChoice: String, Sendable, CaseIterable, Hashable {
    case weightReps, reps, countdown, stopwatch, distanceDuration

    public var logType: LogType {
        switch self {
        case .weightReps: .weightReps
        case .reps: .reps
        case .countdown, .stopwatch: .duration
        case .distanceDuration: .distanceDuration
        }
    }

    /// Nil when it is not by time.
    public var countsUp: Bool? { logType.hasDuration ? self != .countdown : nil }

    public init(_ e: Exercise) {
        self = switch e.logType {
        case .weightReps: .weightReps
        case .reps: .reps
        case .duration: e.usesStopwatch ? .stopwatch : .countdown
        case .distanceDuration: .distanceDuration
        }
    }
}

public enum ExerciseOrigin: String, Sendable, Equatable, Codable { case base, family }

public struct Exercise: Sendable, Equatable, Identifiable, Hashable, Codable {
    public let id: String
    public var names: Localized<String>
    public var synonyms: Localized<[String]>
    public var primary: [MuscleGroup]
    public var secondary: [MuscleGroup]
    public var equipment: Equipment
    public var logType: LogType
    public var origin: ExerciseOrigin
    public var active: Bool
    public var steps: Localized<[String]>
    /// Quem criou (personalizado): dependente com conta só edita os que criou (RN-SAU-EXERCICIO-003).
    public var createdBy: String?
    /// Um dos exercícios curados do catálogo (sem `source` em ART-EXERCICIOS): acima dos importados na busca (ADR-0076).
    /// Opcional porque as sessões guardadas no aparelho antes deste campo não o têm.
    public var curated: Bool?
    /// Counts up with a stopwatch instead of a countdown (`timerMode` of the catalog); nil: the type of record says it.
    /// Optional because the sessions kept on the device before this field do not have it.
    public var stopwatch: Bool?

    public init(id: String, names: Localized<String>, synonyms: Localized<[String]> = .init([]), primary: [MuscleGroup],
                secondary: [MuscleGroup] = [], equipment: Equipment, logType: LogType, origin: ExerciseOrigin, active: Bool = true,
                steps: Localized<[String]> = .init([]), createdBy: String? = nil, curated: Bool? = nil, stopwatch: Bool? = nil) {
        self.id = id; self.names = names; self.synonyms = synonyms; self.primary = primary; self.secondary = secondary
        self.equipment = equipment; self.logType = logType; self.origin = origin; self.active = active; self.steps = steps
        self.createdBy = createdBy; self.curated = curated; self.stopwatch = stopwatch
    }

    public func hash(into h: inout Hasher) { h.combine(id) }
    public func name(_ language: AppLanguage) -> String { names(language) }
    public var isFamily: Bool { origin == .family }
    /// Distance and duration always; by duration, when the catalog says so (RN-SAU-TREINO-019).
    public var usesStopwatch: Bool { stopwatch ?? (logType == .distanceDuration) }
    /// Sem grupo muscular: o exercício não aparece no mapa (RF-SAU-EXERCICIO-003 C03).
    public var hasMuscles: Bool { !primary.isEmpty || !secondary.isEmpty }
}

/// Family exercise being created, copied or changed in the form.
public struct ExerciseDraft: Sendable, Equatable {
    public static let primaryMax = 3, secondaryMax = 5
    public var name: String
    /// Up to three (RF-SAU-EXERCICIO-003).
    public var primary: [MuscleGroup]
    public var secondary: [MuscleGroup]
    public var equipment: Equipment
    public var record: RecordChoice

    public init(name: String, primary: [MuscleGroup] = [], secondary: [MuscleGroup] = [], equipment: Equipment = .other, record: RecordChoice = .weightReps) {
        self.name = name; self.primary = primary; self.secondary = secondary; self.equipment = equipment; self.record = record
    }

    /// The form opened with an exercise: the primary groups that do not fit in three become secondary.
    public init(_ e: Exercise, language: AppLanguage) {
        self.init(name: e.name(language), primary: Array(e.primary.prefix(Self.primaryMax)), secondary: Array(e.primary.dropFirst(Self.primaryMax)) + e.secondary,
                  equipment: e.equipment, record: RecordChoice(e))
    }

    /// The secondary groups without the ones chosen as primary.
    public var secondaryLeft: [MuscleGroup] { Array(secondary.filter { !primary.contains($0) }.prefix(Self.secondaryMax)) }
    public var hasName: Bool { !name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    /// Marks or unmarks a primary group; a fourth one is ignored.
    public mutating func toggle(_ g: MuscleGroup) {
        if primary.contains(g) { primary.removeAll { $0 == g } } else if primary.count < Self.primaryMax { primary.append(g) }
    }
}

public enum ExerciseRules {
    public static let nameMax = 80

    /// Sem acentos e sem diferenciar maiúsculas (RN-SAU-EXERCICIO-004).
    public static func fold(_ s: String) -> String {
        s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "en_US_POSIX"))
            .trimmingCharacters(in: .whitespacesAndNewlines)
    }

    /// Filtros combináveis: grupo muscular (primário ou secundário) e equipamento.
    public struct Filter: Sendable, Equatable {
        public var regions: Set<MuscleRegion>
        public var equipment: Set<Equipment>
        public init(regions: Set<MuscleRegion> = [], equipment: Set<Equipment> = []) { self.regions = regions; self.equipment = equipment }
        public var isEmpty: Bool { regions.isEmpty && equipment.isEmpty }
    }

    /// Busca por nome e sinônimos no idioma do app, por relevância (`ExerciseRelevance`, ADR-0076); base Inativo some
    /// (RN-SAU-EXERCICIO-001). Sem texto: os já usados pelo membro (mais recentes primeiro), depois alfabética. Os filtros
    /// valem sobre o catálogo inteiro.
    public static func search(_ all: [Exercise], query: String, filter: Filter = .init(), language: AppLanguage,
                              recent: [String] = []) -> [Exercise] {
        let groups = filter.regions.reduce(into: Set<MuscleGroup>()) { $0.formUnion($1.groups) }
        let equip = Set(filter.equipment.map(\.filterFamily))
        let found = all.filter { e in
            guard e.active || e.origin == .family else { return false }
            if !groups.isEmpty, groups.isDisjoint(with: e.primary + e.secondary) { return false }
            if !equip.isEmpty, !equip.contains(e.equipment.filterFamily) { return false }
            return true
        }
        if !ExerciseRelevance.terms(query).isEmpty {
            return ExerciseRelevance.rank(found, text: query, used: Set(recent), language: language)
        }
        let position = Dictionary(recent.enumerated().map { ($1, $0) }, uniquingKeysWith: min)
        return found.map { (exercise: $0, used: position[$0.id] ?? Int.max, name: fold($0.name(language))) }
            .sorted { ($0.used, $0.name) < ($1.used, $1.name) }.map(\.exercise)
    }

    /// Sugestões de troca (RN-SAU-TREINO-014): mais músculos principais em comum; menos principais que o exercício de
    /// origem não tem; curados antes dos importados; mesmo equipamento; mais auxiliares em comum; nome. Depois deles, os
    /// de mesmo equipamento sem principal em comum. Saem o próprio exercício e os que o treino (ou a sessão) já tem. A
    /// mesma ordem de `codigo/contratos/health/exercise-swap.ts` e do app Android, conferida com
    /// `exercise-swap.reference.json`.
    public static func swapSuggestions(for current: Exercise, in all: [Exercise], excluding: Set<String> = [],
                                       language: AppLanguage) -> [Exercise] {
        let candidates = all.filter { $0.id != current.id && !excluding.contains($0.id) && ($0.active || $0.isFamily) }
        let primary = Set(current.primary), secondary = Set(current.secondary)
        let keyed = candidates.compactMap { e -> (exercise: Exercise, key: [Int], name: String)? in
            let shared = primary.intersection(e.primary).count
            let sameEquipment = e.equipment == current.equipment
            guard shared > 0 || sameEquipment else { return nil }
            let key = [-shared, e.primary.count - shared, e.curated == true ? 0 : 1, sameEquipment ? 0 : 1, -secondary.intersection(e.secondary).count]
            return (e, key, fold(e.name(language)))
        }
        return keyed.sorted { $0.key == $1.key ? $0.name < $1.name : $0.key.lexicographicallyPrecedes($1.key) }.map { $0.exercise }
    }

    public enum DraftError: Error, Equatable, Sendable { case nameRequired, nameTooLong, logTypeRequired, tooManyMuscles }

    /// Campos mínimos do personalizado (RF-SAU-EXERCICIO-003 C02): nome e tipo de registro.
    public static func validate(name: String, logType: LogType?, primary: [MuscleGroup], secondary: [MuscleGroup]) -> [DraftError] {
        var errors: [DraftError] = []
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { errors.append(.nameRequired) } else if trimmed.count > nameMax { errors.append(.nameTooLong) }
        if logType == nil { errors.append(.logTypeRequired) }
        if primary.count > 3 || secondary.count > 5 { errors.append(.tooManyMuscles) }
        return errors
    }

    /// Exercício base não é editado nem excluído; personalizado, por adulto ou pelo dependente que o criou.
    public static func canEdit(_ e: Exercise, viewer: Viewer) -> Bool {
        guard e.isFamily else { return false }
        return viewer.isAdult || e.createdBy == viewer.memberId
    }
}

/// 1RM estimado pela fórmula de Epley (RN-SAU-EXERCICIO-006).
public enum OneRepMax {
    /// Carga × (1 + repetições ÷ 30) com carga > 0 e 1 a 12 repetições; uma repetição = a própria carga; arredondado a 0,5.
    public static func estimate(loadKg: Double?, reps: Int?) -> Double? {
        guard let load = loadKg, load > 0, let reps, (1...12).contains(reps) else { return nil }
        let raw = reps == 1 ? load : load * (1 + Double(reps) / 30)
        return (raw * 2).rounded() / 2
    }
}

/// Série registrada (sessão salva, histórico e recordes).
public struct LoggedSet: Sendable, Equatable, Hashable, Codable {
    public var loadKg: Double?
    public var reps: Int?
    public var durationSeconds: Int?
    public init(loadKg: Double? = nil, reps: Int? = nil, durationSeconds: Int? = nil) {
        self.loadKg = loadKg; self.reps = reps; self.durationSeconds = durationSeconds
    }
}

/// Uma sessão de um exercício no histórico do membro (RF-SAU-EXERCICIO-005).
public struct ExerciseHistoryEntry: Sendable, Equatable, Identifiable, Codable {
    public let sessionId: String
    public let date: Date
    public let workoutName: String
    public let sets: [LoggedSet]
    public let note: String?
    public var id: String { sessionId }
    public init(sessionId: String, date: Date, workoutName: String, sets: [LoggedSet], note: String? = nil) {
        self.sessionId = sessionId; self.date = date; self.workoutName = workoutName; self.sets = sets; self.note = note
    }

    public var bestOneRepMax: Double? { sets.compactMap { OneRepMax.estimate(loadKg: $0.loadKg, reps: $0.reps) }.max() }
    public var heaviest: Double? { sets.compactMap(\.loadKg).max() }
}

public enum RecordKind: String, Sendable, CaseIterable { case heaviest, oneRepMax, mostReps, bestVolume }

public struct PersonalRecord: Sendable, Equatable {
    public let kind: RecordKind
    public let value: Double
    public let date: Date
    /// Série que deu o recorde (carga e repetições), quando há uma.
    public let set: LoggedSet?
}

public enum Records {
    /// Volume do exercício (RN-SAU-EXECUCAO-007): par de halteres conta a carga × 2; sem carga não soma.
    public static func volume(_ sets: [LoggedSet], equipment: Equipment) -> Double {
        let factor: Double = equipment == .dumbbellPair ? 2 : 1
        return sets.reduce(0) { $0 + ($1.loadKg ?? 0) * Double($1.reps ?? 0) * factor }
    }

    /// Recordes do membro no exercício (RN-SAU-EXERCICIO-007); só a partir da segunda sessão.
    public static func personalRecords(_ history: [ExerciseHistoryEntry], equipment: Equipment) -> [PersonalRecord] {
        guard history.count >= 2 else { return [] }
        let ordered = history.sorted { $0.date < $1.date }
        var best: [RecordKind: PersonalRecord] = [:]
        func offer(_ kind: RecordKind, _ value: Double?, _ date: Date, _ set: LoggedSet?) {
            guard let value, value > 0 else { return }
            // Empate em repetições: fica a série mais pesada (e, igual, a mais recente).
            if let current = best[kind], current.value > value
                || current.value == value && (kind != .mostReps || (current.set?.loadKg ?? 0) > (set?.loadKg ?? 0)) { return }
            best[kind] = PersonalRecord(kind: kind, value: value, date: date, set: set)
        }
        for entry in ordered {
            for set in entry.sets {
                offer(.heaviest, set.loadKg, entry.date, set)
                offer(.oneRepMax, OneRepMax.estimate(loadKg: set.loadKg, reps: set.reps), entry.date, set)
                offer(.mostReps, set.reps.map(Double.init), entry.date, set)
            }
            offer(.bestVolume, volume(entry.sets, equipment: equipment), entry.date, nil)
        }
        return RecordKind.allCases.compactMap { best[$0] }
    }

    /// Série nova é recorde se supera as marcas anteriores; na primeira sessão do exercício, nunca (RN-SAU-EXERCICIO-007).
    public static func isRecord(_ set: LoggedSet, previous: [ExerciseHistoryEntry]) -> Bool {
        guard !previous.isEmpty else { return false }
        let all = previous.flatMap(\.sets)
        if let load = set.loadKg, load > (all.compactMap(\.loadKg).max() ?? 0) { return true }
        if let rm = OneRepMax.estimate(loadKg: set.loadKg, reps: set.reps),
           rm > (all.compactMap { OneRepMax.estimate(loadKg: $0.loadKg, reps: $0.reps) }.max() ?? 0) { return true }
        if let reps = set.reps, reps > (all.compactMap(\.reps).max() ?? 0) { return true }
        return false
    }
}
