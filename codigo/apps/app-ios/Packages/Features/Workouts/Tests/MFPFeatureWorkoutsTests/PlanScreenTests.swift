import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

private let planStructures: [(String, Int)] = [("A B C folga A B C folga", 8), ("A B C D folga A B C D folga", 10), ("A B C D E", 5)]

// RF-SAU-TREINO-006, -010, -016, -017 and -018, mocked layer (DEC-261, DEC-291): the plan on the Treinos screen, its sheets and
// its dialogs over the in-memory gateway, read and tapped with ViewInspector. Today is Tuesday, 8 December 2026.
@MainActor @Suite(.serialized) struct PlanScreenTests {
    init() {
        T.portuguese = true
        Fmt.timeZone = FakeWorkoutsGateway.calendar.timeZone
    }

    private func training(_ w: World, member: String = World.g) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await m.refresh()
        return m
    }

    private func screen(_ m: TrainingModel) -> TrainingView { TrainingView(model: m, sectionNav: AnyView(EmptyView())) }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }.map { $0.replacingOccurrences(of: "\u{00A0}", with: " ") }
    }

    private func tap(_ view: some View, _ label: String, at index: Int = 0) throws {
        try view.inspect().findAll(ViewType.Button.self) { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }[index].tap()
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    private func day(_ shown: [String], _ label: String) throws -> Int { try #require(shown.firstIndex(of: label)) }

    // MARK: RF-SAU-TREINO-006

    @Test("[RF-SAU-TREINO-006] C01 Montar o plano na tela: a faixa da semana mostra A, –, B, –, C, –, –")
    func week() async throws {
        let w = await World()
        let m = await training(w, member: World.m)
        m.openWeek()
        // Every weekday starts as a rest; the form gives A to Monday, B to Wednesday and C to Friday.
        m.week?.workouts = [:]
        #expect(try texts(WeekSheet(model: m)).filter { $0 == "Folga" }.count >= 7)
        m.week?.workouts = [.mon: "w-marina-a", .wed: "w-marina-b", .fri: "w-marina-c"]
        m.week?.times[.wed] = "19:30"
        try tap(WeekSheet(model: m), T.commonSave)
        await until { m.sheet == nil && !m.busy }
        let shown = try texts(screen(m))
        let start = try day(shown, "Seg")
        #expect(Array(shown[start..<(start + 14)]) == ["Seg", "A", "Ter", "–", "Qua", "B", "Qui", "–", "Sex", "C", "Sáb", "–", "Dom", "–"])
        #expect(shown.contains("Próximo treino · amanhã 19:30 · B — Pernas e glúteos"))
    }

    @Test("[RF-SAU-TREINO-006] C02 Próximo treino na tela")
    func nextOfTheWeek() async throws {
        let m = await training(await World(), member: World.m)
        #expect(try texts(screen(m)).contains("Próximo treino · amanhã 18:00 · B — Pernas e glúteos"))
    }

    @Test("[RF-SAU-TREINO-006] C03 Folga na tela")
    func sundayOff() async throws {
        let shown = try texts(screen(await training(await World(), member: World.m)))
        let sunday = try day(shown, "DOM")
        #expect(shown[sunday + 1] == "Folga" && shown[sunday + 2] == "Domingo")
    }

    @Test("[RF-SAU-TREINO-006] C04 Sem lembrete ao salvar a semana pela tela")
    func noReminder() async throws {
        let w = await World()
        let m = await training(w, member: World.m)
        m.openWeek()
        m.week?.workouts[.sat] = "w-marina-a"
        m.week?.times[.sat] = "09:00"
        try tap(WeekSheet(model: m), T.commonSave)
        await until { m.sheet == nil && !m.busy }
        #expect(m.data?.day(at: 5)?.workout?.id == "w-marina-a")
        #expect(await w.alerts.updates.isEmpty)
        #expect(await w.alerts.permissionRequests == 0)
    }

    // MARK: RF-SAU-TREINO-010

    @Test("[RF-SAU-TREINO-010] Com o ciclo em 28 dias, a tela só oferece o que cabe (DIV-2176)")
    func fullCycle() async throws {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.model = .cycle(Array(repeating: .workout("w-push1"), count: PlanRules.maxPositions - 1))
        plan.lastDonePosition = nil
        _ = try await w.gateway.savePlan(plan)
        let m = await training(w)
        func sheet() throws -> [String] { try texts(NewWorkoutSheet(model: m, onChooseExercises: { _ in })) }
        #expect(try texts(screen(m)).contains(T.workoutsAddRest))
        m.openNewWorkout()
        #expect(try sheet().contains(T.workoutsUseExistingWorkout))
        m.sheet = nil
        try tap(screen(m), T.workoutsAddRest)
        await until { m.data?.days.count == PlanRules.maxPositions && !m.busy }
        let shown = try texts(screen(m))
        #expect(shown.contains(T.workoutsAddWorkout) && !shown.contains(T.workoutsAddRest))
        m.openNewWorkout()
        #expect(try sheet().contains(T.workoutsNewWorkoutPlanFull(PlanRules.maxPositions)))
        #expect(try !sheet().contains(T.workoutsUseExistingWorkout))
    }

    @Test("[RF-SAU-TREINO-010] C01 Plano por estrutura com folgas na tela")
    func cycle() async throws {
        let shown = try texts(screen(await training(await World())))
        #expect(shown.contains { $0.contains("Ciclo de 8 dias · 6 treinos, 2 folgas") })
        // Duration, number of exercises and how long ago, on a workout day.
        let first = try day(shown, "Empurrar 1")
        #expect(shown[first + 1].hasSuffix("cerca de 1 h 05 · 8 exercícios") && shown[first + 2] == "ontem")
        #expect(shown.filter { $0 == "Folga" }.count == 2)
    }

    /// The overview of a cycle built from a structure like "A B C folga".
    private func overview(of structure: String) async throws -> [String] {
        let w = await World()
        let ids = ["A": "w-push1", "B": "w-pull1", "C": "w-legs1", "D": "w-push2", "E": "w-pull2"]
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.model = .cycle(PlanRules.cycle(from: structure, workouts: ids, restWord: "folga"))
        plan.lastDonePosition = nil
        try await w.gateway.savePlan(plan)
        return try texts(screen(await training(w)))
    }

    @Test("[RF-SAU-TREINO-010] C02 Exemplos de estrutura na tela")
    func structure() async throws {
        let shown = try await overview(of: "A B C D folga A B C D folga")
        #expect(shown.contains { $0.contains("Ciclo de 10 dias · 8 treinos, 2 folgas") })
        #expect(shown.filter { $0 == "Folga" }.count == 2)
    }

    @Test("[RF-SAU-TREINO-010] C03 ciclo de 1 dia na tela (DIV-224)")
    func oneDayCycle() async throws {
        #expect(try await overview(of: "A").contains { $0.contains("Ciclo de 1 dia · 1 treino, 0 folgas") })
    }

    @Test("[RF-SAU-TREINO-010] C03 ciclo de <tamanho> dias na tela", arguments: planStructures)
    func cycleSize(structure: String, days: Int) async throws {
        #expect(try await overview(of: structure).filter { $0 == "DIA" }.count == days)
    }

    @Test("[RF-SAU-TREINO-010] C04 Próximo treino pula a folga na tela, e \"Iniciar treino\" abre o Dia 5")
    func skipsRest() async throws {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.lastDonePosition = 2
        try await w.gateway.savePlan(plan)
        let shown = try texts(screen(await training(w)))
        #expect(shown.contains("Folga sugerida entre treinos"))
        #expect(shown[try day(shown, "Empurrar 2") + 2] == "Próximo")
        #expect(shown.contains("Iniciar treino · Dia 5"))
    }

    @Test("[RF-SAU-TREINO-010] C05 Dias livres na tela")
    func freeDays() async throws {
        let w = await World()
        w.clock.advance(3 * 86_400)
        #expect(try texts(screen(await training(w))).contains("Iniciar treino · Dia 2"))
    }

    @Test("[RF-SAU-TREINO-010] C06 Volta ao início na tela")
    func backToTheStart() async throws {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.lastDonePosition = 6
        try await w.gateway.savePlan(plan)
        #expect(try texts(screen(await training(w))).contains("Iniciar treino · Dia 1"))
    }

    @Test("[RF-SAU-TREINO-010] C07 Reordenar o ciclo na tela, sem arrastar: a folga da posição 4 vai para a 2")
    func reorder() async throws {
        let w = await World()
        let m = await training(w)
        // "Mover para cima" exists from the second day on, so the fourth day has the third one.
        try tap(screen(m), T.workoutsMoveUp, at: 2)
        await until { !m.busy && m.data?.day(at: 2)?.isRest == true }
        try tap(screen(m), T.workoutsMoveUp, at: 1)
        await until { !m.busy && m.data?.day(at: 1)?.isRest == true }
        #expect(await w.gateway.planOf(World.g)?.cycle.map(\.workoutId) == ["w-push1", nil, "w-pull1", "w-legs1", "w-push2", "w-pull2", "w-legs2", nil])
        let shown = try texts(screen(m))
        #expect(shown[try day(shown, "Puxar 1") - 1] == "3")
        #expect(shown.contains("Iniciar treino · Dia 3"))
    }

    @Test("[RF-SAU-TREINO-010] C08 Trocar o modelo do plano na tela")
    func switchModel() async throws {
        let w = await World()
        let m = await training(w)
        m.openWeek()
        #expect(try texts(WeekSheet(model: m)).contains("Pernas 1"))
        try tap(WeekSheet(model: m), T.commonSave)
        await until { m.sheet == nil && !m.busy }
        #expect(m.data?.plan?.isCycle == false)
        #expect(m.data?.workouts.count == 6)
        #expect(try texts(screen(m)).contains { $0.hasPrefix("Por dia da semana") })
    }

    @Test("[RF-SAU-TREINO-010] C09 Criar plano de treino: vem \"Por estrutura\", e a explicação muda com o modelo")
    func createPlan() async throws {
        let m = await training(await World())
        m.sheet = .createPlan
        let shown = try texts(screen(m).createPlanDialog)
        #expect(shown.contains("Treinos e folgas numa sequência que você segue no seu ritmo, sem dia fixo."))
        var weekly = false
        let choice = PlanModelChoice(weekly: Binding(get: { weekly }, set: { weekly = $0 }))
        try tap(choice, "Por dia da semana")
        #expect(weekly)
        let after = try texts(PlanModelChoice(weekly: .constant(weekly)))
        #expect(after.contains("Cada treino num dia fixo da semana, com horário se quiser."))
        #expect(!after.contains("Treinos e folgas numa sequência que você segue no seu ritmo, sem dia fixo."))
    }

    // MARK: RF-SAU-TREINO-016

    @Test("[RF-SAU-TREINO-016] C01 Copiar para outro adulto na tela")
    func copyToAdult() async throws {
        let w = await World()
        let m = await training(w)
        m.sheet = .copy
        #expect(try texts(screen(m).copyDialog).contains("Marina"))
        try tap(screen(m).copyDialog, T.workoutsCopy)
        await until { m.flow.flash == .copied(member: "Marina") }
        let copy = try await w.workout(named: "Pernas 1", of: World.m)
        #expect(copy.copiedFrom == World.g && copy.lastSessionAt == nil)
    }

    @Test("[RF-SAU-TREINO-016] C02 Copiar para um dependente na tela: as cargas ficam em branco")
    func copyToDependent() async throws {
        let w = await World()
        let m = await training(w)
        m.tab = .day(2)
        m.sheet = .copyWorkout
        #expect(try texts(screen(m).copyDialog).contains { $0.contains(T.workoutsCopyBlankWeights) })
        await m.copyWorkout(to: try await w.member(World.t))
        await m.select(member: World.t)
        let copy = try #require(m.data?.workouts.first { $0.name == "Pernas 1" })
        #expect(copy.items.flatMap(\.sets).allSatisfy { $0.loadKg == nil })
        // Theo follows a plan, so the copy is a free workout: it is on "Planos de treino" (RF-SAU-TREINO-003 C08, DIV-2440).
        m.flow.push(.plans)
        let plans = PlansModel(training: m)
        await plans.refresh()
        #expect(try texts(PlansView(model: plans, onBack: {})).contains("Pernas 1"))
    }

    @Test("[RF-SAU-TREINO-016] C03 Cópia independente na tela")
    func copyStays() async throws {
        let w = await World()
        let m = await training(w)
        m.sheet = .copy
        try tap(screen(m).copyDialog, T.workoutsCopy)
        await until { m.flow.flash == .copied(member: "Marina") }
        await m.removeFromPlan(position: 2)
        await m.select(member: World.m)
        let shown = try texts(screen(m))
        #expect(shown.contains { $0.contains("6 treinos e 2 folgas · montado por Guilherme") })
        #expect(shown.contains("Pernas 1") && shown.filter { $0 == "DIA" }.count == 8)
    }

    @Test("[RF-SAU-TREINO-016] C04 Sem permissão na tela: quem é dependente só copia para si")
    func dependentCopies() async throws {
        let w = await World(viewer: World.lia, withLia: true)
        let own = try await w.uc.createWorkout(name: "Meu treino", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))],
                                               for: w.member(World.lia), viewer: w.viewer())
        _ = try await w.gateway.savePlan(WorkoutPlan(id: "p-lia", memberId: World.lia, name: "Meu plano", model: .cycle([.workout(own.id)])))
        let m = await training(w, member: World.lia)
        m.tab = .day(0)
        m.sheet = .copyWorkout
        // Over her own workout the dialog had nobody in it, and "Copiar" did nothing (DIV-2290).
        let shown = try texts(screen(m).copyDialog)
        #expect(shown.contains("Lia"))
        for name in ["Guilherme", "Marina", "Theo"] { #expect(!shown.contains(name), "\(name)") }
        try tap(screen(m).copyDialog, T.workoutsCopy)
        var copies = 1
        for _ in 0..<200 where copies < 2 {
            try await Task.sleep(for: .milliseconds(10))
            copies = try await w.gateway.workouts(memberId: World.lia).count
        }
        #expect(copies == 2)
    }

    // MARK: RF-SAU-TREINO-017

    @Test("[RF-SAU-TREINO-017] C01 Tirar do plano por estrutura pelo diálogo")
    func takeOut() async throws {
        let w = await World()
        let m = await training(w)
        m.tab = .day(2)
        m.askRemoveFromPlan()
        #expect(try texts(screen(m).planDialog).contains("Tirar “Pernas 1” do plano?"))
        try tap(screen(m).planDialog, T.workoutsRemoveFromPlan)
        await until { m.flow.flash == .removedFromPlan(workout: "Pernas 1") }
        #expect(try texts(screen(m)).contains { $0.contains("Ciclo de 7 dias · 5 treinos, 2 folgas") })
    }

    @Test("[RF-SAU-TREINO-017] C01 Tirar do plano por estrutura: o ciclo fica com 1 dia (DIV-224)")
    func takeOutLeavesOneDay() async throws {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.model = .cycle([.workout("w-push1"), .workout("w-pull1")])
        plan.lastDonePosition = nil
        try await w.gateway.savePlan(plan)
        let m = await training(w)
        m.tab = .day(0)
        m.askRemoveFromPlan()
        #expect(try texts(screen(m).planDialog).contains { $0.hasPrefix("O ciclo fica com 1 dia e os dias seguintes") })
    }

    @Test("[RF-SAU-TREINO-017] C03 Último treino do ciclo: o diálogo oferece arquivar o plano")
    func lastWorkout() async throws {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.model = .cycle([.workout("w-push1"), .rest])
        plan.lastDonePosition = nil
        try await w.gateway.savePlan(plan)
        let m = await training(w)
        m.tab = .day(0)
        m.askRemoveFromPlan()
        #expect(try texts(screen(m).planDialog).contains(T.workoutsPlanNeedsWorkoutBody))
        try tap(screen(m).planDialog, "Arquivar plano de treino")
        #expect(m.sheet == .archivePlan)
        try tap(screen(m).planDialog, T.workoutsArchive)
        await until { m.data?.plan == nil && !m.busy }
        #expect(try texts(screen(m)).contains("Sem plano de treino"))
    }
}
