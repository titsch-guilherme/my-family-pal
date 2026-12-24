import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureOnboarding

// The module tour on iOS, mocked layer (DEC-291): the screen built with the model and a record in memory, read and
// tapped with ViewInspector on the Mac. The rules are in TourRulesTests (unit); the drawing is in the captures. No
// variant has the tasks module on the iPhone yet.

private let welcome = "A casa inteira num lugar só"
private let family = "Cada um tem o seu lugar"
private let nutrition = "O jantar já está resolvido"
private let health = "Treine sem perder a conta"
private let assistant = "É só pedir"
private let launched: Set<String> = ["home", "nutrition", "health", "assistant", "family"]
private let recorded: Seen = ["family": 1, "nutrition": 1, "health": 1, "assistant": 1]

private actor MemoryStore: SeenStore {
    var seen: Seen
    init(_ seen: Seen = [:]) { self.seen = seen }
    func read() -> Seen { seen }
    func record(_ change: Seen) { seen = mergeSeen(seen, change) }
}

@MainActor @Suite(.serialized) struct ModuleTourTests {
    init() { T.portuguese = true }

    private let home = OpeningSituation(atHome: true, free: true, workoutInProgress: false)

    /// One opening of the app over the same record.
    private func open(_ store: any SeenStore, _ situation: OpeningSituation? = nil) async -> OnboardingModel {
        let model = OnboardingModel(tour: .packaged, store: store)
        await model.onSituation(situation ?? home, launched: launched)
        return model
    }

