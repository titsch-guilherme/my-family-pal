import MFPTesting
import Testing
@testable import MFPFeatureAccount

/// ADR-0078 (DIV-2346): the opening after a sign-in and the profile read the account that a command of Família just wrote on
/// the client the modules share. An old answer would send who has a family to "Criar sua família".
@Suite struct Adr0078FamilyTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: a conta espera a família criada ou aceita há pouco (DIV-2346)", arguments: [false, true])
    func waitsForTheAccount(overtaken: Bool) async throws {
        let (client, service) = await AccountBehindTransport.client(overtaken: overtaken)
        #expect(try await HTTPAccountGateway(client: client).getMyContext()?.memberId == "m-1")
        #expect(await service.asked == [nil, overtaken ? nil : "5"])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: sem mudança na conta, ela é lida uma vez só")
    func readsTheAccountOnce() async throws {
        let (client, service) = await AccountBehindTransport.client(accepted: nil)
        _ = try await HTTPAccountGateway(client: client).getMyContext()
        #expect(await service.asked == [nil])
    }
}
