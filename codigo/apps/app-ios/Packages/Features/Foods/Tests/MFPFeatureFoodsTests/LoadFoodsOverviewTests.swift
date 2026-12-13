import Testing
@testable import MFPFeatureFoods
import MFPFeatureFoodsFakes

@Suite struct LoadFoodsOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadFoodsOverview(repository: FakeFoodsRepository())
        #expect(try await useCase() == FoodsOverview(title: "Alimentos"))
    }
}
