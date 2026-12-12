import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExercicio005Tests {
    @Test("[RF-SAU-EXERCICIO-005] C01 Histórico")
    func history() async throws {
        let w = await World()
        let history = try await w.uc.history(of: w.member(World.g), exerciseId: "dumbbell-pullover", viewer: w.viewer())
        #expect(history.map(\.date) == history.map(\.date).sorted(by: >))
        #expect(history.map(\.bestOneRepMax) == [19.5, 19, 18.5, 17.5, 17, 16])
        #expect(history.first?.sets.count == 4)
        #expect(history.first?.heaviest == 14)
    }

    @Test("[RF-SAU-EXERCICIO-005] C02 Durante a execução")
    func duringSession() async throws {
        let w = await World()
        let s = try await w.start("w-pull1")
        let pullover = s.exercises[s.index(of: "dumbbell-pullover")]
        #expect(pullover.history.count == 6)
        #expect(pullover.lastNote == "banco no furo 3; segurar 1 s embaixo.")
    }

    @Test("[RF-SAU-EXERCICIO-005] C03 Histórico de outro membro")
    func otherMember() async throws {
        let w = await World(viewer: World.m, withLia: true)
        let marina = try await w.viewer()
        #expect(try await w.uc.history(of: w.member(World.g), exerciseId: "dumbbell-pullover", viewer: marina).count == 6)
        let lia = Viewer(familyId: "f-1", memberId: World.lia, kind: .dependent, isAdmin: false)
        await #expect(throws: WorkoutsError(.forbidden)) {
            _ = try await w.uc.history(of: w.member(World.g), exerciseId: "dumbbell-pullover", viewer: lia)
        }
        #expect(try await w.uc.history(of: w.member(World.lia), exerciseId: "dumbbell-pullover", viewer: lia).isEmpty)
    }
}
