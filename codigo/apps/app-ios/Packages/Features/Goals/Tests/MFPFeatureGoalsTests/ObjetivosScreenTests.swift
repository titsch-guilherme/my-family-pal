import SwiftUI
import Testing
import ViewInspector
@testable import MFPDesignSystem
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

private let g = FakeGoalsGateway.self
@MainActor private let nav = AnyView(EmptyView())

// Capacidade `objetivos`, mocked layer: the list, the detail and the edit form over the in-memory gateway (DEC-291).
// RF-SAU-OBJETIVO-002 and -006 have their own files.
@MainActor @Suite(.serialized) struct ObjetivosScreenTests {
    init() { T.portuguese = true }

    private func list(_ w: World, member: String? = nil) async -> GoalsListModel {
        let m = GoalsListModel(useCases: w.useCases, session: GoalsSession(memberId: member))
        await m.refresh()
        m.skipReachedPrompt()
        return m
    }

    private func detail(_ w: World, _ goal: String, member: String? = nil) async -> ProgressModel {
        let m = ProgressModel(useCases: w.useCases, session: GoalsSession(memberId: member), subject: .goal(goal))
        await m.refresh()
        return m
    }

    private func screen(_ m: GoalsListModel) -> GoalsListView { GoalsListView(model: m, sectionNav: nav) }
    private func screen(_ m: ProgressModel) -> ProgressDetailView { ProgressDetailView(model: m, sectionNav: nav) }

    private func stats(_ view: some View) throws -> [MfpStatGroup.Stat] { try view.inspect().find(MfpStatGroup.self).actualView().stats }

    @Test("[RF-SAU-OBJETIVO-001] C01 Lista: os objetivos ativos na tela, com atual, o que falta e % concluído")
    func activeList() async throws {
        let m = await list(World())
        let cards = try screen(m).inspect().findAll(GoalCard.self).map { try $0.actualView().goal.title }
        #expect(cards == ["Chegar a 78 kg", "Nadar 1.500 m em 30 min", "Reduzir a cintura para 86 cm", "Nadar 2 km contínuos"])
        let weight = try screen(m).inspect().find(GoalCard.self)
        let texts = weight.findAll(ViewType.Text.self).compactMap { try? $0.string() }.joined(separator: "|")
        #expect(texts.contains("81,4") && texts.contains("58%") && texts.contains(T.goalsRemaining("3,4 kg")), "\(texts)")
    }

    @Test("[RF-SAU-OBJETIVO-001] C02 Sem objetivos: Nenhum objetivo ainda e a ação de criar")
    func empty() async throws {
        let m = await list(World(), member: g.marina)
        var asked = false
        let view = GoalsListView(model: m, sectionNav: nav, onCreate: { asked = true })
        #expect(try screenTexts(view).contains("Nenhum objetivo ainda"))
        try screenButton(view, T.goalsCreateFirst).tap()
        #expect(asked)
    }

    @Test("[RF-SAU-OBJETIVO-001] C03 Outro adulto: Marina escolhe Guilherme na tela e vê os objetivos dele")
    func otherAdult() async throws {
        let m = await list(World(viewer: g.marina))
        #expect(m.data?.member.memberId == g.marina)
        let chip = try #require(m.data?.members.first { $0.memberId == g.guilherme })
        try screenButton(screen(m), chip.displayName).tap()
        await until { m.data?.member.memberId == g.guilherme }
        m.skipReachedPrompt()
        #expect(try screen(m).inspect().findAll(GoalCard.self).count == 4)
    }

    @Test("[RF-SAU-OBJETIVO-003] C01 Andamento: atual, alvo, o que falta, % concluído e o gráfico na tela")
    func progress() async throws {
        let view = screen(await detail(World(), g.weightGoal))
        let values = try stats(view).map(\.value)
        #expect(Array(values.prefix(3)) == ["81,4 kg", "78 kg", "3,4 kg"])
        #expect(try screenTexts(view).contains("58% concluído"))
        #expect(throws: Never.self) { try view.inspect().find(MfpProgressChart.self) }
    }

