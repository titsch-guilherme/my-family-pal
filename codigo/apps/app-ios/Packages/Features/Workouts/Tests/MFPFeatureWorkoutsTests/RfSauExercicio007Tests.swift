import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-007, mocked layer (DEC-261, DEC-291): the family's video in the exercise detail, over the in-memory
// gateway, read and tapped with ViewInspector on the Mac.
@MainActor @Suite(.serialized) struct RfSauExercicio007Tests {
    init() { T.portuguese = true }

    private let id = "dumbbell-pullover"
    private let url = "https://youtu.be/abc123XYZ_0"

    private func detail(_ w: World, member: String = World.g) async -> (ExerciseView, ExerciseModel) {
        let model = ExerciseModel(exerciseId: id, useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await model.refresh()
        return (ExerciseView(model: model, history: false, onBack: {}), model)
    }

    private func seed(_ w: World, by member: String = World.g) async {
        await w.gateway.seedVideo(exerciseId: id, ExerciseVideo(url: url, addedBy: member, addedAt: at(12, 7)))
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

    @Test("[RF-SAU-EXERCICIO-007] C01 Adicionar o vídeo")
    func add() async throws {
        let w = await World()
        let (view, model) = await detail(w)
        #expect(try texts(view).contains("Guarde o link de um vídeo do YouTube que mostra a execução. Só a sua família vê."))
        try tap(view, "Adicionar vídeo")
        #expect(model.editingVideo)
        model.videoLink = url
        let sheet = ExerciseVideoSheet(model: model)
        #expect(try texts(sheet).contains("Vídeo de execução"))
        try tap(sheet, "Salvar")
        await until { !model.editingVideo }
        let shown = try texts(view)
        #expect(shown.contains("youtu.be/abc123XYZ_0 · adicionado por Guilherme em 8 de dez."), "\(shown)")
        #expect(shown.contains("Ver vídeo"))
        #expect(shown.contains("Abre no YouTube, fora do app. Só a sua família vê este link."))
        #expect(!shown.contains("Adicionar vídeo"))
    }

    @Test("[RF-SAU-EXERCICIO-007] C01 O link e a data sem o nome de quem saiu da família")
    func addedByWhoLeft() async throws {
        let w = await World()
        await seed(w, by: "who-left")
        #expect(try texts(await detail(w).0).contains("youtu.be/abc123XYZ_0 · adicionado em 7 de dez."))
    }

    @Test("[RF-SAU-EXERCICIO-007] C01 Salvar que falha mantém a folha aberta")
    func failedSave() async throws {
        let w = await World()
        let (_, model) = await detail(w)
        model.editVideo()
        model.videoLink = url
        await w.gateway.failNextVideo()
        await model.saveVideo()
        #expect(model.editingVideo && model.videoLink == url)
        #expect(try texts(ExerciseVideoSheet(model: model)).contains("Não foi possível mudar o vídeo. Tente de novo."))
        await model.saveVideo()
        #expect(!model.editingVideo)
        #expect(await w.gateway.videos[id]?.url == url)
    }

    @Test("[RF-SAU-EXERCICIO-007] C03 Link que não é do YouTube")
    func refusedLink() async throws {
        let w = await World()
        let (_, model) = await detail(w)
        model.editVideo()
        model.videoLink = "https://example.com/video"
        let sheet = ExerciseVideoSheet(model: model)
        try tap(sheet, "Salvar")
        await until { model.videoInvalid }
        #expect(try texts(sheet).contains("Use um link do YouTube."))
        #expect(model.editingVideo)
        #expect(await w.gateway.videos[id] == nil, "nothing is saved")
        model.videoLink = url
        #expect(!(try texts(sheet).contains("Use um link do YouTube.")))
    }

    @Test("[RF-SAU-EXERCICIO-007] C04 Abrir o vídeo")
    func watch() async throws {
        let w = await World()
        await seed(w)
        let (_, model) = await detail(w)
        var opened: [URL] = []
        let card = ExerciseVideoCard(family: try #require(model.state.value?.video), busy: false, onWatch: { opened.append($0) }, onEdit: {}, onRemove: {})
        #expect(opened.isEmpty, "nothing of YouTube before the tap")
        try tap(card, "Ver vídeo")
        #expect(opened == [URL(string: url)!])
    }

    @Test("[RF-SAU-EXERCICIO-007] C05 Trocar ou tirar o vídeo")
    func changeAndRemove() async throws {
        let w = await World(viewer: World.m)
        await seed(w)
        let (view, model) = await detail(w, member: World.m)
        try tap(view, "Trocar vídeo")
        model.videoLink = "https://www.youtube.com/watch?v=zzz123XYZ_9&t=10s"
        await model.saveVideo()
        #expect(try texts(view).contains("youtu.be/zzz123XYZ_9 · adicionado por Marina em 8 de dez."))
        await w.gateway.failNextVideo()
        #expect(!(await model.removeVideo()))
        #expect(try texts(view).contains("Ver vídeo"))
        try tap(view, "Tirar vídeo")
        await until { model.state.value?.video?.video == nil }
        #expect(await w.gateway.videos[id] == nil)
        let shown = try texts(view)
        #expect(shown.contains("Adicionar vídeo") && !shown.contains("Ver vídeo"))
    }

    /// RN-SAU-EXERCICIO-009: a dependent with an account only watches it, and sees no card without a video.
    @Test("[RF-SAU-EXERCICIO-007] C05 O dependente só assiste")
    func dependentOnlyWatches() async throws {
        let w = await World(viewer: World.t)
        #expect(!(try texts(await detail(w, member: World.t).0).contains("Vídeo da família")))
        await seed(w)
        let (view, model) = await detail(w, member: World.t)
        let shown = try texts(view)
        #expect(shown.contains("Ver vídeo") && !shown.contains("Trocar vídeo") && !shown.contains("Tirar vídeo"))
        model.editVideo()
        #expect(!model.editingVideo)
        let viewer = try await w.viewer()
        await #expect(throws: WorkoutsError(.forbidden)) { try await w.uc.setVideo(exerciseId: id, link: nil, viewer: viewer) }
    }

    @Test("[RF-SAU-EXERCICIO-007] C06 Na execução")
    func fromTheSession() async throws {
        let w = await World()
        await seed(w)
        var session = try await w.start("w-pull1")
        session.currentIndex = try #require(session.exercises.firstIndex { $0.exercise.id == id })
        let flow = WorkoutsFlow(memberId: World.g)
        let model = SessionModel(useCases: w.uc, flow: flow)
        flow.session = session
        var asked: String?
        let view = SessionView(model: model, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {}, onDetail: { asked = $0 })
        try tap(view, session.exercises[session.currentIndex].exercise.name(.ptBR))
        #expect(asked == id)
        #expect(try texts(await detail(w).0).contains("Ver vídeo"))
        #expect(flow.session?.id == session.id, "the workout goes on")
    }

    /// The same rule as `codigo/contratos/health/video-link.ts` (RN-SAU-EXERCICIO-009).
    @Test("[RF-SAU-EXERCICIO-007] C03 Links aceitos e recusados")
    func links() {
        for link in [url, "  \(url)  ", "\(url)?si=who-shared", "https://www.youtu.be/abc123XYZ_0/", "HTTPS://YouTu.be/abc123XYZ_0",
                     "https://youtube.com/watch?v=abc123XYZ_0", "https://m.youtube.com/watch?t=9&v=abc123XYZ_0",
                     "https://www.youtube.com/shorts/abc123XYZ_0?feature=share"] {
            #expect(VideoLink.normalize(link) == url, "\(link)")
        }
        for link in ["", "abc123XYZ_0", "http://youtu.be/abc123XYZ_0", "https://youtu.be/abc", "https://youtu.be/abc123XYZ_0/x",
                     "https://youtu.be:8443/abc123XYZ_0", "https://me:pw@youtu.be/abc123XYZ_0", "https://youtube.com.example.com/watch?v=abc123XYZ_0",
                     "https://www.youtube.com/embed/abc123XYZ_0", "https://www.youtube.com/watch", "https://example.com/video",
                     "https://youtu.be/abc 23XYZ_0", "\(url)?x=" + String(repeating: "a", count: 200)] {
            #expect(VideoLink.normalize(link) == nil, "\(link)")
        }
    }
}
