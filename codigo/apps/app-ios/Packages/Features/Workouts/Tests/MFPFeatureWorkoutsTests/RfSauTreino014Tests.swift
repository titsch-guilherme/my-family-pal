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
        // Ordem da RN: os curados com os mesmos músculos principais vêm antes; o personalizado não é curado.
        #expect(Array(ids.prefix(3)) == ["back-squat", "walking-lunge", "goblet-squat"], "\(ids.prefix(6))")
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

    @Test("[RF-SAU-TREINO-014] Ordem da RN e exclusão do que o treino já tem")
    func literalOrder() async throws {
        let w = await World()
        let pull = Set(await w.workout("w-pull1").items.map(\.exercise.id))
        // The catalog generated from the free-exercise-db (ADR-0074) has many more candidates, so the order of the RN
        // is checked as a rule; the reference swaps are in ExerciseRelevanceTests.
        func key(_ e: Exercise, _ source: Exercise) -> [Int] {
            let shared = e.primary.filter { source.primary.contains($0) }.count
            return [-shared, e.primary.count - shared, e.curated == true ? 0 : 1, e.equipment == source.equipment ? 0 : 1,
                    -e.secondary.filter { source.secondary.contains($0) }.count]
        }
        for sourceId in ["barbell-bent-over-row", "dumbbell-pullover"] {
            let source = ex(sourceId)
            let list = try await w.uc.swapSuggestions(for: source, excluding: pull, language: .ptBR)
            #expect(!list.isEmpty)
            #expect(!list.contains { pull.contains($0.id) || $0.id == sourceId })
            #expect(zip(list, list.dropFirst()).allSatisfy { key($0, source).lexicographicallyPrecedes(key($1, source)) || key($0, source) == key($1, source) })
        }
    }

    @Test("[RF-SAU-TREINO-014] C02 trocar repetições por tempo dá a cada série um alvo de tempo, e o cronômetro fica com uma")
    func swapsTheWayOfRecording() async {
        let item = await World().workout("w-legs1").items[1]
        let plank = WorkoutRules.swap(item, to: ex("plank"))
        #expect(plank.sets == item.sets.map { _ in SetTarget(durationSeconds: 60) })
        #expect(WorkoutRules.swap(item, to: ex("running")).sets == [SetTarget(durationSeconds: 1200)])
        let back = WorkoutRules.swap(plank, to: ex("back-squat"))
        #expect(back.sets == item.sets.map { _ in SetTarget(reps: 12) })
    }
}
