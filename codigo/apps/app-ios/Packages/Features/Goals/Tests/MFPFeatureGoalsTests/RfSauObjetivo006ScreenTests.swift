import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// RF-SAU-OBJETIVO-006, mocked layer: the delete dialog over the in-memory gateway (DEC-291).
@MainActor @Suite(.serialized) struct RfSauObjetivo006ScreenTests {
    init() { T.portuguese = true }

    private func list(_ w: World) async -> GoalsListModel {
        let m = GoalsListModel(useCases: w.useCases, session: GoalsSession())
        await m.refresh()
        m.skipReachedPrompt()
        return m
    }

    @Test("[RF-SAU-OBJETIVO-006] C01 Objetivo sem registros além do inicial: confirmação simples na tela")
    func simple() async throws {
        let w = World()
        let id = try await w.useCases.createGoal(try await w.load(), GoalDraft(memberId: FakeGoalsGateway.guilherme, type: .bodyMeasure,
            measure: .catalog("circumference-hips"), unit: "cm", initialValue: 100, targetValue: 96, title: "Quadril em 96 cm"))
        let m = await list(w)
        let goal = try await w.goal(id)
        m.deleting = goal
        let dialog = goalDeleteDialog(goal, model: m)
        #expect(try screenTexts(dialog).contains(T.goalsDeleteSimpleBody))
        try screenButton(dialog, T.commonDelete).tap()
        await until { m.session.flash != nil }
        let after = try await w.load()
        #expect(m.deleting == nil && after.goal(id) == nil && after.history(of: .catalog("circumference-hips")).isEmpty)
        #expect(!m.goals.contains { $0.goalId == id })
    }

    @Test("[RF-SAU-OBJETIVO-006] C02 Objetivo com histórico: a tela conta os registros, oferece Arquivar e só exclui com o Entendo marcado")
    func reinforced() async throws {
        let w = World()
        let m = await list(w)
        let goal = try await w.goal(FakeGoalsGateway.weightGoal)
        m.deleting = goal
        let dialog = goalDeleteDialog(goal, model: m)
        let texts = try screenTexts(dialog)
        #expect(texts.contains { $0.contains("Os \(goal.entryCount) registros") && $0.contains("não pode ser desfeito") })
        #expect(texts.contains(T.goalsArchive))
        #expect(try screenButton(dialog, T.commonDelete).isDisabled())
        try screenChoose(dialog, T.goalsDeleteConfirm(goal.entryCount))
        #expect(m.deleteAck)
        try screenButton(goalDeleteDialog(goal, model: m), T.commonDelete).tap()
        await until { m.session.flash != nil }
        #expect(try await w.load().goal(goal.goalId) == nil)
    }

    @Test("[RF-SAU-OBJETIVO-006] C02 Objetivo com histórico: Cancelar vem antes de Arquivar e de Excluir e não muda nada (SAU-P-52)")
    func cancels() async throws {
        let w = World()
        let m = await list(w)
        let goal = try await w.goal(FakeGoalsGateway.weightGoal)
        m.deleting = goal
        let dialog = goalDeleteDialog(goal, model: m)
        let actions = [T.commonCancel, T.goalsArchive, T.commonDelete]
        #expect(try screenTexts(dialog).filter(actions.contains) == actions)
        try screenButton(dialog, T.commonCancel).tap()
        #expect(m.deleting == nil)
        let after = try await w.goal(goal.goalId)
        #expect(after.status == goal.status && after.entryCount == goal.entryCount)
    }

    @Test("[RF-SAU-OBJETIVO-006] C02 Objetivo com histórico: Arquivar no lugar de excluir guarda os registros")
    func archiveInstead() async throws {
        let w = World()
        let m = await list(w)
        let goal = try await w.goal(FakeGoalsGateway.weightGoal)
        var done = false
        try screenButton(goalDeleteDialog(goal, model: m) { done = true }, T.goalsArchive).tap()
        await until { done }
        #expect(done)
        let after = try await w.goal(goal.goalId)
        #expect(after.status == .archived && after.entryCount == goal.entryCount)
    }

    @Test("[RF-SAU-OBJETIVO-006] C02 Objetivo com histórico: só arrastar para baixo fecha o aviso (DIV-2615)")
    func dragDown() {
        #expect(givesUp(CGSize(width: 10, height: 120)))
        #expect(!givesUp(CGSize(width: 0, height: 40)))
        #expect(!givesUp(CGSize(width: 0, height: -120)))
        #expect(!givesUp(CGSize(width: 90, height: 120)))
    }
}
