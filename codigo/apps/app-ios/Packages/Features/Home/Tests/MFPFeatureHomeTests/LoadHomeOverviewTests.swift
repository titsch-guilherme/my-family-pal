import Testing
@testable import MFPFeatureHome
import MFPFeatureHomeFakes

@Suite struct LoadHomeOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadHomeOverview(repository: FakeHomeRepository())
        #expect(try await useCase() == HomeOverview(title: "Início"))
    }
}
