import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Estado de tela: o que as telas de objetivos, progresso e avaliação mostram e oferecem.

private let g = FakeGoalsGateway.self

@MainActor @Suite struct GoalsModelsTests {
    @Test func numbersInBrazilianFormat() {
        #expect(GoalsFormat.number(81.4) == "81,4")
        #expect(GoalsFormat.number(2000) == "2.000")
        #expect(GoalsFormat.number(12, minDecimals: 1) == "12,0")
        #expect(GoalsFormat.parse("81,4") == 81.4)
        #expect(GoalsFormat.parse("2.000") == 2000)
        #expect(GoalsFormat.parse("80.9") == 80.9)
        #expect(GoalsFormat.parse("") == nil)
    }

    @Test("[RF-SAU-OBJETIVO-005] C01 Alvo atingido: a lista oferece concluir uma vez")
    func reachedPromptOnce() async throws {
        let w = World()
        let model = GoalsListModel(useCases: w.useCases, session: GoalsSession())
        await model.refresh()
        #expect(model.reachedPrompt?.goalId == g.reachedGoal)
        model.skipReachedPrompt()
        await model.refresh()
        #expect(model.reachedPrompt == nil)
        #expect(model.goals.count == 4)
        model.status = .completed
        #expect(model.goals.map(\.title) == ["Chegar a 82 kg"])
    }

    @Test("[RF-APP-NAV-007] C02 O membro escolhido acompanha a troca de seção")
    func chosenMemberFollowsTheSection() async throws {
        let w = World()
        let destination = DestinationMember()
        // Sem escolha, quem está logado.
        let goals = GoalsListModel(useCases: w.useCases, session: GoalsSession(destination: destination))
        await goals.refresh()
        let viewer = try #require(goals.data?.member.memberId)
        #expect(viewer != g.theo && destination.memberId == nil)
        // Escolhido em Objetivos: Medidas, aberta depois, mostra o mesmo membro.
        await goals.select(member: g.theo)
        #expect(destination.memberId == g.theo)
        let measures = MeasuresModel(useCases: w.useCases, session: GoalsSession(destination: destination))
        await measures.refresh()
        #expect(measures.data?.member.memberId == g.theo)
        // Escolhido em outra seção (Treinos): Objetivos, já carregada com outro membro, sabe que precisa carregar de
        // novo ao aparecer, e mostra esse membro.
        #expect(!goals.showsAnotherMember)
        destination.memberId = viewer
        #expect(goals.showsAnotherMember)
        await goals.refresh()
        #expect(goals.data?.member.memberId == viewer)
        #expect(!goals.showsAnotherMember)
        // Fora das seções (sem destino), a tela fica com o membro dela.
        let apart = GoalsListModel(useCases: w.useCases, session: GoalsSession(memberId: g.theo))
        destination.memberId = viewer
        await apart.refresh()
        #expect(apart.data?.member.memberId == g.theo)
    }

    @Test("[RF-SAU-OBJETIVO-002] C02 Medida corporal: o valor de partida sugerido é o último registro")
    func formSuggestsLatest() async throws {
        let w = World(seed: .waistWithoutGoal)
        let session = GoalsSession()
        let form = GoalFormModel(useCases: w.useCases, session: session)
        await form.refresh()
        form.type = .bodyMeasure
        form.next()
        form.measureId = "circumference-waist"
        form.next()
        #expect(form.step == .values && form.initialText == "90,5" && form.unit == "cm" && form.previousEntries == 3)
        form.targetText = "88"
        form.title = "Cintura em 88 cm"
        form.deadline = Day(2027, 2, 28)
        #expect(form.valuesValid)
        #expect(await form.save())
        #expect(session.flash == .goalCreated("Cintura em 88 cm"))
        // O id do objetivo novo (aggregateId de CMD-CreateGoal, DEC-050) abre o progresso dele.
        let created = try #require(form.createdGoalId)
        let opened = ProgressModel(useCases: w.useCases, session: session, subject: .goal(created))
        await opened.refresh()
        #expect(opened.goal?.title == "Cintura em 88 cm")
    }

