import Foundation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-013, mocked layer (TRE-03): the superset marker in the day of Treinos over the in-memory gateway, read and
// tapped with ViewInspector on the Mac. The example workout already has one superset (leg extension + leg curl).
@MainActor @Suite(.serialized) struct RfSauTreino013ScreenTests {
    init() { T.portuguese = true }

    private func day3(_ w: World) async -> (TrainingView, TrainingModel) {
        let model = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        model.tab = .day(2)
        return (TrainingView(model: model, sectionNav: AnyView(EmptyView())), model)
    }

    private func markers(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }.filter { $0.hasPrefix("SUPERSET") }
    }

    private func tap(_ view: some View, _ label: String) throws {
        try view.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    @Test("[RF-SAU-TREINO-013] C01 Criar superset na tela")
    func create() async throws {
        let w = await World()
        let (view, model) = await day3(w)
        #expect(try markers(view).count == 1)
        let first = await w.workout("w-legs1").items[0]
        model.sheet = .actions(itemId: first.id)
        try tap(view, T.workoutsActionSuperset)
        await until { model.selectedDay?.workout?.items[0].supersetId != nil }
        let items = try #require(model.selectedDay?.workout?.items)
        #expect(items[0].supersetId != nil && items[0].supersetId == items[1].supersetId)
        #expect(try markers(view).count == 2, "the new pair shows the marker as well")
        #expect(await w.workout("w-legs1").items[0].supersetId == items[0].supersetId, "saved")
    }

    @Test("[RF-SAU-TREINO-013] C02 Desfazer superset na tela")
    func undo() async throws {
        let w = await World()
        let (view, model) = await day3(w)
        let before = await w.workout("w-legs1").items.map(\.id)
        try tap(view, T.workoutsUndoSuperset)
        await until { model.selectedDay?.workout?.items.allSatisfy { $0.supersetId == nil } == true }
        #expect(try markers(view).isEmpty)
        let after = await w.workout("w-legs1").items
        #expect(after.allSatisfy { $0.supersetId == nil })
        #expect(after.map(\.id) == before, "the exercises stay in the same order")
    }

    @Test("[RF-SAU-TREINO-013] C03 Descanso do superset na tela")
    func rest() async throws {
        let w = await World()
        let (view, _) = await day3(w)
        let group = await w.workout("w-legs1").items.filter { $0.supersetId != nil }
        #expect(group.count == 2)
        let marker = try #require(try markers(view).first)
        #expect(marker.contains(Fmt.clock(WorkoutRules.supersetRest(group))), "the rests added up, at the end of the pair")
    }
}
