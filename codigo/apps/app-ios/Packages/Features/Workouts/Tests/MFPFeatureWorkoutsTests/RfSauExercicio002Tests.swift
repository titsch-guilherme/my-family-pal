import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExercicio002Tests {
    @Test("[RF-SAU-EXERCICIO-002] C01 Detalhe de um exercício base")
    func baseDetail() async throws {
        let w = await World()
        let e = try await w.uc.exercise("one-arm-dumbbell-row")
        #expect(e.origin == .base)
        #expect(e.primary == [.back])
        #expect(!e.secondary.isEmpty)
        #expect(e.logType == .weightReps)
        #expect(!e.steps(.ptBR).isEmpty)
        #expect(!e.steps(.enUS).isEmpty)
    }

    @Test("[RF-SAU-EXERCICIO-002] C02 Atalho para o histórico")
    func historyShortcut() async throws {
        let w = await World()
        let history = try await w.uc.history(of: w.member(World.g), exerciseId: "dumbbell-pullover", viewer: w.viewer())
        #expect(history.count == 6)
        #expect(history.first?.date == at(12, 2, 7, 30))
        #expect(history.first?.bestOneRepMax == 19.5)
    }
}
