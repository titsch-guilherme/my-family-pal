import SwiftUI

/// Module composition: the app calls `makeRootView()` and injects the ports.
public struct AssistantModule: Sendable {
    private let repository: any AssistantRepository
    public init(repository: any AssistantRepository) { self.repository = repository }

    @MainActor public func makeRootView() -> some View {
        AssistantPlaceholderView(title: T.assistantTitle)
    }

    public func makeLoadOverview() -> LoadAssistantOverview { LoadAssistantOverview(repository: repository) }
}

/// Resumo de exemplo do módulo, para o adaptador simulado (produto MFPFeatureAssistantFakes, ADR-0051).
extension AssistantOverview {
    package static var sample: AssistantOverview { AssistantOverview(title: T.assistantTitle) }
}
