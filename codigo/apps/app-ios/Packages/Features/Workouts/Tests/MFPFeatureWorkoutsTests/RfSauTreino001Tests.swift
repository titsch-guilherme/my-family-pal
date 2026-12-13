import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino001Tests {
    @Test("[RF-SAU-TREINO-001] C01 Lista")
    func treino001List() async throws {
        let w = await World()
        let list = try await w.uc.summaries(memberId: World.g)
        #expect(list.map(\.name) == ["Empurrar 1", "Puxar 1", "Pernas 1", "Empurrar 2", "Puxar 2", "Pernas 2"])
        #expect(list.map(\.estimatedMinutes) == [65, 58, 62, 61, 60, 55])
        #expect(list.map(\.exerciseCount) == [8, 7, 7, 7, 7, 6])
        #expect(list.allSatisfy { $0.inActivePlan })
        #expect(list[0].focus == [.chest, .shoulders, .triceps])
        #expect(list[1].focus == [.back, .biceps])
        #expect(list[2].focus == [.legs, .glutes])
        #expect(list[1].lastSessionAt == at(12, 2, 7, 30))
    }

    @Test("[RF-SAU-TREINO-001] C02 Sem treinos")
    func treino001Empty() async throws {
        let w = await World(seed: .empty)
        let overview = try await w.uc.overview(memberId: nil)
        #expect(overview.isEmpty)
        #expect(overview.next == nil)
    }

    @Test("[RF-SAU-TREINO-001] C03 Outro adulto")
    func treino001OtherAdult() async throws {
        let w = await World(viewer: World.m)
        let overview = try await w.uc.overview(memberId: World.g)
        #expect(overview.member.id == World.g)
        #expect(overview.workouts.count == 6)
        // DIV-015: every active adult is a guardian, so Theo is in Marina's selector too.
        #expect(overview.members.map(\.id) == [World.m, World.g, World.t])
    }
}
