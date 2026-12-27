import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-008, mocked layer (DEC-261, DEC-291): who reaches the workouts of a dependent on the Treinos screen, over the
// in-memory gateway, read and tapped with ViewInspector.
@MainActor @Suite(.serialized) struct RfSauTreino008ScreenTests {
    init() {
        T.portuguese = true
        Fmt.timeZone = FakeWorkoutsGateway.calendar.timeZone
    }

    private func training(_ w: World, member: String? = nil) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await m.refresh()
        return m
    }

    private func screen(_ m: TrainingModel) -> TrainingView { TrainingView(model: m, sectionNav: AnyView(EmptyView())) }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func tap(_ view: some View, _ label: String) throws {
        let found = try view.inspect().findAll(ViewType.Button.self) { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }
        try #require(found.first, "no button \(label)").tap()
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    /// Theo's chip, "Adicionar treino", a name, "Escolher exercícios", one exercise.
    private func createForTheo(_ w: World) async throws -> TrainingModel {
        let m = await training(w)
        try tap(screen(m), "Theo")
        await until { m.data?.member.id == World.t }
        #expect(m.data?.member.id == World.t)
        try tap(screen(m), T.workoutsAddWorkout)
        #expect(m.sheet == .newWorkout)
        m.newWorkout?.name = "Corpo todo C"
        var draft: NewWorkoutDraft?
        try tap(NewWorkoutSheet(model: m, onChooseExercises: { draft = $0 }), T.workoutsChooseExercises)
        let library = LibraryModel(purpose: .newWorkout(try #require(draft)), useCases: w.uc, flow: m.flow)
        library.toggle("plank")
        #expect(await library.createWorkout(in: m))
        return m
    }

    @Test("[RF-SAU-TREINO-008] C01 Responsável: cria o treino do Theo na tela, sem aprovação")
    func guardian() async throws {
        let w = await World()
        let m = try await createForTheo(w)
        let made = try #require(await w.gateway.workouts(memberId: World.t).first { $0.name == "Corpo todo C" })
        #expect(made.memberId == World.t && made.createdBy == World.g)
        #expect(m.data?.workouts.contains { $0.id == made.id } == true)
        #expect(try await !w.gateway.workouts(memberId: World.g).contains { $0.name == "Corpo todo C" })
    }

    @Test("[RF-SAU-TREINO-008] C02 Membro adulto também é responsável: cria o treino do Theo na tela")
    func adultMember() async throws {
        let w = await World(viewer: World.m)
        _ = try await createForTheo(w)
        let made = try #require(await w.gateway.workouts(memberId: World.t).first { $0.name == "Corpo todo C" })
        #expect(made.memberId == World.t && made.createdBy == World.m)
    }

    @Test("[RF-SAU-TREINO-008] C03 Quem não é responsável: outro dependente não vê o Theo nem abre os treinos dele")
    func otherDependent() async throws {
        let w = await World(viewer: World.lia, withLia: true)
        let own = await training(w)
        #expect(own.data?.member.id == World.lia)
        #expect(try !texts(screen(own)).contains("Theo"))
        let chosen = await training(w, member: World.t)
        #expect(chosen.data?.member.id != World.t)
        #expect(try !texts(screen(chosen)).contains { $0.contains("Theo") || $0.contains("Corpo todo") })
    }
}
