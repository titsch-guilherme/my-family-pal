import Foundation
import MFPDesignSystem
import MFPNavigation
import MFPNetworking
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureHome
@testable import MFPFeatureHomeFakes

// The Home on iOS, mocked layer (DEC-291): the SwiftUI screen is built with the model and the simulated adapters (the
// prototype's sample family, a fixed clock, a recording navigator) and read and tapped with ViewInspector, on the Mac,
// without a simulator. The rules are in HomeRulesTests (unit layer); the drawing is in the captures (screenshot).

private final class Recorder: Navigator, @unchecked Sendable {
    var routes: [Route] = []
    func go(to route: Route) { routes.append(route) }
}

/// Every service out of reach.
private struct Unreachable: HomeGateway {
    struct Down: Error {}
    func myContext() async throws -> HomeContext { throw Down() }
    func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? { throw Down() }
    func failedInvites(familyId: String) async throws -> [FailedInvite] { throw Down() }
    func members(familyId: String) async throws -> [PanelMember] { throw Down() }
    func nutritionSummary(familyId: String, period: SummaryPeriod) async throws -> HomeNutritionSummary { throw Down() }
    func healthSummary(familyId: String, period: SummaryPeriod) async throws -> HomeHealthSummary { throw Down() }
    func ownConversations() async throws -> Int? { throw Down() }
}

/// Ana's invite failed until it is sent again.
private actor Invites: HomeGateway {
    private let inner = FakeHomeGateway()
    private var resent = false
    func resend() { resent = true }
    func myContext() async throws -> HomeContext { try await inner.myContext() }
    func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? { try await inner.weekMenu(familyId: familyId, weekStart: weekStart) }
    func failedInvites(familyId: String) async throws -> [FailedInvite] { resent ? [] : try await inner.failedInvites(familyId: familyId) }
    func members(familyId: String) async throws -> [PanelMember] { try await inner.members(familyId: familyId) }
    func nutritionSummary(familyId: String, period: SummaryPeriod) async throws -> HomeNutritionSummary { try await inner.nutritionSummary(familyId: familyId, period: period) }
    func healthSummary(familyId: String, period: SummaryPeriod) async throws -> HomeHealthSummary { try await inner.healthSummary(familyId: familyId, period: period) }
    func ownConversations() async throws -> Int? { try await inner.ownConversations() }
}

private func at(_ h: Int, _ m: Int = 0) -> LocalDateTime { LocalDateTime(date: LocalDate(2026, 12, 8), hour: h, minute: m) }

@MainActor @Suite(.serialized) struct HomeScreenTests {
    init() { T.portuguese = true }

    private let nav = Recorder()
    private static let savedAt = Calendar.current.date(from: DateComponents(year: 2026, month: 12, day: 8, hour: 18, minute: 42))!

