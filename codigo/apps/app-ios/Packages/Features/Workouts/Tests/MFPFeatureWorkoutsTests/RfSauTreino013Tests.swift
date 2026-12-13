import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino013Tests {
    @Test("[RF-SAU-TREINO-013] C01 Criar superset")
    func treino013Create() async throws {
        let legs = await World().workout("w-legs1")
        let items = try #require(WorkoutRules.makeSuperset(legs.items, legs.items[2].id, with: legs.items[3].id, groupId: "ss-new"))
        #expect(items[2].supersetId == "ss-new" && items[3].supersetId == "ss-new")
        // Só exercícios vizinhos, até 4.
        #expect(WorkoutRules.makeSuperset(legs.items, legs.items[0].id, with: legs.items[2].id, groupId: "x") == nil)
        let three = try #require(WorkoutRules.makeSuperset(legs.items, legs.items[3].id, with: legs.items[4].id, groupId: "x"))
        #expect(WorkoutRules.blocks(three).count == 5)
        let four = try #require(WorkoutRules.makeSuperset(three, three[2].id, with: three[3].id, groupId: "y"))
        #expect(WorkoutRules.makeSuperset(four, four[6].id, with: four[5].id, groupId: "z") == nil)
    }

    @Test("[RF-SAU-TREINO-013] C02 Desfazer superset")
    func undo() async {
        let legs = await World().workout("w-legs1")
        let items = WorkoutRules.ungroup(legs.items, supersetId: "ss-legs")
        #expect(items.allSatisfy { $0.supersetId == nil })
        #expect(items.map(\.id) == legs.items.map(\.id))
    }

    @Test("[RF-SAU-TREINO-013] C03 Descanso do superset")
    func rest() async throws {
        let w = await World()
        let pull = await w.workout("w-pull1")
        let group = pull.items.filter { $0.supersetId == "ss-arms" }
        #expect(WorkoutRules.supersetRest(group) == 150)
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: 5)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest == nil && s.currentIndex == 6)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest?.totalSeconds == 150)
        #expect(s.currentIndex == 5)
    }
}
