import Testing
@testable import MFPFeatureAssistant
import MFPFeatureAssistantFakes

@Suite struct LoadAssistantOverviewTests {
    // The title comes from the texts of the app, which follow the language of the Mac.
    init() { T.portuguese = true }

    @Test func returnsOverviewFromRepository() async throws {
        let useCase = LoadAssistantOverview(repository: FakeAssistantRepository())
        #expect(try await useCase() == AssistantOverview(title: "Assistente"))
    }
}
