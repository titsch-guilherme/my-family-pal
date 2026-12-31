import Foundation
import Testing
@testable import MFPFeatureWorkouts

// On the main actor: `T.portuguese` is one value for the whole process, and other suites read it there (DIV-2444).
@MainActor @Suite struct RfSauTreino002Tests {
    init() { T.portuguese = true }

    @Test("[RF-SAU-TREINO-002] C01 Detalhe")
    func detail() async throws {
        let w = await World()
        let legs = await w.workout("w-legs1")
        #expect(legs.estimatedMinutes == 62)
        let blocks = WorkoutRules.blocks(legs.items)
        #expect(blocks.count == 6)
        guard case .superset(_, let group) = blocks[4] else { Issue.record("superset esperado"); return }
        #expect(group.map(\.exercise.id) == ["barbell-hip-thrust", "crunch"])
        #expect(WorkoutRules.supersetRest(group) == 180)
        #expect(legs.items[0].sets.map(\.reps) == [10, 8, 8, 6])
        #expect(legs.items[0].sets.map(\.loadKg) == [60, 70, 75, 80])
        #expect(legs.items.allSatisfy { $0.restSeconds == 90 })
    }

    @Test("[RF-SAU-TREINO-002] Resumo de músculos do treino (decisão 1 da r11)")
    func muscleSummary() async throws {
        let w = await World()
        func focus(_ id: String) async -> [MuscleRegion] { WorkoutRules.focus(await w.workout(id).items) }
        // Regiões com 4 pontos ou mais (principal 2, auxiliar 1), as principais primeiro, até três.
        #expect(await focus("w-push1") == [.chest, .shoulders, .triceps])
        #expect(await focus("w-pull1") == [.back, .biceps])
        #expect(await focus("w-legs1") == [.legs, .glutes])
        #expect(await focus("w-marina-a") == [.chest, .shoulders, .triceps])
        #expect(await focus("w-marina-c") == [.back, .shoulders])
        // Menos de duas regiões com 4 pontos: as principais na ordem dos exercícios, até três (o Corpo todo A só tem
        // o abdômen com 4 pontos; o B, nenhuma).
        #expect(await focus("w-theo-a") == [.legs, .glutes, .chest])
        #expect(await focus("w-theo-b") == [.legs, .glutes, .back])
        #expect(Fmt.focus(await w.workout("w-theo-a").items) == "Pernas, glúteos e peito")
        #expect(Fmt.focus(await w.workout("w-theo-b").items) == "Pernas, glúteos e costas")
        #expect(Fmt.focus(await w.workout("w-legs1").items) == "Pernas e glúteos")
        #expect(Fmt.focus(await w.workout("w-pull1").items) == "Costas e bíceps")
    }

    @Test("[RF-SAU-TREINO-002] C01 the day header shows the most common rest of the workout, not always 1:30")
    func usualRest() async throws {
        let w = await World()
        var items = Array(await w.workout("w-legs1").items.prefix(3))
        for (i, rest) in [90, 120, 120].enumerated() { items[i].restSeconds = rest }
        #expect(WorkoutRules.usualRest(items) == 120)
        items[2].restSeconds = 60
        #expect(WorkoutRules.usualRest(items) == 90, "in a tie, the first one")
        #expect(WorkoutRules.usualRest([]) == WorkoutRules.defaultRestSeconds)
    }
}
