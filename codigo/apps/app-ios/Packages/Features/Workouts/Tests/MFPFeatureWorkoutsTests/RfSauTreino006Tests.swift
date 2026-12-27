import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

@Suite struct RfSauTreino006Tests {
    static let days = PlanRules.weekly([.mon: "A", .wed: "B", .fri: "C"], times: [.wed: "18:00"])

    @Test("[RF-SAU-TREINO-006] C01 Montar o plano")
    func buildPlan() {
        let strip = Weekday.allCases.map { Self.days[$0]?.workoutId ?? "–" }
        #expect(strip == ["A", "–", "B", "–", "C", "–", "–"])
    }

    @Test("[RF-SAU-TREINO-006] C02 Próximo treino")
    func nextWorkout() throws {
        // Hoje é terça, 8 de dezembro de 2026; B na quarta às 18:00.
        let cal = FakeWorkoutsGateway.calendar
        #expect(cal.component(.weekday, from: FakeWorkoutsGateway.now) == 3)
        let next = try #require(PlanRules.nextWeekly(Self.days, now: FakeWorkoutsGateway.now, calendar: cal))
        #expect(next.weekday == .wed)
        #expect(next.slot.workoutId == "B")
        #expect(next.date == at(12, 9, 18, 0))
    }

    @Test("[RF-SAU-TREINO-006] C03 Folga")
    func restDay() {
        #expect(Self.days[.sun]?.workoutId == nil)
        #expect(Self.days[.tue]?.workoutId == nil)
    }

    @Test("[RF-SAU-TREINO-006] C04 Sem lembrete")
    func noReminder() async throws {
        let w = await World()
        let plan = WorkoutPlan(id: "p-week", memberId: World.g, name: "Semana", model: .weekly(Self.days))
        try await w.uc.savePlan(plan, member: w.member(World.g), viewer: w.viewer())
        #expect(await w.alerts.permissionRequests == 0)
        #expect(await w.alerts.updates.isEmpty)
    }
}

@Suite struct RfSauTreino006PlanTests {
    @Test("[RF-SAU-TREINO-006] C05 Plano semanal na visão geral")
    func weeklyOverview() async throws {
        let w = await World()
        let d = try await w.uc.overview(memberId: World.m, calendar: FakeWorkoutsGateway.calendar)
        #expect(d.plan?.name == "Semana ABC")
        #expect(d.days.map(\.weekday) == Weekday.allCases)
        #expect(d.days.map { $0.workout?.name.prefix(1) ?? "–" } == ["A", "–", "B", "–", "C", "–", "–"])
        // Hoje é terça: o próximo é B, amanhã às 18:00.
        #expect(d.next?.weekday == .wed && d.next?.time == "18:00" && d.next?.inDays == 1)
        #expect(d.others.isEmpty)
    }

    @Test("[RF-SAU-TREINO-006] C06 Criar plano")
    @MainActor func createPlan() async throws {
        let w = await World(seed: .empty)
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        // A plan needs a workout: without any, the first one is made before the plan is saved (RF-SAU-TREINO-010 C09).
        await m.createPlan(name: "  Semana nova ", weekly: true)
        #expect(await w.gateway.planOf(World.g) == nil)
        let draft = try #require(m.chooseExercises())
        #expect(draft == NewWorkoutDraft(name: "Treino A", placement: .weekday(.tue), newPlan: "Semana nova"))
        let library = LibraryModel(purpose: .newWorkout(draft), useCases: w.uc, flow: m.flow)
        library.toggle("push-up")
        #expect(await library.createWorkout(in: m))
        let plan = try #require(await w.gateway.planOf(World.g))
        #expect(plan.name == "Semana nova" && !plan.isCycle)
        #expect(m.data?.day(at: 1)?.workout?.name == "Treino A")
    }

    @Test("[RF-SAU-TREINO-016] C04 Copiar de alguém da família")
    @MainActor func copyFrom() async throws {
        let w = await World()
        await w.gateway.clear(memberId: World.g)
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        await m.openCopyFrom()
        guard case .copyFrom(let sources)? = m.sheet else { Issue.record("sem folha"); return }
        #expect(sources.map(\.plan.name) == ["Semana ABC", "Corpo todo"])
        await m.copy(from: sources[0])
        #expect(await w.gateway.planOf(World.g)?.name == "Semana ABC")
    }
}
