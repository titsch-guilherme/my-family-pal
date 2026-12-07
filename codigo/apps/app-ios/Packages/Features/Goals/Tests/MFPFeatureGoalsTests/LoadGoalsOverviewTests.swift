import Testing
@testable import MFPFeatureGoals

@Suite struct LoadGoalsOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadGoalsOverview(repository: FakeGoalsRepository())
        #expect(try await useCase() == GoalsOverview(title: "Objetivos"))
    }
}
