import Foundation

// Treino (RN-SAU-TREINO-001, -003, -004, -011 a -016).

/// Alvo de uma série: repetições ou duração, e carga opcional em kg (valor interno; exibida na unidade do app).
public struct SetTarget: Sendable, Equatable, Hashable, Codable {
    public var reps: Int?
    public var durationSeconds: Int?
    public var loadKg: Double?
    public init(reps: Int? = nil, durationSeconds: Int? = nil, loadKg: Double? = nil) {
        self.reps = reps; self.durationSeconds = durationSeconds; self.loadKg = loadKg
    }
}

/// Exercício do treino: aponta para a biblioteca e guarda séries, descanso e o grupo de superset.
public struct WorkoutItem: Sendable, Equatable, Identifiable, Hashable {
    public internal(set) var id: String
    public var exercise: Exercise
    public var sets: [SetTarget]
    public var restSeconds: Int
    /// Itens consecutivos com o mesmo `supersetId` formam um superset (2 a 4).
    public var supersetId: String?
    public init(id: String, exercise: Exercise, sets: [SetTarget], restSeconds: Int = WorkoutRules.defaultRestSeconds, supersetId: String? = nil) {
        self.id = id; self.exercise = exercise; self.sets = sets; self.restSeconds = restSeconds; self.supersetId = supersetId
    }
}

public struct Workout: Sendable, Equatable, Identifiable {
    /// No treino novo, o id do serviço (`aggregateId` do CreateWorkout, DEC-050) substitui o provisório.
    public var id: String
    public var memberId: String
    public var name: String
    /// Duração informada à mão (prevalece sobre a calculada, RN-SAU-TREINO-015).
    public var manualMinutes: Int?
    public var items: [WorkoutItem]
    /// Sessão mais recente ("feito há N dias", RN-SAU-TREINO-006).
    public var lastSessionAt: Date?
    /// Quem criou, quando foi outro adulto ou o responsável (RN-SAU-TREINO-008) ou a cópia (RN-SAU-TREINO-016).
    public var createdBy: String?
    public var copiedFrom: String?
    /// The last edit, by anyone; nil when the service did not say.
    public var updatedAt: Date?
    /// Grows with each edit (DIV-2349); nil when the service did not say, and while a change made here has no answer yet:
    /// the version before it never goes with the new content.
    public var version: Int?
    public init(id: String, memberId: String, name: String, manualMinutes: Int? = nil, items: [WorkoutItem], lastSessionAt: Date? = nil,
                createdBy: String? = nil, copiedFrom: String? = nil, updatedAt: Date? = nil, version: Int? = nil) {
        self.id = id; self.memberId = memberId; self.name = name; self.manualMinutes = manualMinutes; self.items = items
        self.lastSessionAt = lastSessionAt; self.createdBy = createdBy; self.copiedFrom = copiedFrom; self.updatedAt = updatedAt
        self.version = version
    }

    public var estimatedMinutes: Int { manualMinutes ?? WorkoutRules.estimatedMinutes(items) }
    public var exerciseCount: Int { items.count }
}

/// What the service answered to a workout sent whole: `version` is the one of that content (DIV-2349); nil when it did not say, or
/// when it is a service that does not compare versions yet.
public struct SavedWorkout: Sendable, Equatable {
    public let id: String
    public let version: Int?
    public init(id: String, version: Int? = nil) { self.id = id; self.version = version }
}

/// Bloco de exibição: um exercício sozinho ou um superset.
public enum WorkoutBlock: Sendable, Equatable {
    case single(WorkoutItem)
    case superset(id: String, items: [WorkoutItem])
}

public enum WorkoutRules {
    public static let defaultRestSeconds = 90
    public static let nameMax = 60
    public static let defaultNewSets = 3

    public enum ValidationError: Error, Equatable, Sendable { case nameRequired, nameTooLong, noExercises, tooManyExercises }

    /// RN-SAU-TREINO-001/-004: nome 1 a 60, de 1 a 50 exercícios.
    public static func validate(name: String, items: [WorkoutItem]) -> [ValidationError] {
        var e: [ValidationError] = []
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { e.append(.nameRequired) } else if trimmed.count > nameMax { e.append(.nameTooLong) }
        if items.isEmpty { e.append(.noExercises) } else if items.count > 50 { e.append(.tooManyExercises) }
        return e
    }

