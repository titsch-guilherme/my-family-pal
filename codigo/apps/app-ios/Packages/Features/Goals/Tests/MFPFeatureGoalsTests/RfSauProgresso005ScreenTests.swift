import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// RF-SAU-PROGRESSO-005, mocked layer: a measure without a goal, over the in-memory gateway (DEC-291).
@MainActor @Suite(.serialized) struct RfSauProgresso005ScreenTests {
    init() { T.portuguese = true }

    private let waist = MeasureKey.catalog("circumference-waist")

    private func record(_ m: ProgressModel, _ value: String) async -> Bool {
        m.openNew()
        m.form?.valueText = value
        return await m.saveForm()
    }

    @Test("[RF-SAU-PROGRESSO-005] C01 Registro só no histórico: a tela sugere o objetivo, e Agora não mantém o registro")
    func onlyInTheHistory() async throws {
        let w = World(seed: .waistWithoutGoal)
        let m = ProgressModel(useCases: w.useCases, session: GoalsSession(), subject: .measure(waist))
        await m.refresh()
        #expect(await record(m, "90"))
        var asked: MeasureKey?
        let view = ProgressDetailView(model: m, sectionNav: AnyView(EmptyView()), onCreateGoal: { asked = $0 })
        #expect(try screenTexts(view).contains(T.progressSuggestGoal))
        try screenButton(view, T.progressCreateMeasureGoal(GFmt.measureName(waist).lowercased())).tap()
        #expect(asked == waist)
        try screenButton(view, T.commonNotNow).tap()
        #expect(try !screenTexts(view).contains(T.progressSuggestGoal))
        #expect(try await w.load().history(of: waist).first?.value == 90)
    }

    @Test("[RF-SAU-PROGRESSO-005] C02 Objetivo criado depois: a tela sugere o último registro e avisa dos anteriores")
    func goalLater() async throws {
        let w = World(seed: .waistWithoutGoal)
        // As the app opens it from the measure: straight on the values, before the entries are read.
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession())
        m.type = .bodyMeasure
        m.measureId = "circumference-waist"
        m.step = .values
        await m.refresh()
        let view = GoalFormView(model: m, sectionNav: AnyView(EmptyView()))
        #expect(m.initialText == "90,5")
        #expect(try screenTexts(view).contains(T.goalsPreviousEntries(3, "cintura")))
        try screenType(view, T.goalsTarget, "88")
        m.title = "Cintura em 88 cm"
        try screenButton(view, T.goalsCreate).tap()
        await until { m.createdGoalId != nil }
        let goal = try await w.goal(try #require(m.createdGoalId))
        let entries = try await w.load().history(of: goal)
        #expect(goal.initialValue == 90.5 && entries.count == 4)
    }

    @Test("[RF-SAU-PROGRESSO-005] C03 Com objetivo ativo da mesma medida: o registro vale para os dois, e a tela não pergunta nem sugere")
    func countsForBoth() async throws {
        let w = World()
        let second = try await w.useCases.createGoal(try await w.load(), GoalDraft(memberId: FakeGoalsGateway.guilherme, type: .bodyWeight,
            measure: .bodyWeight, unit: "kg", initialValue: 81.4, targetValue: 76, title: "Chegar a 76 kg"))
        let m = ProgressModel(useCases: w.useCases, session: GoalsSession(), subject: .measure(.bodyWeight))
        await m.refresh()
        #expect(await record(m, "80,9"))
        #expect(try await w.goal(second).currentValue == 80.9)
        #expect(try await w.goal(FakeGoalsGateway.weightGoal).currentValue == 80.9)
        #expect(try !screenTexts(ProgressDetailView(model: m, sectionNav: AnyView(EmptyView()))).contains(T.progressSuggestGoal))
    }
}
