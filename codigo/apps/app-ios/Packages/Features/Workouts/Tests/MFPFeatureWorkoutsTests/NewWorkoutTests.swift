import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// RF-SAU-TREINO-003 C05 to C09 and -010 C09: the name and the place come before the exercises (TRE-05 to TRE-08). Today is
/// Tuesday, 8 December 2026.
@MainActor @Suite(.serialized) struct NewWorkoutTests {
    init() {
        T.portuguese = true
        Fmt.timeZone = FakeWorkoutsGateway.calendar.timeZone
    }

    private func training(_ w: World, member: String = World.g) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await m.refresh()
        return m
    }

    private func library(_ w: World, _ m: TrainingModel, _ draft: NewWorkoutDraft) -> LibraryModel {
        let l = LibraryModel(purpose: .newWorkout(draft), useCases: w.uc, flow: m.flow)
        l.toggle("plank")
        return l
    }

    /// "Escolher exercícios", one exercise and "Adicionar 1".
    private func finish(_ w: World, _ m: TrainingModel) async throws {
        let draft = try #require(m.chooseExercises())
        #expect(await library(w, m, draft).createWorkout(in: m))
    }

    private func sheetTexts(_ m: TrainingModel) throws -> [String] {
        try NewWorkoutSheet(model: m, onChooseExercises: { _ in }).inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    @Test("[RF-SAU-TREINO-003] C05 Nome antes dos exercícios")
    func nameFirst() async throws {
        let w = await World()
        let m = await training(w)
        m.openNewWorkout()
        #expect(m.sheet == .newWorkout && m.newWorkout?.name == "Treino A")
        #expect(try sheetTexts(m).contains("Entra no fim do plano de treino, como Dia 9."))
        m.newWorkout?.name = " "
        #expect(m.chooseExercises() == nil)
        #expect(m.sheet == .newWorkout)
        #expect(try sheetTexts(m).contains("Digite um nome de 1 a 60 caracteres."))
        m.newWorkout?.name = " Braços "
        let before = try await w.gateway.workouts(memberId: World.g).count
        #expect(m.chooseExercises() == NewWorkoutDraft(name: "Braços", placement: .cycleEnd))
        #expect(m.sheet == nil)
        #expect(try await w.gateway.workouts(memberId: World.g).count == before, "nothing is made before the first exercise")
    }

    @Test("[RF-SAU-TREINO-003] C06 Entra no plano por estrutura")
    func endOfCycle() async throws {
        let w = await World()
        let m = await training(w)
        m.openNewWorkout()
        m.newWorkout?.name = "Braços"
        try await finish(w, m)
        let cycle = try #require(await w.gateway.planOf(World.g)).cycle
        #expect(cycle.count == 9)
        #expect(m.data?.day(at: 8)?.workout?.name == "Braços")
    }

    @Test("[RF-SAU-TREINO-003] C06 Tentar de novo depois de uma resposta perdida não cria outro treino (DIV-2155)")
    func retryCreatesOnce() async throws {
        let w = await World()
        let m = await training(w)
        m.openNewWorkout()
        m.newWorkout?.name = "Braços"
        let l = library(w, m, try #require(m.chooseExercises()))
        await w.gateway.loseNextWriteAnswer()
        #expect(await !l.createWorkout(in: m))
        #expect(l.createFailure == .notSaved)
        #expect(await l.createWorkout(in: m))
        let made = try await w.gateway.workouts(memberId: World.g).filter { $0.name == "Braços" }
        #expect(made.count == 1)
        #expect(m.data?.days.filter { $0.workout?.name == "Braços" }.count == 1)
    }

    @Test("[RF-SAU-TREINO-003] C06 Outra escolha depois de uma resposta perdida vai como outro treino (DIV-2155)")
    func changedAfterLostAnswer() async throws {
        let w = await World()
        let m = await training(w)
        m.openNewWorkout()
        m.newWorkout?.name = "Braços"
        let l = library(w, m, try #require(m.chooseExercises()))
        await w.gateway.loseNextWriteAnswer()
        #expect(await !l.createWorkout(in: m))
        l.toggle("dumbbell-pullover")
        #expect(await l.createWorkout(in: m), "the service would refuse the same key with other content")
    }

    @Test("[RF-SAU-TREINO-003] C07 Entra no plano semanal, no primeiro dia de folga")
    func restDay() async throws {
        let w = await World()
        let m = await training(w, member: World.m)
        m.openNewWorkout()
        #expect(m.newWorkout?.name == "Treino D" && m.newWorkout?.weekday == .tue)
        #expect(try sheetTexts(m).contains("Seg · A"))
        try await finish(w, m)
        #expect(m.data?.day(at: 1)?.workout?.name == "Treino D")
    }

    @Test("[RF-SAU-TREINO-003] C07 Dia ocupado troca o treino")
    func busyDay() async throws {
        let w = await World()
        let m = await training(w, member: World.m)
        m.openNewWorkout()
        m.newWorkout?.weekday = .mon
        try await finish(w, m)
        #expect(m.data?.day(at: 0)?.workout?.name == "Treino D")
        #expect(m.data?.others.map(\.id) == ["w-marina-a"], "the replaced workout stays, free")
    }

    @Test("[RF-SAU-TREINO-003] C08 Treino livre")
    func free() async throws {
        let w = await World()
        let m = await training(w)
        let before = await w.gateway.planOf(World.g)
        m.openNewWorkout()
        m.newWorkout?.free = true
        #expect(try !sheetTexts(m).contains("Entra no fim do plano de treino, como Dia 9."))
        try await finish(w, m)
        #expect(await w.gateway.planOf(World.g) == before)
        #expect(m.data?.others.map(\.name) == ["Treino A"])
    }

    @Test("[RF-SAU-TREINO-003] C09 Sem plano de treino")
    func noPlan() async throws {
        let w = await World()
        await w.gateway.archive(memberId: World.g)
        let m = await training(w)
        m.openNewWorkout()
        let texts = try sheetTexts(m)
        #expect(texts.contains("Você ainda não tem um plano de treino. Ele fica em Treinos livres."))
        #expect(!texts.contains("Treino livre") && !texts.contains("Usar um treino que já existe"))
        try await finish(w, m)
        #expect(await w.gateway.planOf(World.g) == nil)
    }

    @Test("[RF-SAU-TREINO-003] C06 O plano mudou antes de salvar: avisa e guarda como livre")
    func placeGone() async throws {
        let w = await World()
        let m = await training(w)
        m.openNewWorkout()
        let l = library(w, m, try #require(m.chooseExercises()))
        try await w.gateway.savePlan(WorkoutPlan(id: "p-new", memberId: World.g, name: "Semana", model: .weekly(PlanRules.weekly([.mon: "w-push1"]))))
        let before = try await w.gateway.workouts(memberId: World.g).count
        #expect(await !l.createWorkout(in: m))
        #expect(l.createFailure == .placeRefused && l.selected == ["plank"])
        #expect(try await w.gateway.workouts(memberId: World.g).count == before)
        #expect(await l.createWorkout(in: m))
        #expect(try await w.gateway.workouts(memberId: World.g).count == before + 1)
        #expect(await w.gateway.planOf(World.g).map(PlanRules.weeklyWorkoutIds) == ["w-push1"])
    }

    @Test("[RF-SAU-TREINO-010] C09 Criar plano de treino com os treinos que já existem")
    func planWithAll() async throws {
        let w = await World()
        await w.gateway.archive(memberId: World.g)
        let m = await training(w)
        await m.createPlan(name: "Meu plano", weekly: false)
        let plan = try #require(await w.gateway.planOf(World.g))
        #expect(plan.name == "Meu plano" && plan.isCycle)
        #expect(plan.cycle.compactMap(\.workoutId) == ["w-push1", "w-pull1", "w-legs1", "w-push2", "w-pull2", "w-legs2"])
    }

    @Test("[RF-SAU-TREINO-006] C01 Por dia da semana: um treino e um horário por dia")
    func week() async throws {
        let w = await World()
        await w.gateway.archive(memberId: World.g)
        let m = await training(w)
        await m.createPlan(name: "Minha semana", weekly: true)
        #expect(m.sheet == .week && m.week?.valid == false, "a week without any workout is not saved")
        m.week?.workouts[.wed] = "w-legs1"
        m.week?.times[.wed] = "25:00"
        #expect(m.week?.valid == false)
        m.week?.times[.wed] = "7:30"
        await m.saveWeek()
        let plan = try #require(await w.gateway.planOf(World.g))
        guard case .weekly(let days) = plan.model else { Issue.record("not weekly"); return }
        #expect(days[.wed] == WeeklySlot(workoutId: "w-legs1", time: "07:30") && PlanRules.weeklyWorkoutIds(plan).count == 1)
    }

    @Test("[RF-SAU-TREINO-010] C08 Trocar o modelo nas ações do plano")
    func changeModel() async throws {
        let w = await World()
        let m = await training(w)
        m.openWeek()
        #expect(m.week?.workouts[.mon] == "w-push1" && m.week?.workouts[.thu] == nil)
        await m.saveWeek()
        #expect(await w.gateway.planOf(World.g)?.isCycle == false)
        await m.useStructure()
        #expect(await w.gateway.planOf(World.g)?.cycle.count == 7)
    }

    @Test("[RF-SAU-TREINO-003] Usar um treino que já existe e adicionar folga")
    func existing() async throws {
        let w = await World()
        let m = await training(w)
        m.openNewWorkout()
        m.useExisting()
        #expect(m.sheet == .addToPlan)
        await m.addToPlan("w-pull2")
        await m.addRest()
        let cycle = try #require(await w.gateway.planOf(World.g)).cycle
        #expect(cycle.count == 10 && cycle[8].workoutId == "w-pull2" && cycle[9].workoutId == nil)
    }

    @Test("[RF-SAU-TREINO-003] Adicionar folga de novo depois de uma resposta perdida não repete o dia que já entrou (DIV-2155)")
    func restIsNotAddedTwice() async throws {
        let w = await World()
        let m = await training(w)
        let days = try #require(m.data?.days.count)
        await w.gateway.loseNextWriteAnswer()
        await m.addRest()
        #expect(m.flow.flash == .notSaved)
        await m.addRest()
        #expect(await w.gateway.planOf(World.g)?.cycle.count == days + 1)
    }

    @Test("[RF-SAU-TREINO-003] Com a folga da resposta perdida já na tela, mais uma folga é outro dia (DIV-2155)")
    func restSeenAndAnother() async throws {
        let w = await World()
        let m = await training(w)
        let days = try #require(m.data?.days.count)
        await w.gateway.loseNextWriteAnswer()
        await m.addRest()
        await m.refresh()
        #expect(m.data?.days.count == days + 1)
        await m.addRest()
        #expect(await w.gateway.planOf(World.g)?.cycle.count == days + 2)
    }

    private func firstWorkouts(_ w: World) async throws -> [Workout] {
        try await w.gateway.workouts(memberId: World.g).filter { $0.name == "Braços" }
    }

    @Test("[RF-SAU-TREINO-010] C09 Plano novo que falha, com ou sem o treino desfeito: tentar de novo deixa um treino só (DIV-2155)",
          arguments: [WorkoutsError(.network), WorkoutsError(.validation)], [true, false])
    func firstWorkoutOfAPlan(_ failure: WorkoutsError, _ deletionToo: Bool) async throws {
        let w = await World()
        let m = await training(w)
        let l = library(w, m, NewWorkoutDraft(name: "Braços", placement: nil, newPlan: "Verão"))
        await w.gateway.refusePlans(failure, deletionToo: deletionToo)
        #expect(await !l.createWorkout(in: m))
        await w.gateway.refusePlans(nil)
        #expect(await l.createWorkout(in: m))
        let made = try await firstWorkouts(w)
        #expect(made.count == 1)
        #expect(await w.gateway.planOf(World.g)?.cycle == [.workout(made[0].id)])
    }

    @Test("[RF-SAU-TREINO-010] C09 Plano novo salvo sem resposta: a recusa da segunda tentativa não tira o treino do plano (DIV-2155)")
    func refusedAfterALostPlan() async throws {
        let w = await World()
        let m = await training(w)
        let l = library(w, m, NewWorkoutDraft(name: "Braços", placement: nil, newPlan: "Verão"))
        await w.gateway.loseNextPlanAnswer()
        #expect(await !l.createWorkout(in: m))
        await w.gateway.refusePlans(WorkoutsError(.conflict))
        #expect(await !l.createWorkout(in: m))
        let made = try await firstWorkouts(w)
        #expect(made.count == 1)
        #expect(await w.gateway.planOf(World.g)?.cycle == made.map { .workout($0.id) })
    }

    @Test("[RF-SAU-TREINO-003] Adicionar folga de novo depois de uma falha sem conexão adiciona o dia (DIV-2155)")
    func restNotTakenIsAdded() async throws {
        let w = await World()
        let m = await training(w)
        let days = try #require(m.data?.days.count)
        await w.gateway.setOffline(true)
        await m.addRest()
        await w.gateway.setOffline(false)
        await m.addRest()
        #expect(await w.gateway.planOf(World.g)?.cycle.count == days + 1)
    }

    @Test("[RF-SAU-TREINO-004] \"Adicionar 1 ao Dia 1\" de novo depois de uma resposta perdida não repete o exercício (DIV-2155)")
    func exercisesAreNotAddedTwice() async throws {
        let w = await World()
        let m = await training(w)
        let before = try #require(m.data?.day(at: 0)?.workout)
        let l = LibraryModel(purpose: .addToDay(position: 0), useCases: w.uc, flow: m.flow)
        l.toggle("plank")
        await w.gateway.loseNextWriteAnswer()
        #expect(await !l.addSelected(to: m))
        await m.refresh()
        #expect(await l.addSelected(to: m))
        #expect(l.selected.isEmpty)
        #expect(await w.workout(before.id).items.map(\.exercise.id) == before.items.map(\.exercise.id) + ["plank"])
        // Answered, choosing it again adds it again.
        l.toggle("plank")
        #expect(await l.addSelected(to: m))
        #expect(await w.workout(before.id).items.count == before.items.count + 2)
    }

    @Test("[RF-SAU-TREINO-003] C05 A próxima letra livre")
    func nextLetter() {
        #expect(NewWorkouts.nextLetter(["Treino A", "treino b", "C — Costas e ombros"], word: "Treino") == "D")
        #expect(NewWorkouts.nextLetter(["Braços", "Abdômen", "Treino novo"], word: "Treino") == "A")
        #expect(NewWorkouts.nextLetter(["A", "C"], word: "Treino") == "B")
        #expect(NewWorkouts.nextLetter("ABCDEFGHIJKLMNOPQRSTUVWXYZ".map { "Treino \($0)" }, word: "Treino") == nil)
        #expect(!NewWorkouts.validName(String(repeating: "x", count: 61)))
    }

    @Test("[RF-SAU-TREINO-003] C07 O primeiro dia de folga a partir de hoje")
    func firstRestDay() {
        #expect(NewWorkouts.firstRestDay(PlanRules.weekly([.mon: "a"]), today: .mon) == .tue)
        #expect(NewWorkouts.firstRestDay(PlanRules.weekly([.sun: "a"]), today: .sun) == .mon)
        let full = Dictionary(uniqueKeysWithValues: Weekday.allCases.map { ($0, "a") })
        #expect(NewWorkouts.firstRestDay(PlanRules.weekly(full), today: .fri) == .fri, "a full week keeps today")
    }
}
