import MFPDesignSystem
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureHome
@testable import MFPFeatureHomeFakes

/// The panel in the states of the approved prototype (InicioPainel), drawn from the sample family.
@MainActor @Suite(.serialized) struct HomePanelTests {
    init() { T.portuguese = true }

    private final class Seen { var routes: [Route] = [], generated = 0, retried = 0 }
    private let seen = Seen()

    private func panel(_ state: PanelState) -> some View {
        VStack {
            PanelEnergy(state: state) { seen.routes.append($0) }
            HomePanel(state: state, navigate: { seen.routes.append($0) }, generate: { seen.generated += 1 }, retry: { seen.retried += 1 })
        }
    }

    private func panel(_ state: String) -> some View { panel(FakePanel(state: state).panel()) }

    private func has(_ view: some View, _ id: String) -> Bool { (try? view.inspect().find(viewWithAccessibilityIdentifier: id)) != nil }

    /// The widget `id` draws each of `texts`.
    private func says(_ view: some View, _ id: String, _ texts: String..., at: SourceLocation = #_sourceLocation) throws {
        let drawn = try view.inspect().find(viewWithAccessibilityIdentifier: id).findAll(ViewType.Text.self)
            .compactMap { try? $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }.joined(separator: " | ")
        for text in texts { #expect(drawn.contains(text), "\(id): \(drawn)", sourceLocation: at) }
    }

    private func tap(_ view: some View, _ id: String) throws {
        try view.inspect().find(viewWithAccessibilityIdentifier: id).find(ViewType.Button.self).tap()
    }

    @Test("[RF-INI-PAINEL-001] C01 [RF-INI-PAINEL-003] C01 [RF-INI-PAINEL-004] C01 [RF-INI-PAINEL-005] C01 [RF-INI-PAINEL-006] C01 [RF-INI-PAINEL-007] C03 [RF-INI-PAINEL-009] C02 o painel em andamento")
    func ongoing() throws {
        let v = panel("andamento")
        try says(v, PanelTags.energy, "Restam 860 kcal", "1.240 de 2.100 kcal")
        try says(v, PanelTags.diary, "Guilherme", "59%", "Marina", "meta atingida", "Lia", "2 refeições")
        try says(v, PanelTags.menuToday, "Rascunho", "Próxima · Jantar · Salada de grão-de-bico")
        try says(v, PanelTags.workoutToday, "18:00", "1 de 2 feitos")
        try says(v, PanelTags.fullDay, "3 de 5", "Falta o jantar e o treino")
        try says(v, PanelTags.streak, "6 dias", "Família: 1 de 7 dias")
        try says(v, PanelTags.menuWeek, "7 a 13 de dezembro", "7 de 28 refeições registradas", "Escondidinho de abóbora", "Sopa de lentilha")
        try says(v, PanelTags.workoutWeek, "3 treinos")
        try says(v, PanelTags.goals, "60%", "Chegar a 80 kg", "+1 da família")
        #expect(!has(v, PanelTags.celebration))
    }

    @Test("[RF-INI-PAINEL-012] C01 e C03 o cardápio da semana, com o selo de rascunho")
    func draftWeek() throws { try says(panel("andamento"), PanelTags.menuWeek, "Rascunho", "7 a 13 de dezembro", "7 de 28 refeições registradas") }

    @Test("[RF-INI-PAINEL-001] C04 [RF-INI-PAINEL-005] C02 [RF-INI-PAINEL-012] C05 cada widget leva ao módulo dono")
    func owners() throws {
        let v = panel("andamento")
        for id in [PanelTags.menuToday, PanelTags.workoutToday, PanelTags.fullDay, PanelTags.menuWeek, PanelTags.workoutWeek, PanelTags.goals] { try tap(v, id) }
        #expect(seen.routes == [.menuToday, .workouts, .diary, .menu, .workouts, .goals])
    }

    @Test("[RF-INI-PAINEL-005] C03 a semana sem treinos")
    func emptyWeek() throws { try says(panel("vazio"), PanelTags.workoutWeek, "Nenhum treino nesta semana") }

    @Test("[RF-INI-PAINEL-011] C02 acima da meta, sem o jantar faltando")
    func overTarget() throws {
        let v = panel("acimaDaMeta")
        try says(v, PanelTags.energy, "Acima +150 kcal")
        try says(v, PanelTags.fullDay, "4 de 5", "Falta o treino")
    }

    @Test("[RF-INI-PAINEL-011] C03 o resumo do dia é só de quem está usando")
    func energyIsOwn() throws {
        let v = panel(FakePanel(state: "andamento").panel(me: "M-MARINA"))
        try says(v, PanelTags.energy, "Restam 0 kcal", "1.800 de 1.800 kcal")
        let drawn = try v.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }
        #expect(!drawn.contains { $0.contains("860 kcal") })
    }

