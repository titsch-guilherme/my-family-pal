import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao007Tests {
    @Test("[RF-SAU-EXECUCAO-007] C01 Resumo")
    func summary() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        while SessionRules.logCurrentSet(&s, at: w.clock.now) {}
        w.clock.advance(58 * 60)
        let summary = SessionSummary(s, endedAt: w.clock.now)
        #expect(summary.durationMinutes == 58)
        #expect(summary.sets == 21)
        #expect(SessionRules.needsCompletionConfirmation(s) == nil)
        #expect(summary.primary.isSuperset(of: [.back, .biceps, .triceps]))
        #expect(summary.secondary.isDisjoint(with: summary.primary))
        #expect(summary.exercises.count == 7)
        let pullover = try #require(summary.exercises.first { $0.exercise.exercise.id == "dumbbell-pullover" })
        #expect(pullover.rows.map(\.oneRepMax) == [19.5, 19.5, 19.5])
        let pullUp = try #require(summary.exercises.first { $0.exercise.exercise.id == "pull-up" })
        #expect(pullUp.rows.allSatisfy { $0.oneRepMax == nil })
    }

    @Test("[RF-SAU-EXECUCAO-007] C02 Recordes em destaque")
    func records() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 15, reps: 12), at: w.clock.now)
        SessionRules.go(&s, to: s.index(of: "barbell-curl"))
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 27.5, reps: 10), at: w.clock.now)
        let summary = SessionSummary(s, endedAt: w.clock.now)
        #expect(summary.records == 2)
        #expect(summary.exercises.flatMap(\.rows).filter(\.set.record).count == 2)
    }

    @Test("[RF-SAU-EXECUCAO-007] C03 Séries não feitas")
    func missingSets() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        for _ in 0..<18 { SessionRules.logCurrentSet(&s, at: w.clock.now) }
        let pending = try #require(SessionRules.needsCompletionConfirmation(s))
        #expect(pending.done == 18 && pending.total == 21)
    }

    @Test("[RF-SAU-EXECUCAO-007] C04 Volume com halteres")
    func dumbbellVolume() {
        let sets = Array(repeating: LoggedSet(loadKg: 14, reps: 12), count: 3)
        #expect(Records.volume(sets, equipment: .dumbbellPair) == 1_008)
        #expect(Records.volume(sets, equipment: .dumbbellSingle) == 504)
    }
}
