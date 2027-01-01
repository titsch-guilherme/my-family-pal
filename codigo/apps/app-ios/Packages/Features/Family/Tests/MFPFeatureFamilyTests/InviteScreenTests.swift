import Foundation
import MFPConfig
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// Accept screen of an account link invite on iOS, mocked layer (DEC-482): the SwiftUI screen is built with the model and
// the in-memory gateway and read and tapped with ViewInspector. It replaces the E2E of these cases on iOS while the dev
// app does not receive the invite link. The model rules are in AccountLinkInviteTests (unit layer).

@MainActor private final class RecordedNavigation: Navigator {
    private(set) var routes: [Route] = []
    private(set) var familyChanges = 0
    func go(to route: Route) { routes.append(route) }
    func familyChanged() async { familyChanges += 1 }
    /// The app opens the Home after it erases the previous family.
    func arrived() async { for _ in 0..<200 where routes.isEmpty { try? await Task.sleep(for: .milliseconds(5)) } }
}

@MainActor @Suite(.serialized) struct AccountLinkInviteScreenTests {
    private let navigation = RecordedNavigation()

    init() { T.portuguese = true }

    /// Guilherme shares the link of Lia's profile and another account opens it.
    private func open(as user: String) async throws -> (World, InviteModel, InviteView) {
        let w = World()
        let lia = await w.loaded("m-lia1")
        await lia.inviteAccountLink()
        let token = try #require(lia.share?.url).lastPathComponent
        await w.gateway.setCurrentUser(user)
        let model = w.invite(token)
        await model.refresh()
        return (w, model, InviteView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), navigator: navigation))
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).map { try $0.string() }
    }

    @Test("[RF-IDF-CONVITE-014] C02 Aceitar convite de vínculo: the screen names Lia and the inviter, and the button links the account")
    func acceptsOnScreen() async throws {
        let (w, model, screen) = try await open(as: "u-pedro")
        let drawn = try texts(screen).joined(separator: "\n")
        #expect(drawn.contains(T.acceptLinkOverline("Guilherme")))
        #expect(drawn.contains(T.acceptLinkTitle("Lia")))
        #expect(drawn.contains(T.acceptLinkLead("Guilherme", "Lia")))
        #expect(!drawn.contains(T.acceptLinkInFamilyTitle))

        try screen.inspect().find(button: T.acceptLink).tap()
        for _ in 0..<200 where !model.accepted { try await Task.sleep(for: .milliseconds(10)) }
        #expect(model.accepted)
        let lia = try #require(await w.gateway.member("m-lia1"))
        #expect(lia.userId == "u-pedro" && lia.kind == .dependent)
    }

    @Test("[RF-IDF-CONVITE-014] C03 Conta já participa de família: the screen explains it, offers another account and links nothing")
    func accountInFamilyOnScreen() async throws {
        let (w, _, screen) = try await open(as: "u-marina")
        let drawn = try texts(screen)
        #expect(drawn.contains(T.acceptLinkInFamilyTitle))
        #expect(drawn.contains(T.acceptLinkInFamilyBody("Lia")))
        #expect(throws: (any Error).self) { try screen.inspect().find(button: T.acceptLink) }
        _ = try screen.inspect().find(button: T.acceptOtherAccount)

        try screen.inspect().find(button: T.acceptGoToApp).tap()
        #expect(navigation.routes == [.home])
        #expect(navigation.familyChanges == 0)
        #expect(await w.gateway.member("m-lia1")?.userId == nil)
    }

    @Test("[RF-IDF-CONVITE-011] C01 (DIV-2772) sem sessão, \"Ir para o app\" não abre a área principal")
    func unavailableWithoutSession() async throws {
        for signedIn in [false, true] {
            let w = World(signedIn: signedIn)
            let model = w.invite("nao-existe")
            await model.refresh()
            #expect(model.state == .unavailable)
            try InviteView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), navigator: navigation)
                .inspect().find(button: T.acceptGoToApp).tap()
            #expect(navigation.routes == (signedIn ? [.home] : []))
        }
    }
}

// Join invite screens on iOS, mocked layer (DEC-482): cases that E2E does not reach while the dev app does not receive
// the invite link. The sign-in is the in-memory session, as if the person had finished the Google sign-in.
@MainActor @Suite(.serialized) struct JoinInviteScreenTests {
    private let navigation = RecordedNavigation()

    init() { T.portuguese = true }

