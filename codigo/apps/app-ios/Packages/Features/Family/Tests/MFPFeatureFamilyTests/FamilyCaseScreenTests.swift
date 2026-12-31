import Foundation
import MFPConfig
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// Screens of the family on iOS, mocked layer: what each role reads on the screen and which buttons exist. They prove the
// cases of the E2E journey `03-convites-com-aceite-pelo-web`, written while it was off on iOS (DEC-613) and kept now that
// it is back (DEC-618). The texts are written
// here as the person reads them, so a button that loses its text or its rule fails.

private struct NoNavigation: Navigator {
    func go(to route: Route) {}
}

/// One list per link: ViewInspector does not look inside the labels of the links by itself.
@MainActor private func linkTexts(_ view: some View) throws -> [[String]] {
    try view.inspect().findAll(ViewType.NavigationLink.self).map {
        try $0.labelView().findAll(ViewType.Text.self).map { try $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }
    }
}

/// Every text the person reads on the screen, the ones inside the links included.
@MainActor private func plainTexts(_ view: some View) throws -> [String] {
    try view.inspect().findAll(ViewType.Text.self).map { try $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }
        + linkTexts(view).flatMap { $0 }
}

@MainActor private func has(_ button: String, _ view: some View) -> Bool {
    (try? view.inspect().find(button: button)) != nil
}

@MainActor @Suite(.serialized) struct FamilyCaseScreenTests {
    init() { T.portuguese = true }

    private func member(_ id: String, seenBy user: String) async -> MemberView {
        MemberView(model: await World(user).loaded(id), navigator: NoNavigation())
    }

    private func list(_ w: World) async -> FamilyListView {
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        return FamilyListView(model: model, navigator: NoNavigation())
    }

