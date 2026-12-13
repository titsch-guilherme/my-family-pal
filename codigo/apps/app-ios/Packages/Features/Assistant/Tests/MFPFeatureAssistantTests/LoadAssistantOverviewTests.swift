import Testing
@testable import MFPFeatureAssistant
import MFPFeatureAssistantFakes

@Suite struct LoadAssistantOverviewTests {
    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadAssistantOverview(repository: FakeAssistantRepository())
        #expect(try await useCase() == AssistantOverview(title: "Assistente"))
    }
}