    @Test("[RF-SAU-OBJETIVO-007] C02 Aviso de saúde: vale para o responsável, uma vez por dependente, e não para o próprio dependente (DIV-2334)")
    func dependentNotice() async throws {
        let notices = HealthNotices(), session = GoalsSession(notices: notices), theo = try await World().load(g.theo)
        #expect(session.needsHealthNotice(theo))
        #expect(!session.needsHealthNotice(try await World().load()))
        #expect(!session.needsHealthNotice(try await World(viewer: g.theo).load()))
        session.healthNoticeRead(theo)
        #expect(!session.needsHealthNotice(theo))
        // Objetivos and Medidas have a session each; the notice read in one is not asked in the other, until the app opens again.
        #expect(!GoalsSession(notices: notices).needsHealthNotice(theo))
        #expect(GoalsSession().needsHealthNotice(theo))
        // Another guardian on the same device has not read it.
        #expect(session.needsHealthNotice(try await World(viewer: g.marina).load(g.theo)))
    }

    @Test("[RF-SAU-OBJETIVO-005] C03 Reativar: a lista espera a leitura e o objetivo sai de Concluídos (DIV-213)")
    func reactivateWaitsForTheRead() async throws {
        let w = World()
        let model = GoalsListModel(useCases: w.useCases, session: GoalsSession())
        await model.refresh()
        model.skipReachedPrompt()
        model.status = .completed
        let done = try #require(model.goals.first)
        await w.gateway.setLaggingReads(2)
        #expect(await model.reactivate(done))
        #expect(model.status == .active)
        #expect(model.goals.contains { $0.goalId == done.goalId })
        model.status = .completed
        #expect(model.goals.isEmpty)
    }

    @Test("[RF-SAU-OBJETIVO-005] C02 Arquivar: o objetivo sai de Ativos e fica em Arquivados, com os registros")
    func archiveWaitsForTheRead() async throws {
        let w = World()
        let session = GoalsSession()
        let model = GoalsListModel(useCases: w.useCases, session: session)
        await model.refresh()
        model.skipReachedPrompt()
        let goal = try #require(model.goals.first { $0.goalId == g.weightGoal })
        let entries = try #require(model.data).history(of: goal).count
        await w.gateway.setLaggingReads(2)
        #expect(await model.archive(goal))
        #expect(session.flash == .goalArchived && flashText(.goalArchived) == T.goalsArchivedNotice)
        #expect(!model.goals.contains { $0.goalId == g.weightGoal })
        model.status = .archived
        #expect(model.goals.contains { $0.goalId == g.weightGoal })
        #expect(try #require(model.data).history(of: goal).count == entries)
    }

    @Test("[RF-SAU-OBJETIVO-005] C01 Alvo atingido: o detalhe oferece concluir logo depois de salvar, uma vez (DIV-212)")
    func reachedPromptOnDetail() async throws {
        let w = World()
        let session = GoalsSession()
        let model = ProgressModel(useCases: w.useCases, session: session, subject: .goal(g.weightGoal))
        await model.refresh()
        #expect(model.reachedPrompt == nil)
        model.openNew()
        model.form?.valueText = "78"
        #expect(await model.saveForm())
        #expect(model.reachedPrompt?.goalId == g.weightGoal)
        #expect(model.goal?.percentComplete == 100)
        model.skipReachedPrompt()
        // A lista não oferece de novo o que o detalhe já ofereceu.
        let list = GoalsListModel(useCases: w.useCases, session: session)
        await list.refresh()
        #expect(list.reachedPrompt?.goalId != g.weightGoal)
        model.openNew()
        model.form?.valueText = "77,5"
        #expect(await model.saveForm())
        #expect(model.reachedPrompt == nil)
    }

