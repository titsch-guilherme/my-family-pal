import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-002, -004, -005 and -011, mocked layer (DEC-261, DEC-291): a workout seen, changed and deleted on the plan
// screen, over the in-memory gateway and tapped with ViewInspector on the Mac. The rules alone are in RfSauTreino00NTests.
@MainActor @Suite(.serialized) struct RfSauTreinoEditScreenTests {
    init() { T.portuguese = true }

    private func model(_ w: World, on workout: String) async throws -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(try #require(m.data?.days.first { $0.workout?.id == workout }?.position))
        return m
    }

    private func screen(_ m: TrainingModel) -> TrainingView { TrainingView(model: m, sectionNav: AnyView(EmptyView())) }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func tap(_ view: some View, _ label: String) throws {
        try view.inspect().find(ViewType.Button.self, where: { button in
            (try? button.accessibilityLabel().string()) == label || button.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    private func type(_ text: String, in label: String, of view: some View) throws {
        try view.inspect().find(ViewType.TextField.self, where: { (try? $0.accessibilityLabel().string()) == label }).setInput(text)
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    /// The line under the name of an exercise, as the day shows it.
    private func target(of name: String, on m: TrainingModel) throws -> String? {
        let shown = try texts(screen(m))
        return shown.lastIndex(of: name).flatMap { shown.indices.contains($0 + 1) ? shown[$0 + 1] : nil }
    }

    @Test("[RF-SAU-TREINO-002] C01 Detalhe na tela")
    func detail() async throws {
        let m = try await model(await World(), on: "w-legs1")
        let shown = try texts(screen(m))
        let names = try #require(m.selectedDay?.workout?.items.map { $0.exercise.name(.ptBR) })
        // In the order of the workout, each with sets × repetitions and the weight, when there is one.
        let places = names.compactMap { shown.lastIndex(of: $0) }
        #expect(places.count == 7 && places == places.sorted())
        #expect(try target(of: names[1], on: m) == "3 × 12 · 150 kg")
        #expect(try target(of: names[5], on: m) == "3 × 15")
        #expect(shown.contains("Iniciar este treino"))
        try tap(screen(m), "Ações do treino")
        #expect(try texts(screen(m)).contains("Editar treino"))
    }

    @Test("[RF-SAU-TREINO-004] C01 Atualizar carga na tela")
    func updateLoad() async throws {
        let w = await World()
        let before = try await w.gateway.history(memberId: World.g, exerciseId: "barbell-bench-press")
        let m = try await model(w, on: "w-push2")
        let press = try #require(m.selectedDay?.workout?.items.first { $0.exercise.id == "barbell-bench-press" })
        m.sheet = .sets(itemId: press.id)
        let sheet = SetsSheet(item: press, model: m)
        for set in 1...3 { try type("62,5", in: T.healthWeightOfSet(set), of: sheet) }
        try tap(sheet, "Pronto")
        await until { m.selectedDay?.workout?.items.first { $0.id == press.id }?.sets.first?.loadKg == 62.5 }
        #expect(m.sheet == nil)
        #expect(try target(of: press.exercise.name(.ptBR), on: m) == "3 × 8 · 62,5 kg")
        // The sessions already logged do not change.
        #expect(try await w.gateway.history(memberId: World.g, exerciseId: "barbell-bench-press") == before)
    }

    @Test("[RF-SAU-TREINO-005] C01 Exclusão na tela")
    func delete() async throws {
        let w = await World()
        let history = try await w.gateway.history(memberId: World.g, exerciseId: "dumbbell-pullover")
        let m = try await model(w, on: "w-pull1")
        try tap(screen(m), "Ações do treino")
        try tap(screen(m), "Excluir treino")
        #expect(m.sheet == .deleteWorkout)
        #expect(await w.gateway.workout("w-pull1") != nil, "nothing is deleted before the person confirms")
        try tap(screen(m), "Excluir")
        await until { await w.gateway.workout("w-pull1") == nil && m.tab == .overview }
        #expect(m.sheet == nil)
        #expect(m.data?.days.contains { $0.workout?.id == "w-pull1" } == false)
        #expect(try !texts(screen(m)).contains("Puxar 1"))
        #expect(try await w.gateway.history(memberId: World.g, exerciseId: "dumbbell-pullover") == history)
    }

    @Test("[RF-SAU-TREINO-011] C01 Séries diferentes na tela")
    func differentSets() async throws {
        let m = try await model(await World(), on: "w-pull1")
        let row = try #require(m.selectedDay?.workout?.items.first { $0.exercise.id == "barbell-bent-over-row" })
        let sheet = SetsSheet(item: row, model: m)
        try tap(sheet, "Adicionar série")
        for (set, reps) in ["13", "9", "11", "11"].enumerated() { try type(reps, in: T.healthRepsOfSet(set + 1), of: sheet) }
        try tap(sheet, "Pronto")
        await until { m.selectedDay?.workout?.items.first { $0.id == row.id }?.sets.count == 4 }
        #expect(try target(of: row.exercise.name(.ptBR), on: m) == "4 × 13, 9, 11, 11 · 40 kg")
    }

    @Test("[RF-SAU-TREINO-011] C02 Séries iguais na tela")
    func sameSets() async throws {
        let m = try await model(await World(), on: "w-pull1")
        let pullover = try #require(m.selectedDay?.workout?.items.first { $0.exercise.id == "dumbbell-pullover" })
        #expect(try target(of: pullover.exercise.name(.ptBR), on: m) == "3 × 12 · 14 kg")
    }

    @Test("[RF-SAU-TREINO-011] C03 Ajuste em lote na tela")
    func applyForward() async throws {
        let m = try await model(await World(), on: "w-legs1")
        let squat = try #require(m.selectedDay?.workout?.items.first { $0.exercise.id == "back-squat" })
        let sheet = SetsSheet(item: squat, model: m)
        try type("65", in: T.healthWeightOfSet(1), of: sheet)
        try sheet.inspect().find(ViewType.Toggle.self).tap()
        try tap(sheet, "Pronto")
        await until { m.selectedDay?.workout?.items.first { $0.id == squat.id }?.sets.first?.loadKg == 65 }
        #expect(m.selectedDay?.workout?.items.first { $0.id == squat.id }?.sets.map(\.loadKg) == [65, 65, 65, 65])
        #expect(try target(of: squat.exercise.name(.ptBR), on: m) == "4 × 10, 8, 8, 6 · 65 kg")
    }

    @Test("[RF-SAU-TREINO-011] C01 A última série sai mesmo com o campo dela em uso")
    func removesTheSetBeingEdited() async throws {
        let w = await World()
        let item = try #require(await w.workout("w-legs1").items.first { $0.sets.count > 1 })
        let draft = SetsDraft(item)
        let last = item.sets.count - 1
        let load = draft.cell(\.loads, last), reps = draft.cell(\.reps, last)
        reps.wrappedValue = "7"
        #expect(draft.reps[last] == "7")
        draft.removeSet(last)
        // The field still on its way out reads and writes once more.
        reps.wrappedValue = "9"
        #expect(load.wrappedValue.isEmpty && reps.wrappedValue.isEmpty)
        #expect(draft.sets == Array(item.sets.dropLast()))
        draft.removeSet(last)
        #expect(draft.loads.count == last && draft.reps.count == last)
    }
}
