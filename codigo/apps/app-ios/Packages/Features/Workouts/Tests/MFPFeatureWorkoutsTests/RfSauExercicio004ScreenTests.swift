import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-004, mocked layer (DEC-261, DEC-291): a family exercise changed, copied and deleted on its screen, over
// the in-memory gateway and tapped with ViewInspector on the Mac. The rule alone is in RfSauExercicio004Tests.
@MainActor @Suite(.serialized) struct RfSauExercicio004ScreenTests {
    init() { T.portuguese = true }

    private let family = "fam-inverted-row"

    private func model(_ w: World, _ id: String) async -> ExerciseModel {
        let m = ExerciseModel(exerciseId: id, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        return m
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func tap(_ view: some View, _ label: String) throws {
        try view.inspect().find(ViewType.Button.self, where: { button in
            (try? button.accessibilityLabel().string()) == label || button.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    /// Puts the family exercise in the first workouts given.
    private func use(_ w: World, in ids: [String]) async throws {
        for id in ids {
            var workout = await w.workout(id)
            workout.items.append(WorkoutRules.newItem(id: "inv-\(id)", exercise: ex(family)))
            try await w.uc.updateWorkout(workout, member: w.member(World.g), viewer: w.viewer())
        }
    }

    @Test("[RF-SAU-EXERCICIO-004] C01 Editar na tela")
    func edit() async throws {
        let w = await World()
        try await use(w, in: ["w-legs1"])
        let m = await model(w, family)
        var changed: Exercise?
        let view = ExerciseView(model: m, history: false, onBack: {}, onChanged: { changed = $0 })
        try tap(view, "Editar")
        #expect(try texts(view).contains("Editar exercício"))
        // The form opens with what the exercise has today.
        let field = try view.inspect().find(ViewType.TextField.self)
        #expect(try field.input() == "Remada invertida na mesa")
        #expect(m.draft.primary == [.back])
        try field.setInput("Remada invertida na varanda")
        try tap(view, "Salvar")
        await until { changed != nil }
        #expect(m.form == nil)
        #expect(try texts(view).contains("Remada invertida na varanda"))
        #expect(await w.workout("w-legs1").items.last?.exercise.name(.ptBR) == "Remada invertida na varanda")
    }

    @Test("[RF-SAU-EXERCICIO-004] C01 Editar: o serviço não responde, e o formulário continua aberto com o que foi digitado")
    func editFails() async throws {
        let w = await World()
        let m = await model(w, family)
        m.open(.edit)
        m.draft.name = "Outro nome"
        await w.gateway.setOffline(true)
        #expect(await m.save() == nil)
        #expect(m.form == .edit && m.draft.name == "Outro nome" && !m.busy)
    }

    @Test("[RF-SAU-EXERCICIO-004] C02 Excluir em uso na tela")
    func deleteInUse() async throws {
        let w = await World()
        try await use(w, in: ["w-legs1", "w-pull1"])
        let m = await model(w, family)
        var gone = false
        let view = ExerciseView(model: m, history: false, onBack: {}, onDeleted: { gone = true })
        try tap(view, "Excluir")
        await until { m.deleting != nil }
        #expect(m.deleting == 2)
        // MfpParagraph breaks the lines by itself: the body is checked by its words.
        let shown = try texts(view.deleteDialog)
        #expect(shown.contains("Excluir “Remada invertida na mesa”?"))
        #expect(T.exercisesDeleteBody(2) == "Ele sai de 2 treinos. As sessões já registradas ficam.")
        try tap(view.deleteDialog, "Excluir")
        await until { gone }
        #expect(gone)
        #expect(!(await w.workout("w-legs1").items.contains { $0.exercise.id == family }))
        #expect(!(try await w.gateway.exercises().contains { $0.id == family }))
    }

    @Test("[RF-SAU-EXERCICIO-004] C02 Excluir em uso: sem a contagem, a confirmação não abre")
    func deleteWithoutTheCount() async throws {
        let w = await World()
        let m = await model(w, family)
        await w.gateway.setOffline(true)
        #expect(await m.askDelete() == false)
        #expect(m.deleting == nil)
        await w.gateway.setOffline(false)
        #expect(await m.askDelete())
        #expect(m.deleting == 0)
    }

    @Test("[RF-SAU-EXERCICIO-004] C03 Exercício base não é editável na tela; a cópia abre no formulário")
    func baseIsCopied() async throws {
        let w = await World()
        let m = await model(w, "barbell-bench-press")
        var created: Exercise?
        let view = ExerciseView(model: m, history: false, onBack: {}, onCreated: { created = $0 })
        #expect(throws: (any Error).self) { try tap(view, "Editar") }
        #expect(throws: (any Error).self) { try tap(view, "Excluir") }
        try tap(view, "Duplicar como exercício da família")
        #expect(try texts(view).contains("Novo exercício da família"))
        // Nothing is created before the person saves.
        #expect(try await w.gateway.exercises().count == FakeWorkoutsGateway.exercises.count)
        try tap(view, "Salvar")
        await until { created != nil }
        let copy = try #require(created), base = ex("barbell-bench-press")
        #expect(copy.isFamily && copy.id != base.id)
        #expect(copy.name(.ptBR) == base.name(.ptBR) && copy.primary == base.primary && copy.secondary == base.secondary)
        #expect(copy.steps(.ptBR) == base.steps(.ptBR))
    }

    @Test("[RF-SAU-EXERCICIO-004] C03 dependente com conta só edita o que criou")
    func dependentCannotEdit() async throws {
        let w = await World(viewer: World.lia, withLia: true)
        let m = ExerciseModel(exerciseId: family, useCases: w.uc, flow: WorkoutsFlow(memberId: World.lia))
        await m.refresh()
        #expect(m.state.value != nil && !m.canEdit)
    }

    @Test("[RF-SAU-EXERCICIO-004] C02 o exercício excluído sai dos escolhidos e da lista da biblioteca")
    func libraryForgets() async throws {
        let w = await World()
        let library = LibraryModel(purpose: .addToDay(position: 2), useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await library.refresh()
        library.pick(ex(family))
        #expect(library.rows.first?.id == family)
        library.forget(family)
        #expect(library.selected.isEmpty && !library.rows.contains { $0.id == family })
    }
}