    /// The most common rest of a workout, for the day header ("descanso padrão 1:30"); in a tie, the one that comes first.
    public static func usualRest(_ items: [WorkoutItem]) -> Int {
        let counts = Dictionary(items.map { ($0.restSeconds, 1) }, uniquingKeysWith: +)
        guard let most = counts.values.max() else { return defaultRestSeconds }
        return items.first { counts[$0.restSeconds] == most }?.restSeconds ?? defaultRestSeconds
    }

    /// Duração estimada (RN-SAU-TREINO-015): por série, 3 s por repetição (ou a duração) + descanso; + 60 s por
    /// exercício; num superset, o descanso somado entra uma vez por rodada. Arredondada para minutos.
    public static func estimatedMinutes(_ items: [WorkoutItem]) -> Int {
        var seconds = 0
        for block in blocks(items) {
            switch block {
            case .single(let item):
                for set in item.sets { seconds += work(set) + item.restSeconds }
                seconds += 60
            case .superset(_, let group):
                let rounds = group.map(\.sets.count).max() ?? 0
                let rest = group.map(\.restSeconds).reduce(0, +)
                for item in group { seconds += item.sets.reduce(0) { $0 + work($1) } + 60 }
                seconds += rounds * rest
            }
        }
        return Int((Double(seconds) / 60).rounded())
    }

    private static func work(_ set: SetTarget) -> Int { set.durationSeconds ?? (set.reps ?? 0) * 3 }

    /// Agrupa os itens consecutivos do mesmo superset.
    public static func blocks(_ items: [WorkoutItem]) -> [WorkoutBlock] {
        var out: [WorkoutBlock] = []
        var i = 0
        while i < items.count {
            if let group = items[i].supersetId {
                var j = i
                while j < items.count, items[j].supersetId == group { j += 1 }
                out.append(j - i > 1 ? .superset(id: group, items: Array(items[i..<j])) : .single(items[i]))
                i = j
            } else { out.append(.single(items[i])); i += 1 }
        }
        return out
    }

    /// The service does not name the items of a workout, and what is read has their place as the id: after a change of order
    /// the same id would be another exercise, under a sheet that is open. The items of `read` keep the ids of the same
    /// exercises in `shown` (DIV-2293), and their supersets keep theirs, which the service numbers by place too (DIV-2332).
    public static func keepingIds(_ read: [WorkoutItem], of shown: [WorkoutItem]) -> [WorkoutItem] {
        var left = shown
        let known = read.map { item in left.firstIndex { $0.exercise.id == item.exercise.id }.map { left.remove(at: $0).id } }
        var taken = Set(known.compactMap { $0 })
        var groups: [String: String] = [:]
        for (item, id) in zip(read, known) {
            guard let group = item.supersetId, groups[group] == nil, let id,
                  let old = shown.first(where: { $0.id == id })?.supersetId, !groups.values.contains(old) else { continue }
            groups[group] = old
        }
        for group in read.compactMap(\.supersetId) where groups[group] == nil {
            var fresh = group
            while groups.values.contains(fresh) { fresh += "+" }
            groups[group] = fresh
        }
        return zip(read, known).map { item, id in
            var out = item
            out.supersetId = item.supersetId.flatMap { groups[$0] }
            if let id { out.id = id; return out }
            while !taken.insert(out.id).inserted { out.id += "+" }
            return out
        }
    }

    /// Descanso de um superset: a soma dos descansos do grupo (RN-SAU-TREINO-013).
    public static func supersetRest(_ group: [WorkoutItem]) -> Int { group.map(\.restSeconds).reduce(0, +) }

    /// Novo exercício no treino, com os padrões de série do dono do treino (RN-SAU-TREINO-019); quem não escolheu tem os do
    /// app: 3 séries de 12 repetições (ou 60 s) e 1:30 de descanso (RN-SAU-TREINO-015, DEC-645).
    public static func newItem(id: String, exercise: Exercise, defaults: TrainingDefaults = .app) -> WorkoutItem {
        WorkoutItem(id: id, exercise: exercise, sets: defaults.sets(of: exercise), restSeconds: defaults.restSeconds)
    }

