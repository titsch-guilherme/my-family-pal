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
        #expect(Array(ids.prefix(4)) == ["goblet-squat", "back-squat", "walking-lunge", "fam-box-step-up"], "\(ids)")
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
        let row = try await w.uc.swapSuggestions(for: ex("barbell-bent-over-row"), excluding: pull, language: .ptBR)
        #expect(Array(row.prefix(3)).map(\.id) == ["deadlift", "seated-cable-row", "fam-inverted-row"], "\(row.map(\.id))")
        #expect(!row.contains { pull.contains($0.id) })
        let pullover = try await w.uc.swapSuggestions(for: ex("dumbbell-pullover"), excluding: pull, language: .ptBR)
        #expect(Array(pullover.prefix(3)).map { $0.name(.ptBR) } == ["Crucifixo com halteres", "Supino inclinado com halteres", "Crucifixo no cabo"],
                "\(pullover.map { $0.name(.ptBR) })")
    }
}