    @Test("[RF-SAU-OBJETIVO-003] C02 Alvo ultrapassado: 100% na tela, e o app oferece concluir")
    func pastTheTarget() async throws {
        let w = World()
        let m = await detail(w, g.weightGoal)
        m.openNew()
        m.form?.valueText = "77,5"
        #expect(await m.saveForm())
        #expect(m.reachedPrompt?.goalId == g.weightGoal)
        #expect(try screenTexts(screen(m)).contains("100% concluído"))
    }

    @Test("[RF-SAU-OBJETIVO-003] C03 Prazo: a data e quantos dias faltam; um dia no singular, e nada depois do prazo")
    func deadline() async throws {
        let item = try #require(try stats(screen(await detail(World(), g.weightGoal))).last)
        #expect(item.value == GFmt.day(Day(2027, 3, 31)) && item.meta == "faltam 113 dias")
        #expect(ProgressDetailView.daysLeft(1) == "falta 1 dia")
        #expect(ProgressDetailView.daysLeft(0) == nil && ProgressDetailView.daysLeft(-3) == nil)
    }

    @Test("[RF-SAU-OBJETIVO-005] C02 Concluir, arquivar, reativar e excluir: o aviso diz o que aconteceu, sem o nome (SAU-P-51)")
    func noticeOfEachAction() async throws {
        let session = GoalsSession()
        let model = GoalsListModel(useCases: World().useCases, session: session)
        await model.refresh()
        func goal() throws -> Goal { try #require(model.data?.goal(FakeGoalsGateway.weightGoal)) }
        #expect(await model.complete(try goal()))
        #expect(session.flash.map(flashText) == "Objetivo concluído.")
        #expect(await model.reactivate(try goal()))
        #expect(session.flash.map(flashText) == "Objetivo reativado.")
        #expect(await model.archive(try goal()))
        #expect(session.flash.map(flashText) == "Objetivo arquivado.")
        #expect(await model.delete(try goal()))
        #expect(session.flash.map(flashText) == "Objetivo excluído.")
    }

    @Test("[RF-SAU-OBJETIVO-004] C01 Alterar alvo: na tela de editar, o % é recalculado e os registros ficam")
    func changeTarget() async throws {
        let w = World()
        let goal = try await w.goal(g.weightGoal)
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession(), editing: goal)
        await m.refresh()
        let view = GoalFormView(model: m, sectionNav: nav)
        try screenType(view, T.goalsTarget, "80")
        try screenButton(view, T.commonSave).tap()
        await until { m.session.flash == .goalUpdated }
        #expect(flashText(.goalUpdated) == "Objetivo atualizado.")
        let after = try await w.goal(g.weightGoal)
        #expect(after.targetValue == 80 && after.percentComplete == 77 && after.entryCount == goal.entryCount)
    }

    @Test("[RF-SAU-OBJETIVO-004] C01 Alterar alvo: editar de novo pelo detalhe parte do alvo que ele mostra e volta ao de antes")
    func changeTargetTwice() async throws {
        let w = World()
        let session = GoalsSession()
        let list = GoalsListModel(useCases: w.useCases, session: session)
        await list.refresh()
        let progress = ProgressModel(useCases: w.useCases, session: session, subject: .goal(g.weightGoal))
        // The list was read before the first change and is not read again while the progress is open.
        for (shown, typed) in [("78", "80"), ("80", "78")] {
            await progress.refresh()
            let goal = try #require(GoalsRootView.goalToEdit(g.weightGoal, open: progress, list: list))
            let m = GoalFormModel(useCases: w.useCases, session: session, editing: goal)
            await m.refresh()
            #expect(m.targetText == shown)
            m.targetText = typed
            #expect(await m.save())
            #expect(try await w.goal(g.weightGoal).targetValue == Double(typed))
        }
        // From the list, with no progress open, the goal is the one of the list.
        #expect(GoalsRootView.goalToEdit(g.weightGoal, open: nil, list: list)?.goalId == g.weightGoal)
    }

