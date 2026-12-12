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
    public let id: String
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
    public let id: String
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
    public init(id: String, memberId: String, name: String, manualMinutes: Int? = nil, items: [WorkoutItem], lastSessionAt: Date? = nil,
                createdBy: String? = nil, copiedFrom: String? = nil) {
        self.id = id; self.memberId = memberId; self.name = name; self.manualMinutes = manualMinutes; self.items = items
        self.lastSessionAt = lastSessionAt; self.createdBy = createdBy; self.copiedFrom = copiedFrom
    }

    public var estimatedMinutes: Int { manualMinutes ?? WorkoutRules.estimatedMinutes(items) }
    public var exerciseCount: Int { items.count }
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

    /// Descanso de um superset: a soma dos descansos do grupo (RN-SAU-TREINO-013).
    public static func supersetRest(_ group: [WorkoutItem]) -> Int { group.map(\.restSeconds).reduce(0, +) }

    /// Novo exercício no treino: 3 séries e descanso padrão (RF-SAU-EXERCICIO-001 C05, RF-SAU-TREINO-015 C01).
    public static func newItem(id: String, exercise: Exercise, sets: Int = defaultNewSets) -> WorkoutItem {
        let target = exercise.logType.hasDuration ? SetTarget(durationSeconds: 45) : SetTarget(reps: 10)
        return WorkoutItem(id: id, exercise: exercise, sets: Array(repeating: target, count: sets))
    }

    /// "Adicionar N" da biblioteca: entram no fim do treino.
    public static func append(_ exercises: [Exercise], to items: [WorkoutItem], ids: (Int) -> String) -> [WorkoutItem] {
        items + exercises.enumerated().map { newItem(id: ids($0.offset), exercise: $0.element) }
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

    private static func flatten(_ blocks: [WorkoutBlock]) -> [WorkoutItem] {
        blocks.flatMap { block -> [WorkoutItem] in
            switch block { case .single(let i): [i]; case .superset(_, let g): g }
        }
    }

    /// Superset de 2 a 4 exercícios consecutivos (RN-SAU-TREINO-013): junta `itemId` com o vizinho `otherId`.
    public static func makeSuperset(_ items: [WorkoutItem], _ itemId: String, with otherId: String, groupId: String) -> [WorkoutItem]? {
        guard let a = items.firstIndex(where: { $0.id == itemId }), let b = items.firstIndex(where: { $0.id == otherId }),
              abs(a - b) == 1 else { return nil }
        var out = items
        let existing = out[a].supersetId ?? out[b].supersetId
        let id = existing ?? groupId
        let members = out.filter { $0.supersetId == id }.count + [out[a], out[b]].filter { $0.supersetId != id }.count
        guard members <= 4 else { return nil }
        out[a].supersetId = id
        out[b].supersetId = id
        return out
    }

    /// Desfazer superset: independentes, na mesma ordem.
    public static func ungroup(_ items: [WorkoutItem], supersetId: String) -> [WorkoutItem] {
        items.map { var i = $0; if i.supersetId == supersetId { i.supersetId = nil }; return i }
    }

    /// Trocar por equivalente (RN-SAU-TREINO-014): herda séries e alvos de repetição/duração; a carga fica só se o
    /// equipamento é o mesmo.
    public static func swap(_ item: WorkoutItem, to exercise: Exercise) -> WorkoutItem {
        var out = item
        let keepLoad = exercise.equipment == item.exercise.equipment && exercise.logType.hasLoad
        out.exercise = exercise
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

    /// Regiões do dia ("Costas e bíceps", "Peito, ombros e tríceps"): as que são principais em 2 ou mais exercícios, mais
    /// as que aparecem em 3 ou mais exercícios contando os músculos auxiliares. Sem nenhuma região forte (treino de corpo
    /// todo), as três primeiras pelo músculo principal de cada exercício; com uma só, completa até duas pela participação.
    /// Abdômen, lombar, corpo todo e cardio não entram.
    public static func focus(_ items: [WorkoutItem]) -> [MuscleRegion] {
        let skip: Set<MuscleRegion> = [.abs, .fullBody, .cardio]
        var counts: [MuscleRegion: Int] = [:], involvement: [MuscleRegion: Int] = [:]
        var order: [MuscleRegion] = [], firstOrder: [MuscleRegion] = []
        func regions(_ groups: [MuscleGroup]) -> [MuscleRegion] {
            var seen: [MuscleRegion] = []
            for g in groups where g != .lowerBack && !seen.contains(g.region) && !skip.contains(g.region) { seen.append(g.region) }
            return seen
        }
        for item in items {
            let primary = regions(item.exercise.primary)
            if let first = primary.first, !firstOrder.contains(first) { firstOrder.append(first) }
            for region in primary {
                if counts[region] == nil { order.append(region) }
                counts[region, default: 0] += 1
            }
            for region in Set(primary + regions(item.exercise.secondary)) { involvement[region, default: 0] += 1 }
        }
        let strong = order.filter { (counts[$0] ?? 0) >= 2 }
        guard !strong.isEmpty else { return Array(firstOrder.prefix(3)) }
        let wide = order.filter { !strong.contains($0) && (involvement[$0] ?? 0) >= 3 }
        if strong.count + wide.count >= 2 { return strong + wide }
        let rest = order.filter { !strong.contains($0) }.enumerated()
            .sorted { a, b in
                let (ia, ib) = (involvement[a.element] ?? 0, involvement[b.element] ?? 0)
                return ia != ib ? ia > ib : a.offset < b.offset
            }.map(\.element)
        return Array((strong + rest).prefix(2))
    }
}