    @Test("[RF-SAU-OBJETIVO-003] C01 Andamento: o detalhe mostra atual, alvo, quanto falta e o histórico")
    func goalDetailProgress() async throws {
        let model = ProgressModel(useCases: World().useCases, session: GoalsSession(), subject: .goal(g.weightGoal))
        await model.refresh()
        let goal = try #require(model.goal)
        #expect(goal.currentValue == 81.4 && goal.targetValue == 78 && goal.initialValue == 86)
        #expect(goal.remaining == GoalRules.remaining(initial: 86, current: 81.4, target: 78))
        #expect(goal.percentComplete == GoalRules.percent(initial: 86, current: 81.4, target: 78))
        #expect(model.current?.value == 81.4)
        #expect(!model.chartPoints.isEmpty)
    }

    @Test("[RF-SAU-OBJETIVO-003] C02 Alvo ultrapassado: 100% e o app oferece concluir")
    func goalOvershoot() async throws {
        let model = ProgressModel(useCases: World().useCases, session: GoalsSession(), subject: .goal(g.weightGoal))
        await model.refresh()
        model.openNew()
        model.form?.valueText = "77,5"
        #expect(await model.saveForm())
        #expect(model.goal?.percentComplete == 100)
        #expect(model.goal?.remaining == 0)
        #expect(model.reachedPrompt?.goalId == g.weightGoal)
    }

    @Test("[RF-SAU-OBJETIVO-003] C03 Prazo: o detalhe tem o prazo e os dias que faltam")
    func goalDeadline() async throws {
        let model = ProgressModel(useCases: World().useCases, session: GoalsSession(), subject: .goal(g.weightGoal))
        await model.refresh()
        let deadline = try #require(model.goal?.deadline)
        #expect(deadline == Day(2027, 3, 31))
        #expect(GoalRules.daysLeft(deadline, today: try #require(model.data).today) == 113)
    }

    @Test("[RF-SAU-OBJETIVO-003] C01 Andamento: depois de registrar, o detalhe mostra o valor novo mesmo com o objetivo projetado depois")
    func recordWaitsForTheGoalRead() async throws {
        let w = World()
        let model = ProgressModel(useCases: w.useCases, session: GoalsSession(), subject: .goal(g.weightGoal))
        await model.refresh()
        await w.gateway.setLaggingReads(2)
        model.openNew()
        model.form?.valueText = "82,4"
        #expect(await model.saveForm())
        #expect(model.goal?.currentValue == 82.4)
    }

    @Test("[RF-SAU-PROGRESSO-001] C01 Registro válido: a folha salva e avisa quanto falta")
    func recordFlow() async throws {
        let session = GoalsSession()
        let model = ProgressModel(useCases: World().useCases, session: session, subject: .goal(g.weightGoal))
        await model.refresh()
        model.openNew()
        model.form?.valueText = "0"
        #expect(model.valueInvalid && !model.canSave)
        model.form?.valueText = "80,9"
        model.form?.date = Day(2026, 12, 11)
        #expect(model.dateInFuture && !model.canSave)
        model.form?.date = World.today
        #expect(await model.saveForm())
        #expect(session.flash == .entryRecorded(.bodyWeight, unit: "kg", remaining: 2.9))
        #expect(model.goal?.percentComplete == 64 && model.form == nil)
    }