    @Test("[RF-SAU-OBJETIVO-004] C02 Tipo e unidade: a tela de editar não os oferece, e a partida só se lê")
    func typeIsFixed() async throws {
        let w = World()
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession(), editing: try await w.goal(g.swimGoal))
        await m.refresh()
        let view = GoalFormView(model: m, sectionNav: nav)
        let texts = try screenTexts(view)
        for t in [T.goalsTypeBodyWeight, T.goalsTypeMeasurement, T.goalsTypePerformance, T.goalsPerformanceName, T.goalsPerformanceUnit] {
            #expect(!texts.contains(t))
        }
        #expect(texts.contains(T.goalsStartValueLockedHelp))
    }

    @Test("[RF-SAU-OBJETIVO-004] C03 Sair com algo mudado: Voltar pergunta, Continuar editando guarda e Descartar sai sem salvar")
    func asksBeforeDiscarding() async throws {
        let w = World()
        let goal = try await w.goal(g.weightGoal)
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession(), editing: goal)
        await m.refresh()
        var left = 0
        let view = GoalFormView(model: m, sectionNav: nav, onBack: { left += 1 })
        // Nothing changed: it leaves without asking.
        #expect(!m.changed)
        view.back()
        #expect(left == 1 && !m.askingToDiscard)
        // The name, the target and the deadline count; going back to what it was does not.
        let was = (m.title, m.targetText, m.deadline)
        m.title = "Outro nome"; #expect(m.changed); m.title = was.0; #expect(!m.changed)
        m.deadline = was.2 == nil ? Day(2027, 6, 1) : nil; #expect(m.changed); m.deadline = was.2; #expect(!m.changed)
        m.targetText = "70"
        view.back()
        #expect(left == 1 && m.askingToDiscard && m.targetText == "70")
        #expect(try await w.goal(g.weightGoal).targetValue == goal.targetValue)
    }

    @Test("[RF-SAU-OBJETIVO-005] C01 Alvo atingido: Você chegou a, com o alvo, e o objetivo só muda se a pessoa aceitar")
    func reached() async throws {
        let w = World()
        let m = await list(w)
        let goal = try await w.goal(g.reachedGoal)
        m.reachedPrompt = goal
        let dialog = screen(m).reachedDialog(goal)
        #expect(try screenTexts(dialog).contains("Você chegou a 2.000 m!"))
        try screenButton(dialog, T.commonNotNow).tap()
        #expect(m.reachedPrompt == nil)
        #expect(try await w.goal(g.reachedGoal).status == .active)
        try screenButton(dialog, T.goalsCompleteGoal).tap()
        await until { m.session.flash != nil }
        #expect(try await w.goal(g.reachedGoal).status == .completed)
    }

    @Test("[RF-SAU-OBJETIVO-005] C02 Arquivar: pela folha de ações, sai dos ativos e fica em Arquivados com os registros")
    func archive() async throws {
        let w = World()
        let m = await list(w)
        let goal = try await w.goal(g.weightGoal)
        var chosen: GoalAction?
        try screenButton(GoalActionsSheet(goal: goal, onClose: {}, onAction: { chosen = $0 }), T.goalsArchive).tap()
        #expect(chosen == .archive)
        #expect(await m.archive(goal))
        #expect(try !screen(m).inspect().findAll(GoalCard.self).contains { try $0.actualView().goal.goalId == g.weightGoal })
        try screenButton(screen(m), T.goalsTabArchived).tap()
        let card = try #require(try screen(m).inspect().findAll(GoalCard.self).map { try $0.actualView().goal }.first { $0.goalId == g.weightGoal })
        #expect(card.entryCount == goal.entryCount)
    }

    @Test("[RF-SAU-OBJETIVO-005] C03 Reativar: concluído e arquivado oferecem Reativar na folha, e voltam para os ativos")
    func reactivate() async throws {
        let w = World()
        let m = await list(w)
        for id in [g.completedGoal, g.archivedGoal] {
            let goal = try await w.goal(id)
            var chosen: GoalAction?
            let sheet = GoalActionsSheet(goal: goal, onClose: {}, onAction: { chosen = $0 })
            #expect(try !screenTexts(sheet).contains(T.goalsComplete))
            try screenButton(sheet, T.goalsReactivate).tap()
            #expect(chosen == .reactivate)
            #expect(await m.reactivate(goal))
            #expect(try screen(m).inspect().findAll(GoalCard.self).contains { try $0.actualView().goal.goalId == id })
        }
    }

    @Test("[RF-SAU-OBJETIVO-005] C02 Arquivar: o objetivo arquivado do Theo fica em Arquivados também para o responsável (DIV-2114)")
    func archiveOfADependent() async throws {
        let w = World()
        let m = await list(w, member: g.theo)
        // Only active goals: no tabs, as on Android and on the web.
        #expect(try !screenTexts(screen(m)).contains(T.goalsTabArchived))
        #expect(await m.archive(try await w.goal(g.theoGoal, of: g.theo)))
        try screenButton(screen(m), T.goalsTabArchived).tap()
        let cards = try screen(m).inspect().findAll(GoalCard.self).map { try $0.actualView().goal.goalId }
        #expect(cards == [g.theoGoal])
        #expect(await m.reactivate(try await w.goal(g.theoGoal, of: g.theo)))
        #expect(try screen(m).inspect().findAll(GoalCard.self).count == 1)
        #expect(try !screenTexts(screen(m)).contains(T.goalsTabArchived))
    }

    @Test("[RF-SAU-OBJETIVO-007] C01 Responsável cria o objetivo: no perfil do Theo, sem aprovação dele")
    func guardianCreates() async throws {
        let w = World()
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession(memberId: g.theo))
        m.type = .bodyWeight
        m.step = .values
        await m.refresh()
        let view = GoalFormView(model: m, sectionNav: nav)
        try screenType(view, T.goalsStartValue, "50")
        try screenType(view, T.goalsTarget, "56")
        m.title = "Ganhar massa: 56 kg"
        try screenButton(view, T.goalsCreate).tap()
        await until { m.createdGoalId != nil }
        let goal = try await w.goal(try #require(m.createdGoalId), of: g.theo)
        #expect(goal.memberId == g.theo && goal.status == .active && goal.title == "Ganhar massa: 56 kg")
    }

    @Test("[RF-SAU-OBJETIVO-007] C02 Aviso de saúde: Novo objetivo para o Theo mostra o aviso antes do formulário")
    func healthNotice() async throws {
        let m = await list(World(), member: g.theo)
        var asked = false
        let view = GoalsListView(model: m, sectionNav: nav, onCreate: { asked = true })
        try screenButton(view, T.goalsNewFor("Theo")).tap()
        #expect(m.healthNotice && !asked)
        #expect(try screenTexts(view.healthNoticeDialog).contains(T.goalsDependentWarningBody))
        try screenButton(view.healthNoticeDialog, T.commonGotIt).tap()
        #expect(asked && !m.healthNotice)
    }

    @Test("[RF-SAU-OBJETIVO-007] C03 Dependente com conta vinculada: Novo objetivo vai direto ao formulário (DEC-643, DIV-2334)")
    func ownDependentCreates() async throws {
        let m = await list(World(viewer: g.theo))
        var asked = false
        try screenButton(GoalsListView(model: m, sectionNav: nav, onCreate: { asked = true }), T.goalsNew).tap()
        #expect(asked && !m.healthNotice)
    }

    @Test("[RF-SAU-OBJETIVO-007] C03 Dependente com conta vinculada: Theo vê e altera os objetivos dele")
    func ownDependent() async throws {
        let w = World(viewer: g.theo)
        let cards = try screen(await list(w)).inspect().findAll(GoalCard.self).map { try $0.actualView().goal.goalId }
        #expect(cards == [g.theoGoal])
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession(), editing: try await w.goal(g.theoGoal))
        await m.refresh()
        let view = GoalFormView(model: m, sectionNav: nav)
        try screenType(view, T.goalsTarget, "60")
        try screenButton(view, T.commonSave).tap()
        await until { m.session.flash == .goalUpdated }
        #expect(try await w.goal(g.theoGoal).targetValue == 60)
    }
}
