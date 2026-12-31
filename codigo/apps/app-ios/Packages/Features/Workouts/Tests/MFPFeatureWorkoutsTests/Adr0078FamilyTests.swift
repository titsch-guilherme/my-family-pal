import MFPTesting
import Testing
@testable import MFPFeatureWorkouts

/// ADR-0078, RN-APP-DADOS-008 (DIV-373): this module reads the members of the family, and waits for the version that a
/// command of Família wrote on the client the modules share.
@Suite struct Adr0078FamilyTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: Treinos mostra quem acabou de entrar na família")
    func waitsForTheFamily() async throws {
        let (client, service) = await FamilyBehindTransport.client()
        #expect(try await HTTPWorkoutsGateway(client: client).members().map(\.name) == ["Guilherme", "Leo"])
        #expect(await service.asked == ["2", "2"])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: Treinos abre na família nova logo depois de aceitar o convite (DIV-2108)")
    func waitsForTheAccount() async throws {
        let (client, service) = await AccountBehindTransport.client()
        #expect(try await HTTPWorkoutsGateway(client: client).viewer().familyId == "f-1")
        #expect(await service.asked == [nil, "5"])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: Treinos abre na família nova mesmo quando outra tela leu a conta no meio (DIV-2346)")
    func anotherReadForgetsTheVersion() async throws {
        let (client, service) = await AccountBehindTransport.client(overtaken: true)
        #expect(try await HTTPWorkoutsGateway(client: client).viewer().familyId == "f-1")
        #expect(await service.asked == [nil, nil])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: sem mudança na conta, Treinos lê a pessoa uma vez só")
    func readsTheAccountOnce() async throws {
        let (client, service) = await AccountBehindTransport.client(accepted: nil)
        _ = try await HTTPWorkoutsGateway(client: client).viewer()
        #expect(await service.asked == [nil])
    }
}