    @Test("[RF-SAU-PROGRESSO-003] C02 Dependente com conta vinculada: não abre a correção")
    func dependentCannotOpenEdit() async throws {
        let model = ProgressModel(useCases: World(viewer: g.theo).useCases, session: GoalsSession(), subject: .goal(g.theoGoal))
        await model.refresh()
        model.openEdit(try #require(model.history.first))
        #expect(model.form == nil)
    }

    @Test("[RF-SAU-PROGRESSO-005] C01 Registro só no histórico: a medida sem objetivo sugere criar")
    func measureSuggestsGoal() async throws {
        let model = ProgressModel(useCases: World(seed: .waistWithoutGoal).useCases, session: GoalsSession(),
                                  subject: .measure(.catalog("circumference-waist")))
        await model.refresh()
        #expect(model.suggestsGoal && model.current?.value == 90.5 && model.chartPoints.count == 3)
        model.suggestionDismissed = true
        #expect(!model.suggestsGoal)
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 Missing sex and date of birth: asked before calculating, then saved")
    func assessmentProfileStep() async throws {
        let model = AssessmentModel(useCases: World().useCases, session: GoalsSession())
        await model.refresh()
        model.choice = MeasureCatalog.jp3Male
        await model.chooseProtocol()
        #expect(model.step == .values && model.profile?.sex == nil && model.sex == nil && model.birthDate == nil)
        model.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "95", "skinfold-thigh": "15,0"]
        #expect(model.issue("skinfold-abdominal") == .outOfRange("skinfold-abdominal", 2...80) && !model.canSave)
        model.texts["skinfold-abdominal"] = "22,5"
        #expect(!model.proceed() && model.step == .profile)
        model.sex = .male
        model.birthDate = Day(1996, 3, 14)
        #expect(model.profileValid && model.needsProfile)
        #expect(await model.save())
        #expect(model.step == .result && model.saved?.estimatedBodyFat == 14.9 && model.savedEntries.count == 4)
        #expect(await model.deleteSaved())
    }

    @Test("[RF-SAU-PROGRESSO-007] C01 a avaliação recém-salva espera todos os registros (DIV-237)")
    func resultWaitsForEveryEntry() async throws {
        let w = World()
        let m = AssessmentModel(useCases: w.useCases, session: GoalsSession())
        await m.refresh()
        m.choice = MeasureCatalog.circumferencesFull
        m.step = .values
        m.texts = ["circumference-neck": "39,0", "circumference-waist": "90,5"]
        m.saveAsFree()
        await w.gateway.setLaggingEntryReads(2)
        #expect(await m.save())
        #expect(m.step == .result && m.savedEntries.count == 2)
    }

    @Test("[RF-SAU-PROGRESSO-007] C04 Medida do protocolo em branco: salva o preenchido como avaliação livre")
    func missingSavesAsFree() async throws {
        let w = World()
        let m = AssessmentModel(useCases: w.useCases, session: GoalsSession())
        await m.refresh()
        m.choice = MeasureCatalog.circumferencesFull
        #expect(!m.needsProfile)
        m.step = .values
        m.texts = ["circumference-neck": "39,0", "circumference-waist": "90,5"]
        #expect(!m.canSave)
        #expect(m.onlyMissing)
        m.saveAsFree()
        #expect(m.choice == AssessmentModel.free)
        #expect(m.canSave)
        #expect(await m.save())
        #expect(m.saved?.protocolId == nil)
        #expect(m.saved?.estimatedBodyFat == nil)
        #expect(m.savedEntries.count == 2)
    }

    @Test("[RF-SAU-OBJETIVO-005][RF-SAU-OBJETIVO-006] Objetivo aberto a partir de Medidas: concluir, reativar e excluir valem sem a lista carregada (DIV-2110)")
    func goalActionsFromMeasures() async throws {
        let w = World()
        let session = GoalsSession()
        let progress = ProgressModel(useCases: w.useCases, session: session, subject: .goal(FakeGoalsGateway.waistGoal))
        await progress.refresh()
        let list = GoalsListModel(useCases: w.useCases, session: session)
        let goal = try await w.goal(FakeGoalsGateway.waistGoal)
        #expect(await list.complete(goal) == false)  // nothing read yet: this was the defect
        list.act(on: try #require(progress.data))
        #expect(await list.complete(goal))
        #expect(try await w.goal(goal.goalId).status == .completed)
        #expect(await list.reactivate(try await w.goal(goal.goalId)))
        #expect(await list.delete(try await w.goal(goal.goalId)))
        #expect(try await w.load().goal(goal.goalId) == nil)
        #expect(list.reachedPrompt == nil && session.promptedGoals.isEmpty)
    }
}