    private func screen(_ state: String? = nil, clock: LocalDateTime? = nil, gateway: (any HomeGateway)? = nil,
                        preferences: MemberPreferencesStore = MemberPreferencesStore(), shortcuts: [ShortcutOption] = [],
                        store: any HomeStore = InMemoryHomeStore(), connectivity: (any ConnectivityMonitor)? = nil, start: Bool = true) async -> (HomeView, HomeModel) {
        let time = clock ?? FakeHomeGateway.timeOf(state)
        let model = HomeModel(gateway: gateway ?? FakeHomeGateway(state: state), preferences: preferences, store: store, connectivity: connectivity, clock: { time }, wallClock: { Self.savedAt })
        if start { await model.start(HomeLaunched()) }
        return (HomeView(model: model, navigator: nav, shortcuts: shortcuts, launched: HomeLaunched()), model)
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func has(_ view: some View, _ id: String) -> Bool {
        (try? view.inspect().find(viewWithAccessibilityIdentifier: id)) != nil
    }

    private func tap(_ view: some View, _ label: String) throws {
        try view.inspect().find(button: label).tap()
    }

    // MARK: RF-INI-RESUMO-001 Saudação com o nome e a data

    @Test("[RF-INI-RESUMO-001] C01 de manhã a saudação é bom dia")
    func morning() async throws {
        let (v, _) = await screen("vazio")
        #expect(try texts(v).contains("Bom dia, Guilherme"))
    }

    @Test("[RF-INI-RESUMO-001] C02 à tarde a saudação é boa tarde")
    func afternoon() async throws {
        let (v, _) = await screen("nadaPendente")
        #expect(try texts(v).contains("Boa tarde, Guilherme"))
    }

    @Test("[RF-INI-RESUMO-001] C03 C07 boa noite com o primeiro nome e a data por extenso")
    func evening() async throws {
        let (v, _) = await screen()
        let all = try texts(v)
        #expect(all.contains("Boa noite, Guilherme"))
        #expect(all.contains { $0.caseInsensitiveCompare("Terça-feira, 8 de dezembro") == .orderedSame })
    }

    @Test("[RF-INI-RESUMO-001] C04 de madrugada ainda é boa noite")
    func smallHours() async throws {
        let (v, _) = await screen(clock: at(3))
        #expect(try texts(v).contains("Boa noite, Guilherme"))
    }

    @Test("[RF-INI-RESUMO-001] C05 vale o horário do aparelho, onde o membro está")
    func localTime() async throws {
        // 8:00 no relógio do aparelho (Lisboa, 5:00 em São Paulo): manhã, pela hora local.
        let (v, _) = await screen(clock: at(8))
        #expect(try texts(v).contains("Bom dia, Guilherme"))
    }

    @Test("[RF-INI-RESUMO-001] C06 ao meio-dia a saudação vira, com o Início aberto")
    func greetingTurns() async throws {
        final class Clock { var now = at(11, 59) }
        let clock = Clock()
        let model = HomeModel(gateway: FakeHomeGateway(), preferences: MemberPreferencesStore(), store: InMemoryHomeStore(), connectivity: nil,
                              clock: { clock.now }, wallClock: { Self.savedAt })
        await model.start(HomeLaunched())
        let v = HomeView(model: model, navigator: nav, shortcuts: [], launched: HomeLaunched())
        #expect(try texts(v).contains("Bom dia, Guilherme"))
        clock.now = at(12)
        await model.tick()
        #expect(try texts(v).contains("Boa tarde, Guilherme"))
    }

    @Test("[RF-INI-RESUMO-001] C08 o avatar leva ao próprio perfil")
    func avatar() async throws {
        let (v, _) = await screen()
        let button = try v.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == T.profileTitle })
        // The 48 pt target is the button's own content, not a frame around it (DIV-2391).
        let target = try button.labelView().find(MfpAvatar.self).fixedFrame()
        #expect(target.width == 48 && target.height == 48)
        try button.tap()
        #expect(nav.routes == [.account])
    }

    // MARK: RF-INI-RESUMO-002 Avisos

    @Test("[RF-INI-RESUMO-002] C01 cardápio da semana em rascunho vira aviso que abre o cardápio")
    func draftMenu() async throws {
        let (v, _) = await screen("avisoDispensado")
        #expect(try texts(v).contains(T.homeNoticeDraftMenu))
        try tap(v, T.homeNoticeDraftMenuAction)
        #expect(nav.routes.count == 1)
    }

    @Test("[RF-INI-RESUMO-002] C02 C03 a pilha mostra a posição e dispensar mostra o próximo")
    func stack() async throws {
        let (v, m) = await screen()
        let all = try texts(v)
        #expect(all.contains("O convite para Ana não foi entregue"))
        #expect(all.contains(T.homeNoticePosition(1, 2).uppercased()))
        try tap(v, T.homeDismiss)
        #expect(m.notices.value?.map(\.key) == ["draft-menu:MENU-2026-12-07"])
        #expect(try texts(v).contains(T.homeNoticeDraftMenu))
    }

    @Test("[RF-INI-RESUMO-002] C04 resolver o convite abre o membro")
    func resolveInvite() async throws {
        let (v, _) = await screen()
        try tap(v, T.homeNoticeFailedInviteAction)
        #expect(nav.routes == [.familyMember(id: "m-ana3")])
    }

    @Test("[RF-INI-RESUMO-002] C04 o convite reenviado sai da pilha na volta ao Início (DIV-2053)")
    func resentInvite() async throws {
        let service = Invites()
        let (v, m) = await screen(gateway: service)
        try tap(v, T.homeNoticeFailedInviteAction)
        #expect(nav.routes == [.familyMember(id: "m-ana3")])
        await service.resend()
        await m.start(HomeLaunched())
        let all = try texts(v)
        #expect(all.contains(T.homeNoticeDraftMenu))
        #expect(!all.contains("O convite para Ana não foi entregue"))
        #expect(!all.contains(T.homeNoticePosition(1, 2).uppercased()))
    }

    @Test("[RF-INI-RESUMO-002] C05 aviso dispensado não volta ao atualizar enquanto o item for o mesmo")
    func dismissedStaysAway() async throws {
        let (v, m) = await screen()
        try tap(v, T.homeDismiss)
        await m.refresh()
        #expect(m.notices.value?.map(\.key) == ["draft-menu:MENU-2026-12-07"])
        #expect(!(try texts(v).contains("O convite para Ana não foi entregue")))
    }

    @Test("[RF-INI-RESUMO-002] C06 nada pendente não mostra aviso")
    func nothingPending() async throws {
        let (v, _) = await screen("nadaPendente")
        #expect(!has(v, HomeTags.notice))
    }

    // MARK: RF-INI-RESUMO-005 Entrada do assistente

    @Test("[RF-INI-RESUMO-005] C01 a entrada do assistente abre o Assistente")
    func assistantEntry() async throws {
        let (v, _) = await screen()
        try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.assistant).find(ViewType.Button.self).tap()
        #expect(nav.routes == [.assistant])
    }

    // MARK: RF-INI-RESUMO-007 Carregando e falhas

    @Test("[RF-INI-RESUMO-007] C05 carregando pela primeira vez mostra o lugar dos widgets")
    func firstLoad() async throws {
        let (v, m) = await screen("carregando", start: false)
        let task = Task { await m.start(HomeLaunched()) }
        await Task.yield()
        // The places come after 300 ms (RN-APP-DADOS-007); what they draw is in HomePanelTests.
        #expect((try? v.inspect().find(PanelFirstLoad.self)) != nil)
        #expect(!has(v, PanelTags.diary) && !has(v, HomeTags.assistant))
        task.cancel()
    }

    @Test("[RF-INI-RESUMO-007] C01 Saúde fora do ar não derruba a saudação, os avisos nem o diário")
    func healthDown() async throws {
        let (v, _) = await screen("erroSaude")
        #expect(has(v, PanelTags.diary) && has(v, PanelTags.energy))
        #expect(try texts(v).contains(T.commonRetry))
    }

    @Test("[RF-INI-RESUMO-007] C02 e C03 sem conexão, abrir mostra o guardado com a hora")
    func offline() async throws {
        let store = InMemoryHomeStore()
        _ = await screen(store: store)
        let (v, _) = await screen(gateway: Unreachable(), store: store, connectivity: FixedConnectivity(online: false))
        let all = try texts(v)
        #expect(all.contains("Boa noite, Guilherme"))
        #expect(all.contains { $0.contains("18:42") }, "\(all)")
        #expect(has(v, PanelTags.diary) && !has(v, HomeTags.loading))
    }

    @Test("[RF-APP-DADOS-003] a atualização que falha diz de quando são os dados, mesmo a que o app fez sozinho (DEC-415)")
    func failedRefresh() async throws {
        let store = InMemoryHomeStore()
        _ = await screen(store: store)
        let (v, m) = await screen(store: store)
        #expect(!(try texts(v).contains { $0.contains("18:42") }))
        // The read of the opening failed: the person did not ask, and is told all the same (DEC-415).
        let (failed, _) = await screen(gateway: Unreachable(), store: store)
        #expect(try texts(failed).contains("Não foi possível atualizar, mostrando dados de 18:42"))
        await m.refresh()
        #expect(!(try texts(v).contains { $0.contains("18:42") }))
    }

    @Test("[RF-INI-RESUMO-007] C04 sem conexão, a ação que muda dados da família não abre a tela")
    func offlineAction() async throws {
        let (v, _) = await screen("acaoSemConexao", connectivity: FixedConnectivity(online: false))
        try v.inspect().find(viewWithAccessibilityIdentifier: PanelTags.menuToday).find(button: T.homeNoticeNoMenuAction).tap()
        #expect(nav.routes.isEmpty)
        let (online, _) = await screen("acaoSemConexao", connectivity: FixedConnectivity(online: true))
        try online.inspect().find(viewWithAccessibilityIdentifier: PanelTags.menuToday).find(button: T.homeNoticeNoMenuAction).tap()
        #expect(nav.routes == [.menu])
    }

    // MARK: RF-INI-PAINEL Painel

    @Test("[RF-INI-PAINEL-011] C01 e C05 a energia do dia abre o diário de quem está usando")
    func energy() async throws {
        let (v, _) = await screen()
        try v.inspect().find(viewWithAccessibilityIdentifier: PanelTags.energy).find(ViewType.Button.self).tap()
        #expect(nav.routes == [.memberDiary(memberId: "M-GUILHERME")])
    }

    /// Where the old Home had its cards of the next meal, of the next workout and of the first steps (INI-P-25, DEC-319).
    @Test("[RF-INI-PASSOS-001] [RF-INI-PASSOS-002] [RF-INI-RESUMO-004] [RF-INI-RESUMO-008] o painel ficou no lugar dos cartões do Início antigo")
    func panelInPlaceOfTheOldCards() async throws {
        let (v, _) = await screen()
        let all = try texts(v)
        for old in ["Próxima refeição", "Próximo treino", "Primeiros passos"] { #expect(!all.contains { $0.contains(old) }) }
        #expect(has(v, PanelTags.menuToday) && has(v, PanelTags.workoutToday))
    }

    // MARK: RF-INI-PASSOS Primeiros passos

    @Test("[RF-INI-PASSOS-003] C01 dispensar esconde o guia")
    func dismissGuide() async throws {
        let (v, _) = await screen("vazio")
        try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.steps).find(button: T.homeDismiss).tap()
        #expect(!has(v, HomeTags.steps))
    }

    @Test("[RF-INI-PASSOS-003] C02 dispensar vale só para quem dispensou")
    func dismissIsPerMember() async throws {
        // Guilherme dispensou nas preferências dele; Marina, com as próprias (ADR-0070), ainda vê o guia.
        let guilherme = MemberPreferencesStore()
        _ = guilherme.update(firstStepsDismissed: true)
        #expect(!has(await screen("vazio", preferences: guilherme).0, HomeTags.steps))
        #expect(has(await screen("vazio").0, HomeTags.steps))
    }

    // MARK: RF-INI-ATALHO-001 Atalhos no Início

    @Test("[RF-INI-ATALHO-001] C01 atalho de destino abre o destino")
    func destinationShortcut() async throws {
        let (v, _) = await screen(shortcuts: HomeShortcuts.resolve(["assistant"], ordered: Tab.defaultOrder))
        try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.shortcuts).find(ViewType.Button.self).tap()
        #expect(nav.routes.count == 1)
    }

    @Test("[RF-INI-ATALHO-001] C02 atalho de seção abre a seção")
    func sectionShortcut() async throws {
        let (v, _) = await screen(shortcuts: HomeShortcuts.resolve(["health/measurements"], ordered: Tab.defaultOrder))
        try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.shortcuts).find(ViewType.Button.self).tap()
        #expect(nav.routes == [.measurements])
    }

    @Test("[RF-INI-ATALHO-003] C01 e C02 sem escolha, os destinos de Mais viram atalhos, e sem Mais não há nenhum")
    func defaultShortcuts() async throws {
        let more = HomeShortcuts.resolve(nil, ordered: [.home, .nutrition, .health, .assistant, .family], maxBar: 3)
        let (v, _) = await screen(shortcuts: more)
        let area = try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.shortcuts)
        #expect(area.findAll(ViewType.Button.self).count == 3)
        let drawn = area.findAll(ViewType.Text.self).compactMap { try? $0.string() }
        #expect(more.map { Shortcuts.label($0) }.allSatisfy(drawn.contains), "atalhos: \(drawn)")
        #expect(!has(await screen(shortcuts: HomeShortcuts.resolve(nil, ordered: Tab.defaultOrder)).0, HomeTags.shortcuts))
    }

    @Test("[RF-INI-ATALHO-001] C03 sem atalhos não há a área")
    func noShortcuts() async throws {
        #expect(!has(await screen().0, HomeTags.shortcuts))
    }
}
