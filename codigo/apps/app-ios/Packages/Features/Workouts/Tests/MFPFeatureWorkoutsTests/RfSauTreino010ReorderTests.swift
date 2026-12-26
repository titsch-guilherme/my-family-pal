import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-010 C07 (DIV-2115): the days of the cycle in another order. The gesture itself does not run in the
// inspector; what it calls when the finger lifts, and its accessibility actions, is `TrainingModel.moveDay`.
@MainActor @Suite(.serialized) struct RfSauTreino010ReorderTests {
    init() { T.portuguese = true }

    private func training(_ w: World) async -> TrainingModel {
        let model = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        return model
    }

    private func names(_ m: TrainingModel) -> [String] { m.data?.days.map { $0.workout?.name ?? "Folga" } ?? [] }

    @Test("[RF-SAU-TREINO-010] C07 Reordenar o ciclo: a folga da posição 4 vai para a 2, os dias são renumerados e as sessões não mudam")
    func restToSecond() async throws {
        let w = await World()
        let m = await training(w)
        let sessions = m.data?.workouts.map(\.lastSessionAt)
        await m.moveDay(from: 3, to: 1)
        #expect(names(m) == ["Empurrar 1", "Folga", "Puxar 1", "Pernas 1", "Empurrar 2", "Puxar 2", "Pernas 2", "Folga"])
        #expect(m.data?.days.map(\.position) == Array(0..<8))
        // The service has the same order, and the workouts keep their history.
        let saved = try await w.uc.overview(memberId: nil)
        #expect(saved.days.map { $0.workout?.name ?? "Folga" } == names(m))
        #expect(saved.workouts.map(\.lastSessionAt) == sessions)
        // Empurrar 1 was the last one done: Puxar 1 is still the next, now after the rest.
        #expect(saved.next?.workout?.name == "Puxar 1")
        #expect(saved.next?.position == 2)
    }

    @Test("[RF-SAU-TREINO-010] C07 O dia que estava aberto e o último dia feito acompanham o treino deles")
    func followsTheWorkout() {
        for day in 0..<5 {
            for from in 0..<5 {
                for to in 0..<5 {
                    var order = Array(0..<5)
                    order.insert(order.remove(at: from), at: to)
                    #expect(PlanRules.position(day, movingDay: from, to: to) == order.firstIndex(of: day))
                }
            }
        }
    }

    @Test("[RF-SAU-TREINO-010] C07 Dois dias movidos em seguida: a leitura atrasada não traz de volta a ordem de antes")
    func twoMovesWhileTheReadIsLate() async throws {
        let w = await World()
        let m = await training(w)
        let expected = ["Empurrar 1", "Folga", "Puxar 1", "Pernas 1", "Empurrar 2", "Puxar 2", "Pernas 2", "Folga"]
        // The read after each move still answers the order from before both.
        await w.gateway.lagPlanReads(2)
        await m.moveDay(from: 3, to: 2)
        await m.moveDay(from: 2, to: 1)
        #expect(names(m) == expected)
        // The reading side caught up.
        await m.refresh()
        #expect(names(m) == expected)
    }

    @Test("[RF-SAU-TREINO-010] C07 Sem conexão, a ordem volta ao que era e o app avisa")
    func notSaved() async throws {
        let w = await World()
        let m = await training(w)
        let before = names(m)
        await w.gateway.setOffline(true)
        await m.moveDay(from: 3, to: 1)
        #expect(names(m) == before)
        #expect(m.flow.flash == .notSaved)
    }

    @Test("[RF-SAU-TREINO-010] C07 Num plano semanal os dias ficam onde estão")
    func weekStays() async throws {
        let w = await World()
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.m))
        await m.refresh()
        let before = names(m)
        await m.moveDay(from: 0, to: 2)
        #expect(names(m) == before)
        #expect(m.data?.plan?.isCycle == false)
    }
}
