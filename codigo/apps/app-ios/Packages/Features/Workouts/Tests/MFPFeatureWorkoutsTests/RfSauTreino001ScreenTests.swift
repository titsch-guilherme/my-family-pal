import Foundation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-001, mocked layer (DEC-261): the Treinos screen over the in-memory gateway, read and tapped with
// ViewInspector on the Mac. Same cases as the Android's.
@MainActor @Suite(.serialized) struct RfSauTreino001ScreenTests {
    init() { T.portuguese = true }

    private func plan(_ w: World, member: String = World.g) async -> (TrainingView, TrainingModel) {
        let model = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await model.refresh()
        return (TrainingView(model: model, sectionNav: AnyView(EmptyView())), model)
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    @Test("[RF-SAU-TREINO-001] C01 Lista na tela")
    func list() async throws {
        let shown = try texts(await plan(await World()).0)
        for name in ["Empurrar 1", "Puxar 1", "Pernas 1", "Empurrar 2", "Puxar 2", "Pernas 2"] { #expect(shown.contains(name), "\(name)") }
        #expect(shown.contains("Pernas e glúteos · cerca de 1 h 02 · 7 exercícios"))
        #expect(shown.contains("há 5 dias") && shown.contains("ontem"))
    }

    @Test("[RF-SAU-TREINO-001] C02 Sem treinos na tela")
    func empty() async throws {
        let (_, model) = await plan(await World(seed: .empty))
        var opened: [LibraryPurpose] = []
        let view = TrainingView(model: model, sectionNav: AnyView(EmptyView()), onOpenLibrary: { opened.append($0) })
        let shown = try texts(view)
        #expect(shown.contains("Nenhum treino ainda") && shown.contains("Novo treino") && shown.contains("Criar plano"))
        try view.inspect().find(button: "Novo treino").tap()
        #expect(opened == [.newWorkout])
    }

    @Test("[RF-SAU-TREINO-001] C03 Outro adulto na tela")
    func otherAdult() async throws {
        let shown = try texts(await plan(await World(), member: World.m).0)
        for text in ["Saúde · Marina", "Semana ABC", "A — Peito e tríceps", "B — Pernas e glúteos", "C — Costas e ombros"] { #expect(shown.contains(text), "\(text)") }
    }
}