    /// Exercício adicionado durante a execução: sempre 3 séries e o descanso do app (RF-SAU-EXECUCAO-005 C03);
    /// com cronômetro, uma só, de 20 min (SAU-P-34).
    public static func newSessionItem(id: String, exercise: Exercise) -> WorkoutItem {
        WorkoutItem(id: id, exercise: exercise, sets: TrainingDefaults.app.sets(of: exercise))
    }

    /// "Adicionar N" da biblioteca: entram no fim do treino.
    public static func append(_ exercises: [Exercise], to items: [WorkoutItem], defaults: TrainingDefaults = .app, ids: (Int) -> String) -> [WorkoutItem] {
        items + exercises.enumerated().map { newItem(id: ids($0.offset), exercise: $0.element, defaults: defaults) }
    }

    /// Mover para cima/baixo (por menu ou arrastando, RN-SAU-TREINO-012); um superset se move como bloco.
    public static func move(_ items: [WorkoutItem], itemId: String, by delta: Int) -> [WorkoutItem] {
        var blocks = blocks(items)
        guard let from = blocks.firstIndex(where: { block in
            switch block { case .single(let i): i.id == itemId; case .superset(_, let g): g.contains { $0.id == itemId } }
        }) else { return items }
        let to = from + delta
        guard blocks.indices.contains(to) else { return items }
        let b = blocks.remove(at: from)
        blocks.insert(b, at: to)
        return flatten(blocks)
    }

    /// Arrastar: leva o bloco do item para a posição do bloco de `before`.
    public static func move(_ items: [WorkoutItem], itemId: String, before targetId: String) -> [WorkoutItem] {
        var blocks = blocks(items)
        func index(_ id: String) -> Int? {
            blocks.firstIndex { block in
                switch block { case .single(let i): i.id == id; case .superset(_, let g): g.contains { $0.id == id } }
            }
        }
        guard let from = index(itemId), let to = index(targetId), from != to else { return items }
        let b = blocks.remove(at: from)
        blocks.insert(b, at: from < to ? to - 1 : to)
        return flatten(blocks)
    }

    /// Arrastar pela alça (RF-SAU-TREINO-012 C01, C03): o bloco da posição `from` (o exercício ou o superset inteiro) vai
    /// para a posição `to` da lista de blocos, como no Android.
    public static func moveBlock(_ items: [WorkoutItem], from: Int, to: Int) -> [WorkoutItem] {
        var blocks = blocks(items)
        guard blocks.indices.contains(from), blocks.indices.contains(to), from != to else { return items }
        blocks.insert(blocks.remove(at: from), at: to)
        return flatten(blocks)
    }

    private static func flatten(_ blocks: [WorkoutBlock]) -> [WorkoutItem] {
        blocks.flatMap { block -> [WorkoutItem] in
            switch block { case .single(let i): [i]; case .superset(_, let g): g }
        }
    }

    /// Máximo de exercícios num superset (RN-SAU-TREINO-013).
    public static let supersetMax = 4

    /// Superset de 2 a 4 exercícios consecutivos (RN-SAU-TREINO-013): junta `itemId` com o vizinho `otherId`.
    public static func makeSuperset(_ items: [WorkoutItem], _ itemId: String, with otherId: String, groupId: String) -> [WorkoutItem]? {
        guard let a = items.firstIndex(where: { $0.id == itemId }), let b = items.firstIndex(where: { $0.id == otherId }),
              abs(a - b) == 1 else { return nil }
        var out = items
        let existing = out[a].supersetId ?? out[b].supersetId
        let id = existing ?? groupId
        let members = out.filter { $0.supersetId == id }.count + [out[a], out[b]].filter { $0.supersetId != id }.count
        guard members <= supersetMax else { return nil }
        out[a].supersetId = id
        out[b].supersetId = id
        return out
    }

    /// Desfazer superset: independentes, na mesma ordem.
    public static func ungroup(_ items: [WorkoutItem], supersetId: String) -> [WorkoutItem] {
        items.map { var i = $0; if i.supersetId == supersetId { i.supersetId = nil }; return i }
    }

