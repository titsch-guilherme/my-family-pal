import SwiftUI
import Testing
import ViewInspector
@testable import MFPDesignSystem
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

/// DIV-2163 (the DIV-2098 of Android): a first read that fails shows the error with "Tentar de novo", in every screen of
/// Objetivos and Medidas (RN-APP-DADOS-007).
@Suite("DIV-2163 A primeira leitura falha em Objetivos e Medidas", .serialized) @MainActor struct TentarDeNovoTests {
    typealias G = FakeGoalsGateway
    init() { T.portuguese = true }

    private func texts(_ v: some View) throws -> [String] {
        try v.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    /// Fails, says so, and reads again from the button.
    private func check<V: View>(_ w: World, _ model: GoalsActionModel, _ screen: () -> V) async throws {
        await w.gateway.setOffline(true)
        await model.refresh()
        #expect(model.state == .failed(GoalsError(.network)))
        #expect(try texts(screen()).contains("Não foi possível carregar. Tente de novo em instantes."))
        #expect(try texts(screen()).contains("Tentar de novo"))
        // The only button: the bar at the bottom needs the data.
        #expect(try screen().inspect().findAll(MfpButton.self).count == 1)
        // Still without network: the error comes back, never an empty screen.
        await model.retry()
        #expect(model.canRetry)
        await w.gateway.setOffline(false)
        try screen().inspect().find(button: "Tentar de novo").tap()
        for _ in 0..<200 where model.data == nil { try await Task.sleep(for: .milliseconds(5)) }
        #expect(model.data?.member.memberId == G.guilherme)
        #expect(try !texts(screen()).contains("Tentar de novo"))
    }

    @Test("[RF-SAU-OBJETIVO-001] A lista de objetivos mostra o erro e lê de novo")
    func list() async throws {
        let w = World()
        let m = GoalsListModel(useCases: w.useCases, session: GoalsSession())
        try await check(w, m) { GoalsListView(model: m, sectionNav: AnyView(EmptyView())) }
    }

    @Test("[RF-SAU-OBJETIVO-002] Novo objetivo não abre os passos sem saber de quem são os dados")
    func form() async throws {
        let w = World()
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession())
        try await check(w, m) { GoalFormView(model: m, sectionNav: AnyView(EmptyView())) }
    }

    @Test("[RF-SAU-PROGRESSO-005] A avaliação corporal mostra o erro e lê de novo")
    func assessment() async throws {
        let w = World()
        let m = AssessmentModel(useCases: w.useCases, session: GoalsSession())
        try await check(w, m) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-001] Medidas e o progresso mostram o erro e leem de novo")
    func measures() async throws {
        let w = World()
        let measures = MeasuresModel(useCases: w.useCases, session: GoalsSession())
        try await check(w, measures) { MeasuresView(model: measures, sectionNav: AnyView(EmptyView())) }
        let progress = ProgressModel(useCases: w.useCases, session: GoalsSession(), subject: .measure(.bodyWeight))
        try await check(w, progress) { ProgressDetailView(model: progress, sectionNav: AnyView(EmptyView())) }
    }

    @Test("[RF-SAU-PROGRESSO-001] A tela de quem saiu da família não oferece tentar de novo com os dados de quem usa o app")
    func whoLeft() async throws {
        let w = World()
        let m = ProgressModel(useCases: w.useCases, session: GoalsSession(memberId: G.marina), subject: .measure(.bodyWeight))
        await m.refresh()
        await w.gateway.removeMember(G.marina)
        await m.refresh()
        #expect(m.state == .failed(.forbidden) && !m.canRetry)
        await m.retry()
        #expect(m.data == nil)
    }
}