    @Test("[RF-INI-PAINEL-011] C04 sem meta não há resumo do dia")
    func noTargetNoEnergy() {
        let v = panel(FakePanel(state: "andamento").panel(me: "M-LIA"))
        #expect(!has(v, PanelTags.energy))
        #expect(has(v, PanelTags.diary))
    }

    @Test("[RF-INI-PAINEL-007] C01 e C04 [RF-INI-PAINEL-009] C03 o dia feito comemora")
    func done() throws {
        let v = panel("feito")
        try says(v, PanelTags.fullDay, "Completo")
        try says(v, PanelTags.celebration, "Dia completo!", "Sua sequência chegou a 7 dias")
        try says(v, PanelTags.streak, "7 dias", "Hoje completo")
    }

    @Test("[RF-INI-PAINEL-008] C03 a sequência zerada mostra o recorde")
    func streakLost() throws { try says(panel("sequenciaZerada"), PanelTags.streak, "0 dias", "Recorde: 12 dias") }

    @Test("[RF-INI-PAINEL-009] C01 tudo vazio, com a ação que enche cada widget")
    func empty() throws {
        let v = panel("vazio")
        #expect(!has(v, PanelTags.energy))
        try says(v, PanelTags.diary, "Registre a primeira refeição")
        try says(v, PanelTags.menuToday, "Sem cardápio esta semana")
        try says(v, PanelTags.fullDay, "0 de 3", "Registre 3 refeições")
        try says(v, PanelTags.streak, "0 dias", "Complete o primeiro dia")
        try says(v, PanelTags.goals, "Nenhum objetivo", "Criar objetivo")
        try tap(v, PanelTags.menuToday)
        #expect(seen.generated == 1)
        try tap(v, PanelTags.diary)
        try tap(v, PanelTags.goals)
        #expect(seen.routes == [.diary, .goalCreate])
    }

