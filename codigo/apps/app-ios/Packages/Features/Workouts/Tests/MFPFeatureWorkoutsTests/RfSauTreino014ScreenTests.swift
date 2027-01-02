import Foundation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-014, mocked layer (DEC-261, DEC-291): the Treinos screen over the in-memory gateway, read and tapped with
// ViewInspector on the Mac, the way a person swaps an exercise. The rule alone is in RfSauTreino014Tests.
@MainActor @Suite(.serialized) struct RfSauTreino014ScreenTests {
    init() { T.portuguese = true }

    private final class Opened { var purposes: [LibraryPurpose] = [] }
    private let opened = Opened()

    /// Day 3 (Pernas 1) with the actions of the leg press open.
    private func actions(_ w: World) async -> (TrainingView, TrainingModel, WorkoutItem) {
        let flow = WorkoutsFlow(memberId: World.g)
        let model = TrainingModel(useCases: w.uc, flow: flow)
        await model.refresh()
        model.tab = .day(2)
        let item = await w.workout("w-legs1").items[1]
        model.sheet = .actions(itemId: item.id)
        let opened = opened
        return (TrainingView(model: model, sectionNav: AnyView(EmptyView()), onOpenLibrary: { opened.purposes.append($0) }), model, item)
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func tap(_ view: some View, _ label: String) throws {
        try view.inspect().find(ViewType.Button.self, where: { button in
            button.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    /// The taps start a task in the view: waits for its effect.
    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    private func isSwap(_ m: TrainingModel) -> Bool { if case .swap? = m.sheet { true } else { false } }

    @Test("[RF-SAU-TREINO-014] C01 Sugestões de troca na tela")
    func suggestions() async throws {
        let w = await World()
        let (view, model, item) = await actions(w)
        try tap(view, "Trocar por outro")
        await until { isSwap(model) }

        let inDay = Set(await w.workout("w-legs1").items.map(\.exercise.id))
        let expected = Array(try await w.uc.swapSuggestions(for: item.exercise, excluding: inDay, language: .ptBR).prefix(3))
        #expect(expected.count == 3)
        #expect(expected.allSatisfy { !inDay.contains($0.id) })
        let all = try texts(view)
        #expect(all.contains("Trocar \(item.exercise.name(.ptBR))"))
        #expect(all.contains { $0.lowercased().hasPrefix("mesmos músculos · ") })
        // The suggestions of the rule, in its order. The inspector reads both versions of the sheet's content (the one that
        // fits and the one that scrolls); the screen shows one of them.
        let names = expected.map { $0.name(.ptBR) }
        let shown = all.filter(names.contains)
        #expect(stride(from: 0, to: shown.count, by: 3).allSatisfy { Array(shown[$0...].prefix(3)) == names } && !shown.isEmpty)

        try tap(view, "Buscar outro exercício")
        guard case .swap(_, let itemId, let exerciseId, _)? = opened.purposes.first else { Issue.record("the library did not open to swap"); return }
        #expect(itemId == item.id)
        #expect(exerciseId == item.exercise.id)
    }

    @Test("[RF-SAU-TREINO-014] C02 Troca mantém as séries na tela")
    func keepsSets() async throws {
        let w = await World()
        let (view, model, item) = await actions(w)
        try tap(view, "Trocar por outro")
        await until { isSwap(model) }
        guard case .swap(_, let list)? = model.sheet else { Issue.record("the swap sheet did not open"); return }
        let choice = try #require(list.prefix(3).first { $0.equipment != item.exercise.equipment })

        try tap(view, choice.name(.ptBR))
        await until { await w.workout("w-legs1").items[1].exercise.id == choice.id }

        let after = await w.workout("w-legs1").items[1]
        #expect(after.exercise.id == choice.id)
        #expect(after.sets.map(\.reps) == item.sets.map(\.reps))
        #expect(after.sets.allSatisfy { $0.loadKg == nil }, "blank target weight: the equipment changed")
        #expect(after.restSeconds == item.restSeconds)
        // The sheet closed and the day shows the new exercise.
        await until { model.item(item.id)?.exercise.id == choice.id }
        #expect(model.sheet == nil)
        // The view redraws after the model changes: wait for it, or a loaded machine reads the old day.
        await until { (try? texts(view).contains(choice.name(.ptBR))) == true }
        #expect(try texts(view).contains(choice.name(.ptBR)))
    }

    @Test("[RF-SAU-TREINO-014] C03 Buscar um exercício que o treino já tem: aparece com \"Já está no treino\", sem poder escolher")
    func alreadyInTheWorkout() async throws {
        let w = await World()
        let items = await w.workout("w-pull1").items
        let current = items[0].exercise, other = items[2].exercise
        let model = LibraryModel(purpose: .swap(position: 1, itemId: items[0].id, exerciseId: current.id, inWorkout: items.map(\.exercise.id)),
                                 useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        func buttons(_ name: String) throws -> [InspectableView<ViewType.Button>] {
            try view.inspect().findAll(ViewType.Button.self).filter { b in b.findAll(ViewType.Text.self).contains { (try? $0.string()) == name } }
        }
        // Nothing typed, or only a space: the workout's own stay out.
        for nothing in ["", " "] {
            model.query = nothing
            await model.refresh()
            #expect(!model.results.isEmpty && !model.results.contains { model.inWorkout.contains($0.id) })
        }
        for e in [current, other] {
            model.query = e.name(Fmt.language)
            await model.refresh()
            let row = try buttons(e.name(Fmt.language))
            #expect(row.count == 1 && row[0].isDisabled())
            #expect(row.first?.findAll(ViewType.Text.self).compactMap { try? $0.string() } == [e.name(Fmt.language), "Já está no treino"])
        }
    }

    @Test("[RF-SAU-TREINO-014] C03 o primeiro resultado já está no treino: a marca e \"Trocar\" vão para o primeiro livre")
    func swapsToTheFirstFreeOne() async throws {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.g)
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.refresh()
        let items = await w.workout("w-pull1").items
        let model = LibraryModel(purpose: .swap(position: 1, itemId: items[0].id, exerciseId: items[0].exercise.id, inWorkout: items.map(\.exercise.id)),
                                 useCases: w.uc, flow: flow)
        model.query = "puxada"
        await model.refresh()
        let first = try #require(model.results.first)
        #expect(model.inWorkout.contains(first.id), "the case needs a search whose first result is in the workout")
        let free = try #require(model.results.first { !model.inWorkout.contains($0.id) })
        var done = false
        let view = LibraryView(model: model, training: training, onBack: {}, onOpen: { _ in }, onDone: { done = true })

        // The marked radio is the only one with the dot inside the ring.
        let radios = try view.inspect().findAll(ViewType.Button.self).filter { b in
            (try? b.accessibilityLabel().string()).map { l in model.results.contains { $0.name(Fmt.language) == l } } == true
        }
        #expect(radios.count == model.results.filter { !model.inWorkout.contains($0.id) }.count)
        let shapes = radios.map { $0.findAll(ViewType.Shape.self).count }
        let marked = zip(radios, shapes).filter { $0.1 == shapes.max() }.compactMap { try? $0.0.accessibilityLabel().string() }
        #expect(marked == [free.name(Fmt.language)])

        try tap(view, "Trocar")
        await until { done }
        #expect(await w.workout("w-pull1").items[0].exercise.id == free.id)
    }
}
