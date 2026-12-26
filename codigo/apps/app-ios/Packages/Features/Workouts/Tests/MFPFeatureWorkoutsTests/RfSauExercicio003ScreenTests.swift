import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-003, mocked layer (DEC-261, DEC-291): a family exercise created on the library's screen, over the
// in-memory gateway and tapped with ViewInspector on the Mac. The rule alone is in RfSauExercicio003Tests.
@MainActor @Suite(.serialized) struct RfSauExercicio003ScreenTests {
    init() { T.portuguese = true }

    private func library(_ w: World, member: String = World.g) -> LibraryModel {
        LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: member))
    }

    private func screen(_ m: LibraryModel, _ draft: ExerciseDraft? = nil) -> LibraryView {
        LibraryView(model: m, training: nil, onBack: {}, onOpen: { _ in }, onDone: {}, draft: draft)
    }

    private func save(_ view: LibraryView) throws -> InspectableView<ViewType.Button> {
        try view.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == "Salvar e adicionar" }
        })
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    @Test("[RF-SAU-EXERCICIO-003] C01 Criar na tela: a família toda encontra o exercício, com o selo \"Da família\"")
    func create() async throws {
        let w = await World()
        let m = library(w)
        m.creating = true
        try save(screen(m, ExerciseDraft(name: "Subida no caixote com mochila", primary: [.quadriceps], equipment: .other, record: .weightReps))).tap()
        await until { !m.creating }
        #expect(!m.creating && m.picked.map(\.isFamily) == [true])

        await w.gateway.setViewer(World.m)
        let marina = library(w, member: World.m)
        marina.query = "caixote"
        await marina.refresh()
        let texts = try screen(marina).inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        #expect(texts.contains("Subida no caixote com mochila"))
        #expect(texts.contains { $0.contains("Da família") }, "\(texts)")
    }

    @Test("[RF-SAU-EXERCICIO-003] C02 Campos mínimos na tela: sem nome não há o que salvar", arguments: ["", "   "])
    func minimumFields(name: String) async throws {
        let w = await World()
        let m = library(w)
        m.creating = true
        let before = try await w.gateway.exercises().count
        // "Como registrar" always has a value on this screen, as on Android.
        #expect(try save(screen(m, ExerciseDraft(name: name))).isDisabled())
        #expect(try !save(screen(m, ExerciseDraft(name: "Subida"))).isDisabled())
        #expect(m.creating)
        #expect(try await w.gateway.exercises().count == before)
    }

    @Test("[RF-SAU-EXERCICIO-003] C03 Sem grupo muscular na tela: salva sem nenhum músculo")
    func withoutMuscles() async throws {
        let w = await World()
        let m = library(w)
        m.creating = true
        try save(screen(m, ExerciseDraft(name: "Alongamento livre"))).tap()
        await until { !m.creating }
        let made = try #require(try await w.gateway.exercises().first { $0.name(.ptBR) == "Alongamento livre" })
        #expect(!made.hasMuscles)
    }

    @Test("[RF-SAU-EXERCICIO-003] C05 Exercício por tempo na tela: a contagem regressiva vai com o exercício")
    func timed() async throws {
        let w = await World()
        let m = library(w)
        m.creating = true
        try save(screen(m, ExerciseDraft(name: "Cadeirinha na parede", record: .countdown))).tap()
        await until { !m.creating }
        let made = try #require(try await w.gateway.exercises().first { $0.name(.ptBR) == "Cadeirinha na parede" })
        #expect(made.logType == .duration && !made.usesStopwatch)
    }
}
