import MFPTesting
import Testing
@testable import MFPFeatureRecipes

/// ADR-0078, RN-APP-DADOS-008 (DIV-373): this module reads the members of the family, and waits for the version that a
/// command of Família wrote on the client the modules share.
@Suite struct Adr0078FamilyTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: Receitas também espera a família")
    func waitsForTheFamily() async throws {
        let (client, service) = await FamilyBehindTransport.client()
        #expect(try await HTTPRecipesGateway(client: client).context()?.displayName == "Guilherme")
        #expect(await service.asked == ["2", "2"])
    }
}
