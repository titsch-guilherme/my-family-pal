import MFPNavigation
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

    private func newGoal(_ w: World) async -> (GoalFormModel, GoalFormView) {
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession())
        await m.refresh()
        return (m, GoalFormView(model: m, sectionNav: AnyView(EmptyView())))
    }

    private func created(_ w: World, _ m: GoalFormModel, _ view: GoalFormView) async throws -> Goal {
        try screenButton(view, T.goalsCreate).tap()
        await until { m.createdGoalId != nil }
        return try await w.goal(try #require(m.createdGoalId))
    }

    @Test("[RF-SAU-OBJETIVO-002] C01 Objetivo de peso: pelos passos da tela, o valor atual vira o primeiro registro de hoje")
    func weightGoal() async throws {
        let w = World()
        let (m, view) = await newGoal(w)
        try screenChoose(view, T.goalsTypeBodyWeight)
        // The weight is its own measure: from the type straight to the values, and back.
        try screenButton(view, T.commonContinue).tap()
        #expect(m.step == .values)
        #expect(m.back() && m.step == .type)
        m.next()
        try screenType(view, T.goalsStartValue, "86")
        try screenType(view, T.goalsTarget, "78")
        m.deadline = Day(2027, 6, 30)
        m.title = "Chegar a 78 kg"
        let goal = try await created(w, m, view)
        #expect(goal.title == "Chegar a 78 kg" && goal.status == .active && goal.targetValue == 78 && goal.deadline == Day(2027, 6, 30))
        let start = try #require(try await w.load().history(of: goal).first { $0.isGoalInitial && $0.value == 86 })
        #expect(start.date == World.today)
    }

    @Test("[RF-SAU-OBJETIVO-002] C02 Medida corporal: Cintura escolhida na lista da tela")
    func waistGoal() async throws {
        let w = World(seed: .waistWithoutGoal)
        let (m, view) = await newGoal(w)
        try screenChoose(view, T.goalsTypeMeasurement)
        try screenButton(view, T.commonContinue).tap()
        #expect(m.step == .measure)
        try screenChoose(view, GFmt.longName(.catalog("circumference-waist")))
        try screenButton(view, T.commonContinue).tap()
        try screenType(view, T.goalsStartValue, "96")
        try screenType(view, T.goalsTarget, "86")
        m.title = "Reduzir a cintura para 86 cm"
        let goal = try await created(w, m, view)
        #expect(goal.measure == .catalog("circumference-waist") && goal.unit == "cm" && goal.initialValue == 96 && goal.targetValue == 86)
        #expect(goal.title == "Reduzir a cintura para 86 cm")
    }

    @Test("[RF-SAU-OBJETIVO-002] C03 Desempenho: o nome sugerido é \"Chegar a\" o alvo, aumentando ou reduzindo (DIV-2333)", arguments: ["35", "20"])
    func performanceTitle(start: String) async {
        let m = GoalFormModel(useCases: World().useCases, session: GoalsSession())
        await m.refresh()
        m.type = .performance
        m.performanceName = "Corrida 5 km"
        m.performanceUnit = "min"
        m.step = .values
        m.initialText = start
        m.targetText = "28"
        #expect(GoalFormView(model: m, sectionNav: AnyView(EmptyView())).suggestedTitle == "Chegar a 28 min")
    }

    @Test("[RF-SAU-OBJETIVO-002] C03 Desempenho depois de ver o peso não leva os valores do peso (DIV-2415)")
    func valuesOfAnotherMeasure() async {
        let m = GoalFormModel(useCases: World().useCases, session: GoalsSession())
        await m.refresh()
        m.type = .bodyWeight
        m.next()
        let weight = m.initialText
        #expect(!weight.isEmpty, "o peso sugere o último registro")
        m.targetText = "78"
        m.title = "Chegar a 78 kg"
        _ = m.back()
        m.next()
        #expect(m.initialText == weight && m.targetText == "78", "a mesma medida guarda o que foi digitado")
        _ = m.back()
        m.type = .performance
        m.next()
        m.performanceName = "Correr"
        m.performanceUnit = "km"
        m.next()
        #expect(m.initialText.isEmpty && m.targetText.isEmpty && m.title.isEmpty)

        m.initialText = "3"; m.targetText = "5"
        _ = m.back()
        m.performanceName = " correr "
        m.next()
        #expect(m.initialText == "3" && m.targetText == "5", "o mesmo exercício, escrito de outro jeito")
        _ = m.back()
        m.performanceUnit = "min"
        m.next()
        #expect(m.initialText.isEmpty && m.targetText.isEmpty, "a unidade nova pede valores novos")
    }

    @Test("[RF-SAU-OBJETIVO-002] C07 Voltar um passo guarda a medida, a partida e o alvo; só o primeiro passo sai (SAU-P-45)")
    func backOneStep() async {
        let m = GoalFormModel(useCases: World().useCases, session: GoalsSession())
        await m.refresh()
        m.type = .bodyMeasure
        m.next()
        m.measureId = "circumference-waist"
        m.next()
        m.initialText = "91"; m.targetText = "86"
        #expect(m.back() && m.step == .measure && m.measureId == "circumference-waist")
        m.next()
        #expect(m.initialText == "91" && m.targetText == "86")
        #expect(m.back() && m.back() && m.step == .type)
        #expect(!m.back(), "só o primeiro passo sai do formulário")
    }

    @Test("[RF-SAU-OBJETIVO-002] C08 Trocar a medida apaga a partida e o alvo; maiúsculas e espaços não contam (SAU-P-46)")
    func anotherMeasure() async {
        let m = GoalFormModel(useCases: World().useCases, session: GoalsSession())
        await m.refresh()
        m.type = .performance
        m.next()
        m.performanceName = "Correr"; m.performanceUnit = "min"
        m.next()
        m.initialText = "40"; m.targetText = "30"
        _ = m.back()
        m.performanceName = " correr "; m.performanceUnit = "Min "
        m.next()
        #expect(m.initialText == "40" && m.targetText == "30")
        _ = m.back()
        m.performanceName = "Correr na rua"
        m.next()
        #expect(m.initialText.isEmpty && m.targetText.isEmpty)
    }

    @Test("[RF-SAU-OBJETIVO-002] C03 Desempenho: a sugestão de um exercício não passa para outro da mesma unidade (DIV-2415)")
    func valuesOfAnotherExercise() async throws {
        let w = World()
        let draft = GoalDraft(memberId: FakeGoalsGateway.guilherme, type: .performance, measure: .performance("Supino"), unit: "kg",
                              initialValue: 60, targetValue: 80, deadline: nil, title: "Supino em 80 kg")
        _ = try await w.useCases.createGoal(try await w.load(), draft)
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession())
        await m.refresh()
        m.type = .performance
        m.next()
        m.performanceName = "Supino"
        m.performanceUnit = "kg"
        m.next()
        #expect(m.initialText == "60")
        m.targetText = "90"
        _ = m.back()
        m.performanceName = "Agachamento"
        m.next()
        #expect(m.initialText.isEmpty && m.targetText.isEmpty)
        _ = m.back()
        m.performanceName = "Supino"
        m.next()
        #expect(m.initialText == "60")
    }

    @Test("[RF-SAU-OBJETIVO-002] C02 Medida corporal: trocar de medida ou de pessoa traz o registro dela (DIV-2415)")
    func valuesOfAnotherBodyMeasure() async throws {
        let m = GoalFormModel(useCases: World(seed: .waistWithoutGoal).useCases, session: GoalsSession())
        await m.refresh()
        m.type = .bodyMeasure
        m.next()
        m.measureId = "circumference-waist"
        m.next()
        #expect(m.initialText == "90,5")
        m.targetText = "88"
        _ = m.back()
        m.measureId = "circumference-abdomen"
        m.next()
        // Both in cm, and still two measures.
        #expect(m.latest(.catalog("circumference-abdomen")) == nil && m.initialText.isEmpty && m.targetText.isEmpty)

        _ = m.back()
        _ = m.back()
        m.type = .bodyWeight
        m.next()
        for member in [FakeGoalsGateway.marina, FakeGoalsGateway.guilherme] {
            await m.select(member: member)
            #expect(m.data?.member.memberId == member)
            let latest = m.latest(.bodyWeight).map { GoalsFormat.number($0.value, minDecimals: 1) } ?? ""
            #expect(m.initialText == latest, "o valor de partida é o de quem está escolhido")
        }
    }

    @Test("[RF-SAU-OBJETIVO-002] C03 Desempenho: nome e unidade digitados na tela")
    func performanceGoal() async throws {
        let w = World()
        let (m, view) = await newGoal(w)
        try screenChoose(view, T.goalsTypePerformance)
        try screenButton(view, T.commonContinue).tap()
        try screenType(view, T.goalsPerformanceName, "Corrida 5 km")
        #expect(try screenButton(view, T.commonContinue).isDisabled())  // the unit is still missing
        try screenType(view, T.goalsPerformanceUnit, "min")
        try screenButton(view, T.commonContinue).tap()
        try screenType(view, T.goalsStartValue, "36")
        try screenType(view, T.goalsTarget, "28")
        m.title = "Corrida 5 km em 28 min"
        let goal = try await created(w, m, view)
        #expect(goal.measure == .performance("Corrida 5 km") && goal.unit == "min" && goal.targetValue == 28)
    }

    @Test("[RF-SAU-OBJETIVO-002] C05 Dependente com conta vinculada: a tela oferece Novo objetivo só para o próprio perfil")
    func ownDependent() async throws {
        let model = GoalsListModel(useCases: World(viewer: FakeGoalsGateway.theo).useCases, session: GoalsSession())
        await model.refresh()
        model.skipReachedPrompt()
        let texts = try screenTexts(GoalsListView(model: model, sectionNav: AnyView(EmptyView())))
        #expect(texts.contains(T.goalsNew))
        // No one else to choose: only Theo's own profile.
        #expect(model.data?.members.map(\.memberId) == [FakeGoalsGateway.theo])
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

    #if canImport(AppKit)
    @Test("[RF-INI-PASSOS-004] C04 Criar objetivo do Início abre a criação do próprio objetivo, mesmo com outro membro escolhido")
    func fromHome() async throws {
        let w = World(), destination = DestinationMember()
        destination.memberId = FakeGoalsGateway.marina
        let session = GoalsSession(destination: destination)
        var opened = 0, deep = false
        let root = GoalsRootView(useCases: w.useCases, section: .goals, session: session, sectionNav: AnyView(EmptyView()),
                                 onDepthChange: { deep = $0 }, creating: true, onCreating: { opened += 1 })
        let window = NSWindow(contentRect: CGRect(x: 0, y: 0, width: 390, height: 844), styleMask: .borderless, backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.contentView = NSHostingView(rootView: root)
        window.orderFrontRegardless()
        defer { window.close() }
        await until { deep }
        #expect(deep && opened == 1)
        #expect(destination.memberId != FakeGoalsGateway.marina)
    }
    #endif
}
