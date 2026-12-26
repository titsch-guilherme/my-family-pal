import Foundation
import MFPDesignSystem
import MFPNavigation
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

private func at(_ h: Int, _ m: Int = 0) -> LocalDateTime { LocalDateTime(date: LocalDate(2026, 12, 8), hour: h, minute: m) }

/// Records which member's plan was read (RF-INI-RESUMO-004 C03) and lets a test change one count.
private struct Spying: HomeGateway {
    let inner: FakeHomeGateway
    var workouts: Int?
    let members = Members()
    actor Members { var ids: [String] = []; func add(_ id: String) { ids.append(id) } }
    func myContext() async throws -> HomeContext { try await inner.myContext() }
    func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? { try await inner.weekMenu(familyId: familyId, weekStart: weekStart) }
    func failedInvites(familyId: String) async throws -> [FailedInvite] { try await inner.failedInvites(familyId: familyId) }
    func workoutPlan(familyId: String, memberId: String) async throws -> WorkoutPlanView? {
        await members.add(memberId); return try await inner.workoutPlan(familyId: familyId, memberId: memberId)
    }
    func otherMembers(familyId: String, memberId: String) async throws -> Int { try await inner.otherMembers(familyId: familyId, memberId: memberId) }
    func recipes(familyId: String) async throws -> Int { try await inner.recipes(familyId: familyId) }
    func ownWorkouts(familyId: String, memberId: String) async throws -> Int {
        if let workouts { return workouts }
        return try await inner.ownWorkouts(familyId: familyId, memberId: memberId)
    }
    func ownConversations() async throws -> Int? { try await inner.ownConversations() }
}

@MainActor @Suite(.serialized) struct HomeScreenTests {
    init() { T.portuguese = true }

    private let nav = Recorder()

    private func screen(_ state: String? = nil, clock: LocalDateTime? = nil, gateway: (any HomeGateway)? = nil,
                        preferences: MemberPreferencesStore = MemberPreferencesStore(), shortcuts: [ShortcutOption] = [],
                        start: Bool = true) async -> (HomeView, HomeModel) {
        let time = clock ?? FakeHomeGateway.timeOf(state)
        let model = HomeModel(gateway: gateway ?? FakeHomeGateway(state: state), preferences: preferences, clock: { time })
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
        let (v, _) = await screen("familiaNova")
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

    @Test("[RF-INI-RESUMO-001] C08 o avatar leva ao próprio perfil")
    func avatar() async throws {
        let (v, _) = await screen()
        try v.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == T.profileTitle }).tap()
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
        #expect(all.contains { $0.uppercased().contains("1 DE 2") })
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

    // MARK: RF-INI-RESUMO-003 Próxima refeição

    @Test("[RF-INI-RESUMO-003] C01 C07 refeição da janela com o selo de rascunho")
    func dinnerDraft() async throws {
        let all = try texts(await screen().0)
        #expect(all.contains("Salada de grão-de-bico"))
        #expect(all.contains("Rascunho"))
    }

    @Test("[RF-INI-RESUMO-003] C02 ao trocar de janela mostra o almoço")
    func lunch() async throws {
        let all = try texts(await screen(clock: at(12, 30)).0)
        #expect(all.contains("Frango ao curry com arroz"))
        #expect(!all.contains("Salada de grão-de-bico"))
    }

    @Test("[RF-INI-RESUMO-003] C03 às 21h59 ainda é o jantar")
    func lateDinner() async throws {
        #expect(try texts(await screen(clock: at(21, 59)).0).contains("Salada de grão-de-bico"))
    }

    @Test("[RF-INI-RESUMO-003] C04 a janela que não está no cardápio mostra a próxima do cardápio")
    func windowNotInMenu() async throws {
        // 16:00, lanche da tarde: o cardápio só tem almoço e jantar; vem o jantar.
        #expect(try texts(await screen(clock: at(16)).0).contains("Salada de grão-de-bico"))
    }

    @Test("[RF-INI-RESUMO-003] C06 às 23h é o lanche da noite do cardápio")
    func lateSnack() async throws {
        #expect(try texts(await screen("lancheDaNoite").0).contains("Iogurte com granola"))
    }

    @Test("[RF-INI-RESUMO-003] C08 semana sem cardápio não mostra a refeição")
    func noMenu() async throws {
        #expect(!has(await screen("familiaNova").0, HomeTags.meal))
    }

    // MARK: RF-INI-RESUMO-004 Próximo treino

    @Test("[RF-INI-RESUMO-004] C01 o próximo treino com o dia e a hora")
    func nextWorkout() async throws {
        let all = try texts(await screen().0)
        #expect(all.contains("Treino A — Peito e tríceps"))
        #expect(all.contains { $0.uppercased().contains("AMANHÃ 18:00") })
    }