    private func screen(_ model: InviteModel) -> InviteView {
        InviteView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), navigator: navigation)
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).map { try $0.string() }
    }

    private func wait(_ model: InviteModel) async throws {
        for _ in 0..<200 where !model.accepted { try await Task.sleep(for: .milliseconds(10)) }
    }

    @Test("[RF-IDF-CONVITE-010][RF-IDF-AUTH-005] CONVITE-010 C01 e AUTH-005 C02: \"Entrar com Google e aceitar\" aceita o convite e vai para o Início")
    func signInAcceptsAndGoesHome() async throws {
        let w = World("u-pedro", signedIn: false)
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        let view = screen(model)
        try view.inspect().find(button: T.acceptSignInAndAccept).tap()
        try await wait(model)
        #expect(await w.gateway.member("m-pedro2")?.status == .active)
        try view.inspect().find(where: { (try? $0.callOnChange(oldValue: false, newValue: model.accepted)) != nil })
        await navigation.arrived()
        #expect(navigation.routes == [.home])
        #expect(navigation.familyChanges == 1)
    }

    @Test("[RF-IDF-FAMILIA-001] C03 Desistir e usar um convite: na tela \"Criar sua família\", sem criar, o convite aberto é aceito sem conflito de família")
    func inviteInsteadOfCreating() async throws {
        let w = World("u-pedro")
        let create = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await create.refresh()
        let drawn = try texts(CreateFamilyView(model: create, navigator: navigation))
        #expect(drawn.contains(T.createTitle))
        #expect(drawn.contains(T.createInviteBody))

        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        let view = screen(model)
        #expect(throws: (any Error).self) { try view.inspect().find(button: T.acceptSwitch) }
        try view.inspect().find(button: T.acceptAccept).tap()
        try await wait(model)
        #expect(await w.gateway.familyId(ofUser: "u-pedro") == "f-1")
        #expect(await w.gateway.member("m-pedro2")?.status == .active)
    }

    @Test("[RF-IDF-CONVITE-010] C02 com sessão e sem família, \"Aceitar convite\" entra na família e vai para o Início")
    func acceptsWithSession() async throws {
        let w = World("u-pedro")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        let view = screen(model)
        #expect(throws: (any Error).self) { try view.inspect().find(button: T.acceptSignInAndAccept) }
        try view.inspect().find(button: T.acceptAccept).tap()
        try await wait(model)
        #expect(await w.gateway.member("m-pedro2")?.status == .active)
        try view.inspect().find(where: { (try? $0.callOnChange(oldValue: false, newValue: model.accepted)) != nil })
        await navigation.arrived()
        #expect(navigation.routes == [.home])
        #expect(navigation.familyChanges == 1)
    }

    @Test("[RF-IDF-CONVITE-013] C01 a tela diz de qual família a conta participa e oferece trocar ou manter")
    func otherFamily() async throws {
        let w = World("u-casey")
        let current = try await w.useCases.createFamily(name: "Família de Casey")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        let view = screen(model)
        let drawn = try texts(view)
        #expect(drawn.contains(T.acceptOtherTitle("Família de Casey")))
        #expect(drawn.contains(T.acceptOtherBody))
        _ = try view.inspect().find(button: T.acceptSwitch)
        try view.inspect().find(button: T.acceptKeep).tap()
        #expect(navigation.routes == [.home])
        #expect(navigation.familyChanges == 0)
        #expect(await w.gateway.familyId(ofUser: "u-casey") == current)
    }

    // The confirmation opens from the screen's own state, which the inspection does not keep: the button is checked on
    // the screen and the confirmed action runs on the same model.
    @Test("[RF-IDF-CONVITE-013] C02 a tela oferece \"Sair da família atual e aceitar\" e, confirmada a troca, vai para o Início na nova família")
    func switchesFamily() async throws {
        let w = World("u-casey")
        _ = try await w.useCases.createFamily(name: "Família de Casey")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        let view = screen(model)
        #expect(try !view.inspect().find(button: T.acceptSwitch).isDisabled())
        await model.switchAndAccept()
        #expect(await w.gateway.familyId(ofUser: "u-casey") == "f-1")
        try view.inspect().find(where: { (try? $0.callOnChange(oldValue: false, newValue: model.accepted)) != nil })
        await navigation.arrived()
        #expect(navigation.routes == [.home])
        #expect(navigation.familyChanges == 1)
    }

    @Test("[RF-IDF-CONVITE-013] C03 saída bloqueada: a tela explica, não oferece trocar e abre a lista de membros")
    func blockedSwitch() async throws {
        let w = World()
        await w.gateway.setCurrentUser("u-casey")
        let familyId = try await w.useCases.createFamily(name: "Família de Casey")
        _ = try await w.useCases.inviteAdult(familyId, name: "Bruno")
        let bruno = try #require(await w.gateway.families[familyId]?.members.first { $0.displayName == "Bruno" })
        bruno.status = .active
        bruno.userId = "u-bruno"
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        let view = screen(model)
        let drawn = try texts(view)
        #expect(drawn.contains(T.acceptBlockedTitle))
        #expect(drawn.contains(T.acceptBlockedBody("Família de Casey")))
        #expect(throws: (any Error).self) { try view.inspect().find(button: T.acceptSwitch) }
        try view.inspect().find(button: T.acceptOpenMembers).tap()
        #expect(navigation.routes == [.family])
        let invite = await w.gateway.families["f-1"]?.invites.first { $0.token == FakeFamilyGateway.pedroToken }
        #expect(invite?.status == "open")
    }
}