    private func texts(_ model: OnboardingModel) throws -> [String] {
        guard model.opening == .open else { return [] }
        return try texts(OnboardingTourView(model: model))
    }
    private func texts(_ view: some View) throws -> [String] { try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() } }
    private func tap(_ label: String, _ model: OnboardingModel) throws { try OnboardingTourView(model: model).inspect().find(button: label).tap() }
    private func back(_ model: OnboardingModel) throws {
        try OnboardingTourView(model: model).inspect()
            .find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == "Voltar" }).tap()
    }
    private func swipe(_ model: OnboardingModel, _ width: CGFloat, _ height: CGFloat = 0) throws {
        try OnboardingTourView(model: model).inspect().find(ModuleTour.self).actualView().swiped(CGSize(width: width, height: height))
    }

    @Test("[RF-ONB-MODULOS-001] C02 Quem entra por convite: nada entre o convite e a família, e a apresentação no primeiro Início")
    func invited() async throws {
        let model = await open(MemoryStore(), OpeningSituation(atHome: false, free: true, workoutInProgress: nil))
        #expect(model.opening == .waiting)
        await model.onSituation(home, launched: launched)
        #expect(try texts(model).contains(welcome))
    }

    @Test("[RF-ONB-MODULOS-001] C03 Antes de entrar na conta: fora do Início nada abre")
    func beforeSigningIn() async throws {
        let model = await open(MemoryStore(), OpeningSituation(atHome: false, free: true, workoutInProgress: false))
        #expect(model.opening == .waiting)
        #expect(try texts(model).isEmpty)
    }

    @Test("[RF-ONB-MODULOS-001] C05 Sem conexão: a apresentação inteira abre com o que vem no app")
    func offline() async throws {
        let model = await open(MemoryStore())
        for title in [welcome, family, nutrition, health] {
            #expect(try texts(model).contains(title))
            try tap("Continuar", model)
        }
        #expect(try texts(model).contains(assistant))
    }

    @Test("[RF-ONB-MODULOS-002] C01 Avançar: pelo botão e pelo dedo, com a posição")
    func forward() async throws {
        let model = await open(MemoryStore())
        try tap("Continuar", model)
        #expect(try texts(model).contains(family))
        try swipe(model, -120)
        #expect(try texts(model).contains(nutrition))
        #expect(try texts(model).contains("3 de 5"))
        // Scrolling the text is not a swipe, nor is a short move.
        try swipe(model, -60, -200)
        try swipe(model, -40)
        #expect(try texts(model).contains(nutrition))
    }

    @Test("[RF-ONB-MODULOS-002] C02 Voltar: pelo botão e pelo dedo, sem desfazer o registro")
    func backward() async throws {
        let store = MemoryStore()
        let model = await open(store)
        try tap("Continuar", model)
        for goBack in [{ try back(model) }, { try swipe(model, 120) }] {
            try tap("Continuar", model)
            #expect(try texts(model).contains(nutrition))
            try goBack()
            #expect(try texts(model).contains(family))
        }
        await model.recording?.value
        #expect(await store.seen == ["family": 1])
    }

    @Test("[RF-ONB-MODULOS-002] C04 Terminar: fecha no Início, com todas as páginas gravadas")
    func finish() async throws {
        let store = MemoryStore()
        let model = await open(store)
        for _ in 0..<4 { try tap("Continuar", model) }
        #expect(try !texts(model).contains("Pular"))
        try tap("Começar", model)
        #expect(model.opening == .done)
        await model.recording?.value
        #expect(await store.seen == recorded)
    }

    @Test("[RF-ONB-MODULOS-002] C05 Nada avança sozinho: a página fica até a pessoa agir")
    func nothingAdvancesByItself() async throws {
        let model = await open(MemoryStore())
        let view = OnboardingTourView(model: model)
        ViewHosting.host(view: view)
        defer { ViewHosting.expel() }
        // Longer than every animation of the screen: none of them ends by turning the page.
        try await Task.sleep(for: .seconds(2))
        #expect(model.index == 0)
        #expect(model.opening == .open)
    }

    @Test("[RF-ONB-MODULOS-003] C01 Pular na primeira página: fecha sem perguntar e grava todos os módulos")
    func skip() async throws {
        let store = MemoryStore()
        let model = await open(store)
        #expect(throws: (any Error).self) { try back(model) }
        try tap("Pular", model)
        #expect(model.opening == .done)
        await model.recording?.value
        #expect(await store.seen == recorded)
    }

    @Test("[RF-ONB-MODULOS-004] C01 Uma cena por módulo: cada página tem o seu desenho")
    func scenes() async throws {
        let scenes = TourDefinition.packaged.pages.map { MfpScene(rawValue: $0.scene) }
        #expect(Set(scenes) == Set(MfpScene.allCases.map(Optional.some)))
        let model = await open(MemoryStore())
        #expect(model.pages.map { PageView($0).scene } == [.welcome, .family, .nutrition, .health, .assistant])
    }

    @Test("[RF-ONB-MODULOS-004] C02 Movimento reduzido: a mesma página, com o desenho já pronto")
    func reducedMotion() async throws {
        let model = await open(MemoryStore())
        let tour = ModuleTour(pages: model.pages.map(PageView.init), index: 1, still: true, onNext: {}, onBack: {}, onClose: {})
        let words = try texts(tour)
        for word in [family, "Continuar", "Pular"] { #expect(words.contains(word)) }
        _ = try tour.inspect().find(MfpModuleScene.self)
    }

    @Test("[RF-ONB-MODULOS-004] C03 Trocar de página no meio da animação: a página não espera o desenho")
    func turnHalfWay() async throws {
        let model = await open(MemoryStore())
        try tap("Continuar", model)
        try tap("Continuar", model)
        #expect(try texts(model).contains(nutrition))
    }

    @Test("[RF-ONB-MODULOS-005] C01 Leitor de tela: o desenho não é lido e a posição é")
    func voiceOver() async throws {
        let model = await open(MemoryStore())
        try tap("Continuar", model)
        let view = try OnboardingTourView(model: model).inspect()
        #expect(try view.find(MfpModuleScene.self).zStack().accessibilityHidden())
        let bar = try view.find(MfpProgressBar.self).vStack()
        #expect(try bar.accessibilityLabel().string() == "Progresso da apresentação")
        #expect(try bar.accessibilityValue().string() == "Página 2 de 5")
    }

    @Test("[RF-ONB-MODULOS-005] C02 Letra grande ou janela baixa: a cena cede a altura ao texto (DEC-1376)")
    func sceneGivesRoomToTheText() {
        let phone = TourLayout(size: CGSize(width: 390, height: 844)), tablet = TourLayout(size: CGSize(width: 768, height: 1024))
        // Room to spare: 40% of the area on a phone, up to 240; 380 from 600 pt of width.
        #expect(phone.artHeight(room: 500, text: 150) == 200)
        #expect(phone.artHeight(room: 700, text: 150) == 240)
        #expect(tablet.artHeight(room: 800, text: 150) == 380)
        // The text fits exactly in what is left, and the scene is never under 96.
        #expect(phone.artHeight(room: 400, text: 250) == 130)
        #expect(tablet.artHeight(room: 500, text: 250) == 222)
        #expect(phone.artHeight(room: 400, text: 900) == 96)
    }

    @Test("[RF-ONB-MODULOS-007] C01 Aberto por um link: a tela do link fica livre, e a apresentação aparece ao chegar ao Início")
    func openedByALink() async throws {
        let model = await open(MemoryStore(), OpeningSituation(atHome: false, free: true, workoutInProgress: false))
        #expect(model.opening == .waiting)
        await model.onSituation(home, launched: launched)
        #expect(model.opening == .open)
    }

    @Test("[RF-ONB-MODULOS-007] C02 Treino em andamento: fica para a próxima abertura sem treino")
    func workoutInProgress() async throws {
        let store = MemoryStore()
        let model = await open(store, OpeningSituation(atHome: true, free: true, workoutInProgress: nil))
        #expect(model.opening == .waiting)
        await model.onSituation(OpeningSituation(atHome: true, free: true, workoutInProgress: true), launched: launched)
        await model.onSituation(home, launched: launched)
        #expect(model.opening == .done)
        #expect(await store.seen == [:])
        #expect(await open(store).opening == .open)
    }

    @Test("[RF-ONB-NOVIDADE-001] C01 Um módulo com novidade: uma página, com Entendi e sem progresso")
    func news() throws {
        var closed = 0
        let entry = PageText(title: "A lista de compras se escreve sozinha", body: "O cardápio da semana vira uma lista com tudo o que falta comprar.")
        let page = PageView(scene: .nutrition, kicker: "Novidade em Alimentação", entries: [entry], firstTime: false)
        let tour = ModuleTour(pages: [page], index: 0, onNext: {}, onBack: {}, onClose: { closed += 1 })
        let words = try texts(tour)
        #expect(words.contains("Novidade em Alimentação") && words.contains(entry.title))
        #expect(!words.contains("Pular"))
        #expect(throws: (any Error).self) { try tour.inspect().find(MfpProgressBar.self) }
        try tour.inspect().find(button: "Entendi").tap()
        #expect(closed == 1)
    }

    @Test("[RF-ONB-NOVIDADE-002] C01 Módulo que chega com a atualização: só a página dele, com a etiqueta")
    func newModule() async throws {
        let model = await open(MemoryStore(["family": 1, "nutrition": 1, "health": 1]))
        let words = try texts(model)
        #expect(words.contains(assistant) && words.contains("Novo"))
        #expect(model.pages.count == 1)
        try tap("Entendi", model)
        #expect(model.opening == .done)
    }

    @Test("[RF-ONB-REGISTRO-001] C05 Não foi possível gravar: fecha sem mensagem e não volta nesta abertura")
    func cannotWrite() async throws {
        let model = await open(FileSeenStore(folder: URL(filePath: "/dev/null")))
        try tap("Pular", model)
        await model.recording?.value
        await model.onSituation(home, launched: launched)
        #expect(model.opening == .done)
    }

    @Test("[RF-ONB-REGISTRO-002] C01 Reinstalar: sem nada no aparelho, a apresentação inteira")
    func reinstall() async throws {
        let folder = TemporaryFolder()
        let model = await open(FileSeenStore(folder: folder.url))
        try tap("Pular", model)
        await model.recording?.value
        #expect(await open(FileSeenStore(folder: folder.url)).opening == .done)
        try FileManager.default.removeItem(at: folder.url)
        #expect(await open(FileSeenStore(folder: folder.url)).pages.map(label) == ["welcome", "family", "nutrition", "health", "assistant"])
    }

    @Test("[RF-ONB-REGISTRO-003] C01 Fechar no meio: continua em Saúde, contando só o que falta")
    func closedHalfWay() async throws {
        let store = MemoryStore()
        let first = await open(store)
        for _ in 0..<3 { try tap("Continuar", first) }
        await first.recording?.value
        let words = try texts(await open(store))
        // The record has only what was seen: what was left out comes back like a module that arrived later (DEC-1375).
        for word in [health, "1 de 2", "Novo"] { #expect(words.contains(word)) }
    }
}
