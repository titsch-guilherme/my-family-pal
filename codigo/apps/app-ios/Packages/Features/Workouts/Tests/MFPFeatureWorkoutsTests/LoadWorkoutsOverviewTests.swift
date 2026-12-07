import Testing
@testable import MFPFeatureWorkouts

@Suite struct LoadWorkoutsOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadWorkoutsOverview(repository: FakeWorkoutsRepository())
        #expect(try await useCase() == WorkoutsOverview(title: "Treinos"))
    }
}
