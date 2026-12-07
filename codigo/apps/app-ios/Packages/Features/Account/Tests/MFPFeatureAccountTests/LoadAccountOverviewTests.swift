import Testing
@testable import MFPFeatureAccount

@Suite struct LoadAccountOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadAccountOverview(repository: FakeAccountRepository())
        #expect(try await useCase() == AccountOverview(title: "Conta e perfil"))
    }
}
