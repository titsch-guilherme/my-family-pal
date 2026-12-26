import Foundation
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

/// Família dos protótipos de Saúde no serviço em memória: Guilherme (quem olha, responsável pelo Theo), Marina e Theo.
struct World {
    let gateway: FakeGoalsGateway
    let useCases: GoalsUseCases
    static let today = FakeGoalsGateway.prototypeToday

    init(viewer: String = FakeGoalsGateway.guilherme, seed: FakeGoalsGateway.Seed = .standard) {
        gateway = FakeGoalsGateway(viewer: viewer, seed: seed)
        useCases = GoalsUseCases(gateway: gateway)
    }

    func load(_ member: String? = nil) async throws -> MemberHealth { try await useCases.load(memberId: member) }

    func goal(_ id: String, of member: String? = nil) async throws -> Goal {
        guard let g = try await load(member).goal(id) else { throw GoalsError.notFound }
        return g
    }
}

/// Erro do domínio lançado pelo bloco (ou `nil`).
func thrown(isolation: isolated (any Actor)? = #isolation, _ block: () async throws -> Void) async -> GoalsError? {
    do { try await block(); return nil } catch let e as GoalsError { return e } catch { return GoalsError(.network) }
}
