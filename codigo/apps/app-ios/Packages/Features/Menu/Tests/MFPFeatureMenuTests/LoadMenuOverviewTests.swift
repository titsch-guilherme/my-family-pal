import Testing
@testable import MFPFeatureMenu
import MFPFeatureMenuFakes

@Suite struct LoadMenuOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadMenuOverview(repository: FakeMenuRepository())
        #expect(try await useCase() == MenuOverview(title: "Alimentação"))
    }
}
