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
        #expect(await m.save() == .failed)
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

    @Test("[RF-SAU-EXERCICIO-004] C03 Dependente com conta só edita o que criou, e não exclui")
    func dependentCannotEdit() async throws {
        let w = await World(viewer: World.lia, withLia: true)
        let m = ExerciseModel(exerciseId: family, useCases: w.uc, flow: WorkoutsFlow(memberId: World.lia))
        await m.refresh()
        #expect(m.state.value != nil && !m.canEdit && !m.canDelete)
        m.open(.edit)
        #expect(m.form == nil)
        // The list does not say who created it: it comes from the exercise itself.
        var own = ex(family)
        own.createdBy = World.lia
        try await w.gateway.updateCustomExercise(own)
        await m.refresh()
        let view = ExerciseView(model: m, history: false, onBack: {})
        #expect(m.canEdit && !m.canDelete)
        #expect(throws: (any Error).self) { try tap(view, "Excluir") }
        try tap(view, "Editar")
        #expect(m.form == .edit)
    }

    @Test("[RF-SAU-EXERCICIO-004] C02 O exercício mudado ou excluído na página dele muda ou sai dos escolhidos e da lista da biblioteca")
    func libraryForgets() async throws {
        let w = await World()
        let library = LibraryModel(purpose: .addToDay(position: 2), useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await library.refresh()
        library.pick(ex(family))
        #expect(library.picked.first?.id == family)
        var renamed = ex(family)
        renamed.names = .init("Remada na varanda")
        library.changed(renamed)
        #expect(library.picked.first?.name(.ptBR) == "Remada na varanda")
        library.forget(family)
        #expect(library.selected.isEmpty && library.picked.isEmpty && !library.results.contains { $0.id == family })
    }

    @Test("[RF-SAU-EXERCICIO-004] C01 Editar: sem nome, o campo diz o que falta e nada é enviado")
    func editWithoutName() async throws {
        let w = await World()
        let m = await model(w, family)
        m.open(.edit)
        m.draft.name = "  "
        #expect(await m.save() == .incomplete)
        #expect(try texts(ExerciseView(model: m, history: false, onBack: {})).contains("Digite um nome de 1 a 80 caracteres."))
        #expect(try await w.uc.exercise(family).name(.ptBR) == "Remada invertida na mesa")
        // Back leaves without changing anything.
        m.closeForm()
        #expect(m.form == nil && m.state.value?.exercise.name(.ptBR) == "Remada invertida na mesa")
    }

    @Test("[RF-SAU-EXERCICIO-004] C03 Duplicar de novo depois de uma resposta perdida faz uma cópia só (DIV-2119)")
    func duplicateAfterLostAnswer() async throws {
        let w = await World()
        let m = await model(w, "dumbbell-pullover")
        func count() async throws -> Int { try await w.gateway.exercises().count }
        let before = try await count()
        m.open(.duplicate)
        await w.gateway.loseNextAnswer()
        #expect(await m.save() == .failed)
        #expect(m.form == .duplicate)
        guard case .copied(let copy) = await m.save() else { Issue.record("the copy was not answered"); return }
        #expect(copy.isFamily && m.form == nil)
        #expect(try await count() == before + 1)
        // Asked again once made, it is another copy.
        m.open(.duplicate)
        guard case .copied(let other) = await m.save() else { Issue.record("the copy was not answered"); return }
        #expect(other.id != copy.id)
        #expect(try await count() == before + 2)
    }

    @Test("[RF-SAU-EXERCICIO-004] C02 Excluir de novo depois de uma resposta perdida termina a exclusão")
    func deleteAfterLostAnswer() async throws {
        let w = await World()
        let m = await model(w, family)
        await w.gateway.loseNextAnswer()
        #expect(await m.delete() == .failed)
        #expect(await m.delete() == .deleted)
    }

    @Test("[RF-SAU-EXERCICIO-004] C02 O segundo toque em Excluir não diz que falhou (DIV-2182)")
    func deleteTwice() async throws {
        let w = await World()
        let m = await model(w, family)
        async let first = m.delete()
        async let second = m.delete()
        let answers = await [first, second]
        #expect(answers.contains(.deleted) && answers.contains(.ignored))
        // The dialog is still closing after the exercise is gone.
        #expect(await m.delete() == .ignored)
        #expect(!(try await w.gateway.exercises().contains { $0.id == family }))
    }

    @Test("[RF-SAU-EXERCICIO-004] C04 Excluir o único exercício de um treino")
    func onlyExercise() async throws {
        let w = await World()
        var workout = await w.workout("w-legs1")
        workout.items = [WorkoutRules.newItem(id: "inv-only", exercise: ex(family))]
        try await w.uc.updateWorkout(workout, member: w.member(World.g), viewer: w.viewer())
        let m = await model(w, family)
        let result = await m.delete()
        #expect(result == .onlyExercise)
        #expect(m.notice(result) == "“Remada invertida na mesa” é o único exercício de um treino. Edite ou exclua esse treino antes.")
        #expect(try await w.gateway.exercises().contains { $0.id == family })
        #expect(await w.workout("w-legs1").items.count == 1)
        // The person takes the workout out of the way and tries again.
        try await w.gateway.deleteWorkout(id: "w-legs1")
        #expect(await m.delete() == .deleted)
    }

    @Test("[RF-SAU-EXERCICIO-004] C03 A cópia de um exercício com mais de três músculos principais cabe no formulário")
    func copyWithManyMuscles() throws {
        var base = ex("barbell-bench-press")
        base.primary = [.chest, .shoulders, .triceps, .back]
        base.secondary = [.biceps]
        var draft = ExerciseDraft(base, language: .ptBR)
        #expect(draft.primary == [.chest, .shoulders, .triceps])
        // What is chosen comes first, in sight.
        #expect(draft.offered == [.chest, .shoulders, .triceps, .glutes, .quadriceps, .hamstrings, .calves])
        draft.toggle(.shoulders)
        draft.toggle(.back)
        let applied = draft.applied(to: base)
        let copy = try #require(applied)
        #expect(copy.primary == [.chest, .triceps, .back] && copy.secondary == [.biceps])
    }
}
