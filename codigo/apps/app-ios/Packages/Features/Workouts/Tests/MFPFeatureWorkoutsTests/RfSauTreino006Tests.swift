import Foundation
import Testing
@testable import MFPFeatureWorkouts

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