    /// Trocar por equivalente (RN-SAU-TREINO-014): herda séries e alvos de repetição/duração; a carga fica só se o
    /// equipamento é o mesmo. Entre repetição e tempo o alvo de antes não serve: fica o número de séries, com o alvo padrão
    /// do novo (12 repetições ou 60 s, DIV-1584).
    public static func swap(_ item: WorkoutItem, to exercise: Exercise) -> WorkoutItem {
        var out = item
        let keepLoad = exercise.equipment == item.exercise.equipment && exercise.logType.hasLoad
        out.exercise = exercise
        if exercise.logType.hasDuration != item.exercise.logType.hasDuration, let target = newSessionItem(id: item.id, exercise: exercise).sets.first {
            out.sets = Array(repeating: target, count: item.sets.count)
            return out
        }
        out.sets = item.sets.map { SetTarget(reps: $0.reps, durationSeconds: $0.durationSeconds, loadKg: keepLoad ? $0.loadKg : nil) }
        return out
    }

    /// "Aplicar às séries seguintes": a carga da série `index` vai para as seguintes (RF-SAU-TREINO-011 C03).
    public static func applyLoadForward(_ sets: [SetTarget], from index: Int) -> [SetTarget] {
        guard sets.indices.contains(index) else { return sets }
        var out = sets
        for i in (index + 1)..<out.count { out[i].loadKg = sets[index].loadKg }
        return out
    }

    /// Cópia independente para outro membro (RN-SAU-TREINO-016): sem sessões; dependente recebe as cargas em branco.
    public static func copy(_ w: Workout, to target: HealthMember, by author: String, newId: String) -> Workout {
        let blank = target.isDependent
        let items = w.items.enumerated().map { idx, item in
            WorkoutItem(id: "\(newId)-\(idx)", exercise: item.exercise,
                        sets: item.sets.map { SetTarget(reps: $0.reps, durationSeconds: $0.durationSeconds, loadKg: blank ? nil : $0.loadKg) },
                        restSeconds: item.restSeconds, supersetId: item.supersetId)
        }
        return Workout(id: newId, memberId: target.id, name: w.name, manualMinutes: w.manualMinutes, items: items,
                       lastSessionAt: nil, createdBy: author, copiedFrom: w.memberId)
    }

    /// Resumo de músculos do treino ("Costas e bíceps", "Pernas e glúteos"), decisão 1 da rodada r11 (regra do Android com
    /// dois ajustes): cada exercício dá 2 pontos à região de um músculo principal e 1 à de um auxiliar que não seja região
    /// principal do mesmo exercício; quadríceps, posteriores de coxa e panturrilhas somam como Pernas. Entram as regiões
    /// com 4 pontos ou mais, as que são principais em algum exercício primeiro (na ordem dos exercícios), até três. Se
    /// menos de duas chegam a 4 pontos, entram as regiões principais na ordem dos exercícios, até três.
    public static func focus(_ items: [WorkoutItem]) -> [MuscleRegion] {
        var points: [MuscleRegion: Int] = [:]
        var primaryOrder: [MuscleRegion] = [], secondaryOrder: [MuscleRegion] = []
        func unique(_ groups: [MuscleGroup]) -> [MuscleRegion] {
            groups.reduce(into: [MuscleRegion]()) { if !$0.contains($1.region) { $0.append($1.region) } }
        }
        for item in items {
            let primary = unique(item.exercise.primary)
            let secondary = unique(item.exercise.secondary).filter { !primary.contains($0) }
            for region in primary {
                points[region, default: 0] += 2
                if !primaryOrder.contains(region) { primaryOrder.append(region) }
            }
            for region in secondary {
                points[region, default: 0] += 1
                if !secondaryOrder.contains(region) { secondaryOrder.append(region) }
            }
        }
        let ranked = primaryOrder + secondaryOrder.filter { !primaryOrder.contains($0) }
        let strong = ranked.filter { (points[$0] ?? 0) >= 4 }
        return Array((strong.count >= 2 ? strong : primaryOrder).prefix(3))
    }
}
