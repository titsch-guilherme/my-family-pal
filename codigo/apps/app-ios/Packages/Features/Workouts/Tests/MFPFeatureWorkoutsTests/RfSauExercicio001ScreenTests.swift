import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-001, mocked layer (DEC-261, DEC-291): the exercise library over the in-memory gateway, with the search
// typed in its field and the list read with ViewInspector on the Mac. The rule alone is in RfSauExercicio001Tests.
@MainActor @Suite(.serialized) struct RfSauExercicio001ScreenTests {
    init() { T.portuguese = true }

    /// Opens the library, types `text` in the search field and returns the exercise names on the screen, in order.
    private func search(_ text: String) async throws -> [String] {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let before = model.results.map(\.id)
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        let field = try view.inspect().find(MfpSearchField.self)
        try field.find(ViewType.TextField.self).setInput(text)
        #expect(model.query == text)
        // ViewInspector does not observe the change: runs the closure that the screen gives to `onChange`.
        try field.callOnChange(oldValue: "", newValue: text)
        for _ in 0..<400 where model.results.map(\.id) == before { try? await Task.sleep(for: .milliseconds(5)) }
        let names = Set(model.results.map { $0.name(.ptBR) })
        return try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }.filter(names.contains)
    }

    @Test("[RF-SAU-EXERCICIO-001] C01 Buscar por nome na tela")
    func searchByName() async throws {
        let shown = try await search("remada")
        // By relevance: the names that start with the word come first.
        #expect(shown.count >= 5)
        #expect(shown.prefix(5).allSatisfy { $0.hasPrefix("Remada") }, "\(shown.prefix(5))")
        #expect(shown.contains("Remada curvada com barra"))
        #expect(!shown.contains("Agachamento livre"))
    }

    @Test("[RF-SAU-EXERCICIO-001] C06 Buscar com erro de digitação na tela")
    func searchWithTypo() async throws {
        let shown = try await search("agachameto")
        #expect(shown.prefix(3).contains("Agachamento livre"), "\(shown.prefix(3))")
        #expect(!shown.contains("Remada curvada com barra"))
    }
}
