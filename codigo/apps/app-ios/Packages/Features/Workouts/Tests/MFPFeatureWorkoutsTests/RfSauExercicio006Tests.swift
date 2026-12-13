import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExercicio006Tests {
    @Test("[RF-SAU-EXERCICIO-006] C01 Recorde na sessão")
    func recordInSession() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        SessionRules.go(&s, to: i)
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 15, reps: 12), at: w.clock.now)
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 12, reps: 8), at: w.clock.now)
        #expect(s.exercises[i].sets.map(\.record) == [true, false, false])
        #expect(s.recordCount == 1)
    }

    @Test("[RF-SAU-EXERCICIO-006] C02 Lista de recordes")
    func recordsList() async throws {
        let w = await World()
        let history = try await w.gateway.history(memberId: World.g, exerciseId: "dumbbell-pullover")
        let records = Records.personalRecords(history, equipment: .dumbbellPair)
        #expect(records.map(\.kind) == RecordKind.allCases)
        #expect(records.first { $0.kind == .oneRepMax }?.value == 19.5)
        #expect(records.first { $0.kind == .heaviest }?.value == 14)
        #expect(records.first { $0.kind == .mostReps }?.value == 12)
        #expect(records.first { $0.kind == .bestVolume }?.value == 1_288) // 14 × 12 × 2 × 3 + 14 × 10 × 2
    }

    @Test("[RF-SAU-EXERCICIO-006] C03 Primeira vez não é recorde")
    func firstTimeNoRecord() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 100, reps: 10), at: w.clock.now)
        #expect(s.exercises[0].sets[0].record == false)
        #expect(Records.personalRecords([ExerciseHistoryEntry(sessionId: "a", date: at(12, 1), workoutName: "", sets: [LoggedSet(loadKg: 50, reps: 5)])],
                                        equipment: .barbell).isEmpty)
    }
}
