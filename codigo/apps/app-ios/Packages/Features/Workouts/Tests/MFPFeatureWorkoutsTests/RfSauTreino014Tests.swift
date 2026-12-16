import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

@Suite struct RfSauTreino014Tests {
    @Test("[RF-SAU-TREINO-014] C01 Sugestões de troca")
    func suggestions() async throws {
        let w = await World()
        _ = try await w.gateway.createCustomExercise(FakeWorkoutsGateway.boxStepUp)
        let list = try await w.uc.swapSuggestions(for: ex("leg-press-45"), language: .ptBR)
        #expect(!list.contains { $0.id == "leg-press-45" })
        let ids = list.map(\.id)
        for id in ["goblet-squat", "walking-lunge", "fam-box-step-up"] { #expect(ids.contains(id)) }
        // Ordem da RN: mais músculos principais em comum, depois o mesmo equipamento, depois o nome.
        // O catálogo gerado (ADR-0074) tem outros com os mesmos músculos (ex.: terra sumô) entre estes.
        let known = ["goblet-squat", "back-squat", "walking-lunge", "fam-box-step-up"]
        #expect(ids.filter(known.contains) == known, "\(ids)")
        #expect(ids.first == "goblet-squat")
        let counts = list.prefix { !Set($0.primary).isDisjoint(with: [.quadriceps, .glutes]) }
            .map { Set($0.primary).intersection([.quadriceps, .glutes]).count }
        #expect(counts == counts.sorted(by: >))
        // Primeiro o mesmo grupo primário, depois o mesmo equipamento.
        let firstOther = list.firstIndex { Set($0.primary).isDisjoint(with: [.quadriceps, .glutes]) } ?? list.count
        #expect(list[firstOther...].allSatisfy { $0.equipment == .machine })
    }

    @Test("[RF-SAU-TREINO-014] C02 Troca mantém as séries")
    func keepsSets() async {
        let legs = await World().workout("w-legs1")
        let hack = WorkoutRules.swap(legs.items[1], to: ex("leg-extension"))
        #expect(hack.sets == legs.items[1].sets)
        let lunge = WorkoutRules.swap(legs.items[1], to: ex("walking-lunge"))
        #expect(lunge.sets.map(\.reps) == [12, 12, 12])
        #expect(lunge.sets.allSatisfy { $0.loadKg == nil })
        #expect(lunge.restSeconds == 90)
    }

    @Test("[RF-SAU-TREINO-014] Ordem literal da RN e exclusão do que o treino já tem (decisão 2 da r11)")
    func literalOrder() async throws {
        let w = await World()
        let pull = Set(await w.workout("w-pull1").items.map(\.exercise.id))
        // The fake lists the curated exercises, as the prototypes do: the first three are known by name.
        let row = try await w.uc.swapSuggestions(for: ex("barbell-bent-over-row"), excluding: pull, language: .ptBR)
        #expect(Array(row.prefix(3)).map(\.id) == ["deadlift", "seated-cable-row", "fam-inverted-row"], "\(row.map(\.id))")
        let pullover = try await w.uc.swapSuggestions(for: ex("dumbbell-pullover"), excluding: pull, language: .ptBR)
        #expect(Array(pullover.prefix(3)).map { $0.name(.ptBR) } == ["Crucifixo com halteres", "Supino inclinado com halteres", "Crucifixo no cabo"],
                "\(pullover.map { $0.name(.ptBR) })")
        // And the whole list follows the RN: more primary muscles in common first, then the same equipment.
        func key(_ e: Exercise, _ source: Exercise) -> [Int] {
            [-e.primary.filter { source.primary.contains($0) }.count, e.equipment == source.equipment ? 0 : 1]
        }
        for sourceId in ["barbell-bent-over-row", "dumbbell-pullover"] {
            let source = ex(sourceId)
            let list = try await w.uc.swapSuggestions(for: source, excluding: pull, language: .ptBR)
            #expect(!list.isEmpty)
            #expect(!list.contains { pull.contains($0.id) || $0.id == sourceId })
            #expect(zip(list, list.dropFirst()).allSatisfy { key($0, source).lexicographicallyPrecedes(key($1, source)) || key($0, source) == key($1, source) })
        }
    }
}