    @Test("[RF-INI-RESUMO-004] C02 sem plano de treino não mostra o cartão")
    func noPlan() async throws {
        #expect(!has(await screen("familiaNova").0, HomeTags.workout))
    }

    @Test("[RF-INI-RESUMO-004] C03 o treino lido é só o do próprio membro")
    func ownWorkout() async throws {
        let spy = Spying(inner: FakeHomeGateway())
        let (v, _) = await screen(gateway: spy)
        #expect(try texts(v).contains("Treino A — Peito e tríceps"))
        #expect(Set(await spy.members.ids) == ["M-GUILHERME"])
    }

    // MARK: RF-INI-RESUMO-005 Entrada do assistente

    @Test("[RF-INI-RESUMO-005] C01 a entrada do assistente abre o Assistente")
    func assistantEntry() async throws {
        let (v, _) = await screen()
        try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.assistant).find(ViewType.Button.self).tap()
        #expect(nav.routes == [.assistant])
    }

    // MARK: RF-INI-RESUMO-007 Carregando e falhas

    @Test("[RF-INI-RESUMO-007] C05 carregando pela primeira vez mostra os marcadores")
    func firstLoad() async throws {
        let (v, m) = await screen("carregando", start: false)
        let task = Task { await m.start(HomeLaunched()) }
        await Task.yield()
        #expect(has(v, HomeTags.loading))
        task.cancel()
    }

    // MARK: RF-INI-PASSOS Primeiros passos

    @Test("[RF-INI-PASSOS-001] C01 família recém-criada vê os quatro passos na tela")
    func newFamilySteps() async throws {
        let (v, _) = await screen("familiaNova")
        #expect(has(v, HomeTags.steps))
        let steps = [T.homeStepAddMembers, T.homeStepFirstRecipe, T.homeStepFirstWorkout, T.homeStepTalkToAssistant]
        #expect(try texts(v).filter(steps.contains) == steps)
    }

    @Test("[RF-INI-PASSOS-001] C03 quem entra numa família já organizada não vê os primeiros passos")
    func organizedFamily() async throws {
        let (v, m) = await screen()
        #expect(m.context.value != nil && !has(v, HomeTags.steps))
        #expect(try !texts(v).contains(T.homeStepsTitle))
    }

    @Test("[RF-INI-PASSOS-001] C02 cada passo leva à tela certa")
    func stepRoutes() async throws {
        let (v, _) = await screen("familiaNova")
        for label in [T.homeStepAddMembers, T.homeStepFirstRecipe, T.homeStepFirstWorkout, T.homeStepTalkToAssistant] { try tap(v, label) }
        #expect(nav.routes == [.family, .recipeCreate, .workouts, .assistant])
    }

    @Test("[RF-INI-PASSOS-002] C01 o passo feito sai da lista")
    func stepDone() async throws {
        let all = try texts(await screen("passoFeito").0)
        #expect(!all.contains(T.homeStepFirstRecipe))
        #expect(all.contains(T.homeStepFirstWorkout))
    }

    @Test("[RF-INI-PASSOS-002] C02 treino cadastrado tira o passo do treino")
    func workoutDone() async throws {
        let all = try texts(await screen("familiaNova", gateway: Spying(inner: FakeHomeGateway(state: "familiaNova"), workouts: 1)).0)
        #expect(!all.contains(T.homeStepFirstWorkout))
        #expect(all.contains(T.homeStepAddMembers))
    }

    @Test("[RF-INI-PASSOS-002] C03 todos os passos concluídos escondem a área")
    func allDone() async throws {
        #expect(!has(await screen().0, HomeTags.steps))
    }

    @Test("[RF-INI-PASSOS-003] C01 dispensar esconde os primeiros passos")
    func dismissSteps() async throws {
        let (v, m) = await screen("familiaNova")
        try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.steps).find(button: T.homeDismiss).tap()
        #expect(m.steps.value.map { $0 == nil } == true)
        #expect(!has(v, HomeTags.steps))
    }

    @Test("[RF-INI-PASSOS-003] C02 dispensar vale só para quem dispensou")
    func dismissIsPerMember() async throws {
        // Guilherme dispensou nas preferências dele; Ana, com as próprias preferências (ADR-0070), ainda vê os passos.
        let guilherme = MemberPreferencesStore()
        _ = guilherme.update(firstStepsDismissed: true)
        let (ana, _) = await screen("familiaNova", preferences: MemberPreferencesStore())
        #expect(has(ana, HomeTags.steps))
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

    @Test("[RF-INI-ATALHO-001] C03 sem atalhos não há a área")
    func noShortcuts() async throws {
        #expect(!has(await screen().0, HomeTags.shortcuts))
    }
}
