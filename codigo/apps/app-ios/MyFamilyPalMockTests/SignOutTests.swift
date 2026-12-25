import MFPContracts
import Testing
@testable import My_Family_Pal_Mock

/// What the app keeps in memory for the account goes when it signs out (RN-APP-DADOS-001).
@MainActor @Suite(.serialized) struct SignOutTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: sair da conta apaga as versões gravadas por ela")
    func forgetsTheWrittenVersions() async {
        let app = AppDependencies.variant()
        await app.apiClient.written.record([AggregateVersion(aggregateId: "f-1", version: 2)])
        await app.session.signOut()
        #expect(await app.apiClient.written.minVersion("f-1") == nil)
    }
}
