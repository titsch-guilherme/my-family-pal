import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino015Tests {
    @Test("[RF-SAU-TREINO-015] C01 Descanso padrão")
    func defaultRest() {
        let item = WorkoutRules.newItem(id: "a", exercise: ex("leg-extension"))
        #expect(item.restSeconds == 90)
        #expect(item.sets.count == 3)
    }

    @Test("[RF-SAU-TREINO-015] C02 Duração estimada")
    func treino015Estimate() {
        // 3 × 10 com 90 s: 3 × (30 + 90) + 60 = 420 s = 7 min.
        let a = WorkoutItem(id: "a", exercise: ex("leg-extension"), sets: Array(repeating: SetTarget(reps: 10), count: 3))
        #expect(WorkoutRules.estimatedMinutes([a]) == 7)
        // Por duração: 3 × (45 + 90) + 60 = 465 s ≈ 8 min.
        let p = WorkoutItem(id: "p", exercise: ex("plank"), sets: Array(repeating: SetTarget(durationSeconds: 45), count: 3))
        #expect(WorkoutRules.estimatedMinutes([p]) == 8)
        // Superset: o descanso somado entra uma vez por rodada.
        var b = a; b = WorkoutItem(id: "b", exercise: ex("lying-leg-curl"), sets: a.sets, supersetId: "s")
        var a2 = a; a2.supersetId = "s"
        #expect(WorkoutRules.estimatedMinutes([a2, b]) == Int((Double(30 * 3 * 2 + 120 + 3 * 180) / 60).rounded()))
        // A duração informada prevalece.
        #expect(Workout(id: "w", memberId: "m", name: "x", manualMinutes: 50, items: [a]).estimatedMinutes == 50)
        #expect(Workout(id: "w", memberId: "m", name: "x", items: [a]).estimatedMinutes == 7)
    }
}
