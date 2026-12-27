import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-011, mocked layer: the sets sheet and the line of the exercise in the day, over the in-memory gateway, typed,
// tapped and read with ViewInspector on the Mac.
@MainActor @Suite(.serialized) struct RfSauTreino011ScreenTests {
    init() { T.portuguese = true }

    private func legs(_ w: World) async -> TrainingModel {
        let model = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        model.tab = .day(2)
        return model
    }

    private func day(_ model: TrainingModel) throws -> [String] {
        try TrainingView(model: model, sectionNav: AnyView(EmptyView())).inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func type(_ text: String, in label: String, _ sheet: SetsSheet) throws {
        try sheet.inspect().find(ViewType.TextField.self, where: { try $0.accessibilityLabel().string() == label }).setInput(text)
    }

    private func done(_ sheet: SetsSheet) throws {
        try sheet.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == T.commonDone }
        }).tap()
    }

    private func until(_ ready: () async -> Bool) async {
        for _ in 0..<200 where await !ready() { try? await Task.sleep(for: .milliseconds(5)) }
    }

    @Test("[RF-SAU-TREINO-011] C01 Séries diferentes na tela")
    func differentSets() async throws {
        let w = await World()
        let model = await legs(w)
        let press = try #require(model.selectedDay?.workout?.items[1])
        let sheet = SetsSheet(item: press, model: model, draft: SetsDraft(press))
        for (i, reps) in ["13", "9", "11"].enumerated() {
            try type(reps, in: T.healthRepsOfSet(i + 1), sheet)
            try type("40", in: T.healthWeightOfSet(i + 1), sheet)
        }
        try done(sheet)
        await until { await w.workout("w-legs1").items[1].sets.first?.reps == 13 }
        #expect(await w.workout("w-legs1").items[1].sets == [13, 9, 11].map { SetTarget(reps: $0, loadKg: 40) })
        #expect(try day(model).contains { $0.contains("3 × 13, 9, 11") })
    }

    @Test("[RF-SAU-TREINO-011] C02 Séries iguais na tela")
    func sameSets() async throws {
        let model = await legs(await World())
        #expect(try day(model).contains { $0.contains("3 × 12 · 150 kg") })
    }

    @Test("[RF-SAU-TREINO-011] C03 Ajuste em lote na tela")
    func applyForward() async throws {
        let w = await World()
        let model = await legs(w)
        let press = try #require(model.selectedDay?.workout?.items[1])
        let draft = SetsDraft(press)
        let sheet = SetsSheet(item: press, model: model, draft: draft)
        try type("140", in: T.healthWeightOfSet(1), sheet)
        try sheet.inspect().find(MfpCheckbox.self).find(ViewType.Toggle.self).tap()
        #expect(draft.applyForward)
        try done(sheet)
        await until { await w.workout("w-legs1").items[1].sets.first?.loadKg == 140 }
        #expect(await w.workout("w-legs1").items[1].sets == Array(repeating: SetTarget(reps: 12, loadKg: 140), count: 3))
    }

    @Test("[RF-SAU-TREINO-011] C01 Séries diferentes na tela: um tempo que não se lê não é gravado, e a folha diz (DIV-2300)")
    func unreadableTime() async throws {
        let w = await World()
        let model = await legs(w)
        var plank = try #require(model.selectedDay?.workout?.items[1])
        plank.exercise = ex("plank")
        plank.sets = [SetTarget(durationSeconds: 45)]
        let before = await w.workout("w-legs1")
        let sheet = SetsSheet(item: plank, model: model, draft: SetsDraft(plank))
        func warned() throws -> Bool { try sheet.inspect().findAll(ViewType.Text.self).contains { (try? $0.string()) == T.sessionTimeInvalid } }
        #expect(try !warned())
        try type("1:75", in: T.sessionTimeOfSet(1), sheet)
        try done(sheet)
        #expect(try warned())
        try? await Task.sleep(for: .milliseconds(50))
        #expect(await w.workout("w-legs1") == before)
        try type("1:15", in: T.sessionTimeOfSet(1), sheet)
        try done(sheet)
        #expect(try !warned())
        await until { await w.workout("w-legs1").items[1].sets.first?.durationSeconds == 75 }
        #expect(await w.workout("w-legs1").items[1].sets == [SetTarget(durationSeconds: 75)])
    }
}
