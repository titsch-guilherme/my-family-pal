import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao006Tests {
    @Test("[RF-SAU-EXECUCAO-006] C01 Nota do exercício")
    func exerciseNote() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        #expect(s.exercises[i].lastNote == "banco no furo 3; segurar 1 s embaixo.")
        SessionRules.setNote(&s, exercise: i, "banco no furo 4")
        SessionRules.go(&s, to: i)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        _ = try await w.uc.save(s)
        // Na próxima vez, aparece como "Nota da última vez".
        let next = try await w.start("w-pull1")
        #expect(next.exercises[i].lastNote == "banco no furo 4")
        #expect(SessionRules.noteMax == 500)
    }

    @Test("[RF-SAU-EXECUCAO-006] C02 Nota geral")
    func sessionNote() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.setSessionNote(&s, String(repeating: "a", count: 600))
        #expect(s.note.count == 500)
        SessionRules.setSessionNote(&s, "Dormi mal")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        _ = try await w.uc.save(s)
        #expect(await w.gateway.finished.first?.note == "Dormi mal")
    }
}
