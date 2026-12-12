import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino014Tests {
    @Test("[RF-SAU-TREINO-014] C01 Sugestões de troca")
    func suggestions() async throws {
        let w = await World()
        _ = try await w.gateway.createCustomExercise(FakeWorkoutsGateway.boxStepUp)
        let list = try await w.uc.swapSuggestions(for: ex("leg-press-45"), language: .ptBR)
        #expect(!list.contains { $0.id == "leg-press-45" })
        let ids = list.map(\.id)
        for id in ["goblet-squat", "walking-lunge", "fam-box-step-up"] { #expect(ids.contains(id)) }
        // O mais próximo primeiro: músculos principais em comum e o mesmo equipamento, depois os auxiliares em comum.
        #expect(Array(ids.prefix(4)) == ["walking-lunge", "back-squat", "goblet-squat", "leg-extension"], "\(ids)")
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
}