    private func form(_ w: World = World(), dependent: Bool = false) -> (AddMemberModel, AddMemberView) {
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        if dependent { model.dependent = true } // untouched, the box stays as the app opens it
        return (model, AddMemberView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), onDependentCreated: { _ in }))
    }

    // MARK: RF-IDF-FAMILIA-002 A failure that passes, on the profile

    @Test("[RF-IDF-FAMILIA-002] C03 a falha passageira ao abrir o perfil oferece nova tentativa, sem dizer que o membro não existe (DIV-2490)")
    func passingFailureOffersRetry() async throws {
        let w = World(), gateway = FlakyGateway(base: w.gateway)
        gateway.connection.failure = FamilyError(.network)
        let model = MemberModel(memberId: "m-lia1", useCases: FamilyUseCases(gateway: gateway), flash: w.flash, session: w.session)
        await model.refresh()
        let screen = MemberView(model: model, navigator: NoNavigation())
        let drawn = try plainTexts(screen)
        #expect(drawn.contains("Não foi possível carregar os membros") && !drawn.contains("Membro não encontrado"))
        gateway.connection.failure = nil
        try screen.inspect().find(button: "Tentar de novo").tap()
        for _ in 0..<200 where model.state.value == nil { try await Task.sleep(for: .milliseconds(10)) }
        #expect(model.state.value?.member.memberId == "m-lia1")
    }

    @Test("[RF-IDF-FAMILIA-002] C03 quem não está na família lê \"Membro não encontrado\", sem nova tentativa")
    func goneMemberHasNoRetry() async throws {
        let w = World(), gateway = FlakyGateway(base: w.gateway)
        gateway.connection.failure = FamilyError(.forbidden, "not-a-family-member")
        let model = MemberModel(memberId: "m-lia1", useCases: FamilyUseCases(gateway: gateway), flash: w.flash, session: w.session)
        await model.refresh()
        let screen = MemberView(model: model, navigator: NoNavigation())
        #expect(try plainTexts(screen).contains("Membro não encontrado") && !has("Tentar de novo", screen))
    }

    // MARK: RF-IDF-CONVITE-001 Add member form

    @Test("[RF-IDF-CONVITE-001] C01 Formulário de adicionar membro: only the name and the unchecked \"É dependente\"")
    func formFields() throws {
        let (_, screen) = form()
        let drawn = try plainTexts(screen)
        #expect(drawn.contains("Nome") && drawn.contains("É dependente"))
        #expect(try !screen.inspect().find(ViewType.Toggle.self).isOn())
        #expect(try screen.inspect().findAll(ViewType.TextField.self).count == 1)
        for absent in ["E-mail", "Telefone", "Papel", "Canal"] { #expect(!drawn.contains(absent), "\(absent)") }
    }

    @Test("[RF-IDF-CONVITE-001] C02 Botão principal para adulto: \"Compartilhar convite\" and the note about the link")
    func adultButton() throws {
        let (_, screen) = form()
        #expect(has("Compartilhar convite", screen) && !has("Adicionar à família", screen))
        #expect(try plainTexts(screen).contains("Você envia o link pelo app que preferir (WhatsApp, SMS, e-mail ou outro). A pessoa entra com a conta Google dela."))
    }

    @Test("[RF-IDF-CONVITE-001] C03 Botão principal para dependente: \"Adicionar à família\" and the note about the profile")
    func dependentButton() throws {
        let (_, screen) = form(dependent: true)
        #expect(has("Adicionar à família", screen) && !has("Compartilhar convite", screen))
        #expect(try plainTexts(screen).contains { $0.hasPrefix("Não precisa de conta Google nem de convite.") })
    }

    @Test("[RF-IDF-CONVITE-001] C04 Aviso ao marcar \"É dependente\": the notice shows only with the box checked")
    func dependentNotice() throws {
        let notice = "Você é responsável pelo perfil e pelos dados deste dependente."
        #expect(try !plainTexts(form().1).joined(separator: "\n").contains(notice))
        #expect(try plainTexts(form(dependent: true).1).joined(separator: "\n").contains(notice))
    }

    @Test("[RF-IDF-CONVITE-001] C05 Nome obrigatório: the main button is off until there is a name")
    func nameRequired() throws {
        let (model, screen) = form()
        model.name = "   "
        #expect(try screen.inspect().find(button: "Compartilhar convite").isDisabled())
        model.name = "Rafa"
        #expect(try !screen.inspect().find(button: "Compartilhar convite").isDisabled())
    }

    // MARK: Family list

    @Test("[RF-IDF-CONVITE-003] C01 Membro pendente aparece na lista: badge and description after sharing")
    func pendingOnTheList() async throws {
        let w = World()
        let (model, _) = form(w)
        model.name = "Rafa"
        guard case .shared? = await model.submit() else { Issue.record("expected the share sheet"); return }
        let rows = try linkTexts(await list(w))
        let rafa = try #require(rows.first { $0.contains("Rafa") })
        #expect(rafa.contains("Pendente") && rafa.contains("Convite compartilhado · aguardando"))
    }

    @Test("[RF-IDF-FAMILIA-002] C02 Lista vista por um membro sem papel de administrador: no pending member, adds only dependents")
    func listSeenByMember() async throws {
        let seen = try plainTexts(await list(World("u-marina")))
        #expect(seen.contains("Você gerencia os perfis dos dependentes. Dependentes não precisam de conta Google."))
        #expect(seen.contains("Menor de idade · gerenciado por você"))
        #expect(seen.contains("Adicionar dependente") && !seen.contains("Adicionar membro"))
        #expect(!seen.contains("Pendente"))
        // The same family, seen by the admin, has the pending members: the member's list hides them.
        let admin = try plainTexts(await list(World()))
        #expect(admin.contains("Pendente") && admin.contains("Adicionar membro"))
    }

    // MARK: Profiles

    @Test("[RF-IDF-MEMBRO-010] C01 Interface esconde ações não permitidas: the Member role sees no action over another adult")
    func memberSeesNoActions() async throws {
        let denied = ["Tornar administrador", "Remover papel de administrador", "Remover da família"]
        let guilherme = await member("m-guilherme", seenBy: "u-marina")
        for action in denied { #expect(!has(action, guilherme), "\(action)") }
        // The admin sees them on Marina's profile: the buttons exist, the role hides them.
        let marina = await member("m-marina1", seenBy: "u-guilherme")
        #expect(has("Tornar administrador", marina) && has("Remover da família", marina))
    }

    @Test("[RF-IDF-MEMBRO-010] C02 Servidor recusa mesmo sem a interface: the screen says so and the profile stays as it was")
    func refusedActionShowsOnScreen() async throws {
        let model = await World("u-marina").loaded("m-guilherme")
        let screen = MemberView(model: model, navigator: NoNavigation())
        let before = try plainTexts(screen)
        #expect(!(await model.changeRole(.member)))
        let after = try plainTexts(screen)
        #expect(after.filter { !before.contains($0) } == ["Não foi possível concluir. Verifique a conexão e tente de novo."])
        #expect(before.allSatisfy(after.contains))
    }

    @Test("[RF-IDF-AUTH-010] C01 Itens no perfil: leave the family, sign out and delete the account")
    func ownProfileItems() async throws {
        let own = await member("m-marina1", seenBy: "u-marina")
        for action in ["Sair da família", "Sair da conta", "Excluir conta"] { #expect(has(action, own), "\(action)") }
    }
}
