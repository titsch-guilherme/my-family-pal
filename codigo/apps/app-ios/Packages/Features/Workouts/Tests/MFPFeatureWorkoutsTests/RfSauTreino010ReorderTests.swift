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

    /// Starts a change and waits until it is asked, so the next one is made after it.
    private func ask(_ change: @escaping @MainActor () async -> Void) async -> Task<Void, Never> {
        let task = Task { await change() }
        for _ in 0..<20 { await Task.yield() }
        return task
    }

    /// Holds the first change on its way until the others are asked.
    private func overlapping(_ w: World, _ changes: [@MainActor () async -> Void]) async {
        await w.gateway.holdPlans()
        var tasks: [Task<Void, Never>] = []
        for (i, change) in changes.enumerated() {
            tasks.append(await ask(change))
            if i == 0 { while await w.gateway.plansOnTheWay == 0 { await Task.yield() } }
        }
        await w.gateway.releasePlans()
        for t in tasks { await t.value }
    }

    @Test("[RF-SAU-TREINO-010] C07 Mudanças feitas enquanto outra é gravada valem todas (DIV-2151)")
    func changesWhileSaving() async throws {
        let w = await World()
        let m = await training(w)
        // A folga vai para a 2, o plano ganha uma folga no fim e, sem esperar, o Puxar 1 volta para a 2.
        await overlapping(w, [{ await m.moveDay(from: 3, to: 1) }, { await m.addRest() }, { await m.moveDay(from: 2, to: 1) }])
        let expected = ["Empurrar 1", "Puxar 1", "Folga", "Pernas 1", "Empurrar 2", "Puxar 2", "Pernas 2", "Folga", "Folga"]
        #expect(names(m) == expected)
        #expect(try await w.uc.overview(memberId: nil).days.map { $0.workout?.name ?? "Folga" } == expected)
        #expect(m.flow.flash == nil && !m.busy)
    }

    @Test("[RF-SAU-TREINO-017] C01 \"Tirar do plano\" durante outra mudança tira o treino escolhido, não o dia que ficou no lugar (DIV-2151)")
    func removeWhileMoving() async throws {
        let w = await World()
        let m = await training(w)
        let push2 = try #require(m.data?.days.firstIndex { $0.workout?.name == "Empurrar 2" })
        await overlapping(w, [{ await m.addRest() }, { await m.moveDay(from: push2, to: 0) }, { await m.removeFromPlan(position: 0) }])
        #expect(names(m) == ["Empurrar 1", "Puxar 1", "Pernas 1", "Folga", "Puxar 2", "Pernas 2", "Folga", "Folga"])
    }

    @Test("[RF-SAU-TREINO-010] C07 Duas mudanças sem conexão voltam à última ordem guardada (DIV-2151)")
    func notSavedInARow() async throws {
        let w = await World()
        let m = await training(w)
        let before = names(m)
        await w.gateway.holdPlans()
        let first = await ask { await m.moveDay(from: 3, to: 1) }
        let second = await ask { await m.moveDay(from: 0, to: 2) }
        await w.gateway.setOffline(true)
        await w.gateway.releasePlans()
        await first.value
        await second.value
        #expect(names(m) == before)
        #expect(m.flow.flash == .notSaved && !m.busy)
    }

    @Test("[RF-SAU-TREINO-011] C01 \"Desfazer\" traz o exercício de volta sem perder o nome mudado depois (DIV-2151)")
    func undoKeepsLaterChanges() async throws {
        let w = await World()
        let m = await training(w)
        m.tab = .day(2)
        let legs = try #require(m.selectedDay?.workout)
        await m.remove(itemId: legs.items[1].id)
        #expect(await m.rename(workoutId: legs.id, to: "Pernas pesado"))
        await m.undoRemove()
        let saved = try #require(await w.gateway.workout(legs.id))
        #expect(saved.items == legs.items && saved.name == "Pernas pesado")
    }
}