    @Test("[RF-INI-PAINEL-002] C01 e C04 um anel por membro, lido com o estado dele")
    func ringLabels() throws {
        let rings = try panel("andamento").inspect().find(viewWithAccessibilityIdentifier: PanelTags.diary).findAll(ViewType.Button.self)
        let labels = try rings.map { try $0.accessibilityLabel().string() }
        #expect(labels.count == 3)
        for (label, text) in zip(labels, ["Guilherme, 1.240 de 2.100 calorias", "Marina, 1.800 de 1.800 calorias", "Lia, 2 de 4 refeições"]) { #expect(label.contains(text)) }
    }

    @Test("[RF-INI-PAINEL-002] C03 cada anel abre o diário daquele membro")
    func ringOpensDiary() throws {
        let rings = try panel("andamento").inspect().find(viewWithAccessibilityIdentifier: PanelTags.diary).findAll(ViewType.Button.self)
        try rings[1].tap()
        #expect(seen.routes == [.memberDiary(memberId: "M-MARINA")])
    }

    @Test("[RF-INI-PAINEL-004] C02 voltar ao treino em andamento")
    func resume() throws {
        let v = panel("treinoEmAndamento")
        try says(v, PanelTags.workoutToday, "Em andamento", "Voltar ao treino")
        try tap(v, PanelTags.workoutToday)
        #expect(seen.routes == [.workoutInProgress(workoutId: "W-TREINO-A")])
    }

    @Test("[RF-INI-PAINEL-004] C02 a sessão aberta em outro aparelho não tem para onde voltar: o widget abre Treinos")
    func ongoingElsewhere() throws {
        var state = FakePanel(state: "treinoEmAndamento").panel()
        state.health = .ready(FakePanel(state: "treinoEmAndamento").health(SummaryPeriod(today: LocalDate(2026, 12, 8))))
        let v = panel(state)
        try says(v, PanelTags.workoutToday, "Em andamento")
        let drawn = try v.inspect().find(viewWithAccessibilityIdentifier: PanelTags.workoutToday)
        #expect((try? drawn.find(text: "Voltar ao treino")) == nil)
        try tap(v, PanelTags.workoutToday)
        #expect(seen.routes == [.workouts])
    }

    @Test("[RF-INI-PASSOS-004] C04 Criar objetivo do guia abre a criação do próprio objetivo")
    func guideCreatesGoal() throws {
        let fake = FakePanel(state: "guiaSaude"), period = SummaryPeriod(today: LocalDate(2026, 12, 8))
        var nutrition = fake.nutrition(period).setup
        nutrition.adultsWithTargets = nutrition.adults; nutrition.recipesReady = nutrition.recipesRequired
        nutrition.everHadMenu = true; nutrition.loggedAnyMeal = true
        let facts = GuideFacts(isAdmin: true, otherMembers: 2, ownConversations: 1, assistantLaunched: true, nutrition: nutrition, health: fake.health(period).setup)
        let tabs = try #require(setupGuide(facts, dismissed: false))
        try GuideCard(tabs: tabs, me: "M-GUILHERME", navigate: { seen.routes.append($0) }, dismiss: {}).inspect().find(button: "Criar").tap()
        #expect(seen.routes == [.goalCreate])
    }

    @Test("[RF-INI-RESUMO-007] C01 [RF-INI-PAINEL-007] C05 [RF-INI-PAINEL-008] C08 Saúde com erro não derruba a Alimentação, e a sequência não aparece zerada")
    func healthError() throws {
        let v = panel("erroSaude")
        try says(v, PanelTags.workoutToday, "Não foi possível carregar os treinos")
        try says(v, PanelTags.streak, "Não foi possível carregar a sequência")
        try says(v, PanelTags.diary, "Marina")
        try says(v, PanelTags.menuWeek, "7 de 28 refeições registradas")
        #expect(!has(v, PanelTags.workoutWeek))
        #expect(try v.inspect().findAll(ViewType.Text.self).allSatisfy { try $0.string() != "0 dias" })
        try tap(v, PanelTags.workoutToday)
        #expect(seen.retried == 1)
    }

    @Test("um widget que demora não mostra número")
    func late() {
        var state = FakePanel(state: "andamento").panel()
        state.health = .loading
        #expect(!has(panel(state), PanelTags.fullDay))
        #expect(has(panel(state), PanelTags.diary))
    }

    @Test("[RF-APP-DADOS-001] C04 o esqueleto anuncia uma vez e tem o lugar dos cinco primeiros widgets")
    func skeleton() throws {
        let order = FakePanel().panel().order
        let v = VStack { PanelSkeleton(order: order) }
        #expect(try v.inspect().find(viewWithAccessibilityIdentifier: HomeTags.loading).accessibilityLabel().string() == "Carregando o Início")
        // The day summary, then the diary, today's menu, today's workout, the full day and the streak.
        #expect(try v.inspect().findAll(MfpWidgetSkeleton.self).count == 1 + 5)
    }

    @Test("[RF-INI-PASSOS-004] C01 o guia abre no primeiro módulo com passos e a ação leva à tela")
    func guide() throws {
        let fake = FakePanel(state: "guiaAlimentacao"), period = SummaryPeriod(today: LocalDate(2026, 12, 8))
        let facts = GuideFacts(isAdmin: true, otherMembers: 2, ownConversations: 1, assistantLaunched: true, nutrition: fake.nutrition(period).setup, health: fake.health(period).setup)
        let tabs = try #require(setupGuide(facts, dismissed: false))
        var dismissed = 0
        let v = GuideCard(tabs: tabs, me: "M-GUILHERME", navigate: { seen.routes.append($0) }, dismiss: { dismissed += 1 })
        try says(v, HomeTags.steps, "Prepare a alimentação", "1 de 2 adultos", "4 de 7 receitas", "Nenhum cardápio ainda", "Alimentação", "Saúde")
        try v.inspect().find(button: "Calcular").tap()
        try v.inspect().find(button: "Dispensar").tap()
        #expect(seen.routes == [.memberTargets(memberId: "M-GUILHERME")])
        #expect(dismissed == 1)
    }
}
