import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo001Tests {
    @Test("[RF-SAU-OBJETIVO-001] C01 Lista") func objetivo001List() async throws {
        let data = try await World().load()
        let active = data.goals(.active)
        #expect(active.map(\.title) == ["Chegar a 78 kg", "Nadar 1.500 m em 30 min", "Reduzir a cintura para 86 cm", "Nadar 2 km contínuos"])
        let weight = try #require(data.goal(g.weightGoal))
        #expect(weight.currentValue == 81.4)
        #expect(weight.percentComplete == 58)
        #expect(weight.remaining == 3.4)
        #expect(weight.deadline == Day(2027, 3, 31))
        #expect(data.goals(.completed).map(\.title) == ["Chegar a 82 kg"])
        #expect(data.goals(.archived).map(\.title) == ["Supino com 80 kg"])
    }

    @Test("[RF-SAU-OBJETIVO-001] C02 Sem objetivos") func objetivo001Empty() async throws {
        let data = try await World().load(g.marina)
        #expect(data.goals.isEmpty)
        #expect(data.canManage)
    }

    @Test("[RF-SAU-OBJETIVO-001] C03 Outro adulto") func objetivo001OtherAdult() async throws {
        let w = World(viewer: g.marina)
        let data = try await w.load(g.guilherme)
        #expect(data.goals(.active).count == 4)
        #expect(data.canManage)
        // DIV-015: every active adult is a guardian, so Marina also sees Theo's.
        #expect(data.members.map(\.memberId) == [g.marina, g.guilherme, g.theo])
        let theo = try await w.load(g.theo)
        #expect(theo.isGuardian && theo.canManage)
    }
}
