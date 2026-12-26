import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// RF-SAU-OBJETIVO-002, mocked layer: the Novo objetivo screen over the in-memory gateway (DEC-291).
@MainActor @Suite(.serialized) struct RfSauObjetivo002ScreenTests {
    init() { T.portuguese = true }

    private func weightForm(_ w: World, start: String, target: String) async -> GoalFormModel {
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession())
        m.type = .bodyWeight
        m.step = .values
        await m.refresh()
        m.initialText = start
        m.targetText = target
        m.title = "Chegar ao alvo"
        return m
    }

    @Test("[RF-SAU-OBJETIVO-002] C04 Alvo igual ao valor atual: o app recusa e explica na tela")
    func targetEqualsStart() async throws {
        let w = World()
        let before = try await w.load().goals.count
        let m = await weightForm(w, start: "80", target: "80")
        let view = GoalFormView(model: m, sectionNav: AnyView(EmptyView()))
        #expect(try !screenTexts(view).contains(T.goalsErrorTargetEqualsStart))
        let create = try screenButton(view, T.goalsCreate)
        #expect(try !create.isDisabled())
        try create.tap()
        await until { m.targetRefused }
        #expect(try screenTexts(view).contains(T.goalsErrorTargetEqualsStart))
        #expect(try await w.load().goals.count == before && m.createdGoalId == nil)
        // The message leaves when the target changes, and the goal is created.
        m.targetText = "78"
        #expect(try !screenTexts(view).contains(T.goalsErrorTargetEqualsStart))
        #expect(await m.save())
        #expect(try await w.load().goals.count == before + 1)
    }

    @Test("[RF-SAU-OBJETIVO-002] Prazo que não é depois de hoje: o campo diz por que não dá para criar")
    func deadlinePast() async throws {
        let m = await weightForm(World(), start: "80", target: "78")
        m.deadline = World.today
        let view = GoalFormView(model: m, sectionNav: AnyView(EmptyView()))
        #expect(try screenTexts(view).contains(T.goalsErrorDeadlinePast) && !m.canContinue)
    }
}
