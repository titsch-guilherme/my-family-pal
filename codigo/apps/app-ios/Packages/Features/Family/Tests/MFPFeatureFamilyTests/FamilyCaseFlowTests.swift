import Foundation
import MFPConfig
import MFPNavigation
import MFPTesting
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// Flows of the family on iOS, mocked layer: the test walks the scenario on the hosted screen (taps the button, reads the
// confirmation, confirms) over the in-memory service, and checks what the person sees and what changed. Like
// FamilyCaseScreenTests, they were written while the E2E journey `03-convites-com-aceite-pelo-web` was off on iOS
// (DEC-613) and stay as the mocked layer of those cases now that it is back (DEC-618). Each one was seen failing with its
// rule broken in the app (PR 281).

extension ViewInspection: InspectionEmissary {}

private struct NoNavigation: Navigator {
    func go(to route: Route) {}
}

private struct StepFailed: Error, CustomStringConvertible { let description: String }

/// What the tests read from an inspected view, hosted or not.
@MainActor private extension InspectableView {
    func buttons(_ label: String) -> [InspectableView<ViewType.Button>] {
        findAll(ViewType.Button.self).filter { b in b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label } }
    }
    var texts: [String] {
        findAll(ViewType.Text.self).compactMap { try? $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }
    }
}

/// A member's profile on screen, with its state alive: taps, confirmations and what is drawn after each step.
@MainActor private struct Profile {
    let model: MemberModel
    let view: MemberView

    func read<R: Sendable>(_ block: @escaping @MainActor (InspectableView<ViewType.View<MemberView>>) throws -> R) async throws -> R {
        var result: R?
        try await view.inspection.inspect { result = try block($0) }
        return try #require(result)
    }

    func texts() async throws -> [String] { try await read { $0.texts } }
    func shows(_ button: String) async throws -> Bool { try await read { !$0.buttons(button).isEmpty } }
    func hides(_ button: String) async throws -> Bool { try await !shows(button) }
    func lacks(_ text: String) async throws -> Bool { try await !texts().contains(text) }

    /// Taps the button of the screen, or the one of the open confirmation, which is drawn over it (the last one).
    func tap(_ button: String) async throws {
        try await read {
            guard let found = $0.buttons(button).last else { throw StepFailed(description: "no button \"\(button)\"") }
            try found.tap()
        }
    }

    /// Waits for the command of the last tap.
    func until(_ done: () async -> Bool) async throws {
        for _ in 0..<300 { if await done() { return }; try await Task.sleep(for: .milliseconds(10)) }
        throw StepFailed(description: "the command of the last tap did not run")
    }
}

@MainActor @Suite(.serialized) struct FamilyCaseFlowTests {
    init() { T.portuguese = true }

    /// Opens the profile as `user`, hosted, and closes it at the end.
    private func profile(_ id: String, in w: World, pane: Bool = false, onClose: (() -> Void)? = nil,
                         _ steps: @MainActor (Profile) async throws -> Void) async throws {
        let model = await w.loaded(id)
        model.settleSleep = { _ in }
        let view = MemberView(model: model, navigator: NoNavigation(), pane: pane, onClose: onClose)
        let reads = await w.gateway.contextReads
        ViewHosting.host(view: view)
        defer { ViewHosting.expel() }
        let open = Profile(model: model, view: view)
        // The screen reads the profile again when it opens: the steps start after that read.
        try await open.until { await w.gateway.contextReads > reads }
        try await Task.sleep(for: .milliseconds(100))
        try await steps(open)
    }

    /// The family list as `w` sees it now: one list of texts per member that opens, and everything that is drawn.
    private func list(_ w: World, as user: String? = nil) async throws -> (view: FamilyListView, rows: [[String]], drawn: [String]) {
        if let user { await w.gateway.setCurrentUser(user) }
        let model = FamilyListModel(useCases: w.useCases, flash: FamilyFlash())
        await model.refresh()
        let view = FamilyListView(model: model, navigator: NoNavigation())
        let rows = try view.inspect().findAll(ViewType.NavigationLink.self).map { try $0.labelView().texts }
        return (view, rows, try view.inspect().texts + rows.flatMap { $0 })
    }

    private func twoAdmins(_ w: World) async throws {
        try await w.useCases.changeRole("f-1", memberId: "m-marina1", role: .admin)
    }

    // MARK: RF-IDF-AUTH-010

    @Test("[RF-IDF-AUTH-010] C08 Google recusado ou de outra conta: o perfil diz uma vez que a conta não foi excluída, e não que faltou rede")
    func refusedGoogleSignIn() async throws {
        let w = World()
        let model = await w.loaded("m-guilherme")
        model.actionError = .reauthenticationRefused
        let texts = try MemberView(model: model, navigator: NoNavigation()).inspect().texts
        #expect(texts.filter { $0 == "Não deu para confirmar que é você, e a conta não foi excluída. Use a mesma conta deste perfil." }.count == 1)
        #expect(!texts.contains(T.commonNetwork))
    }

    @Test("[RF-IDF-AUTH-010] C02 Excluir conta: the reinforced confirmation lists what is lost, and confirming deletes the account and signs out")
    func deletesAccount() async throws {
        let w = World("u-marina")
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            try await p.tap("Excluir conta")
            let drawn = try await p.texts()
            #expect(drawn.contains("Excluir sua conta?"))
            #expect(drawn.contains("Você sai da família agora e perde o acesso em todos os dispositivos e no assistente."))
            #expect(await w.gateway.familyId(ofUser: "u-marina") == "f-1") // nothing happens before confirming
            try await p.tap("Excluir minha conta")
            try await p.until { await w.session.signOuts == 1 }
            #expect(await w.gateway.member("m-marina1") == nil)
        }
    }

    // MARK: RF-IDF-FAMILIA-003

    @Test("[RF-IDF-FAMILIA-003] C02 Sem permissão: only the admin has the pencil \"Renomear a família\"")
    func renameOnlyForAdmin() async throws {
        func pencil(_ view: some View) -> Bool { (try? view.inspect().find(viewWithAccessibilityLabel: "Renomear a família")) != nil }
        let member = try await list(World("u-marina"))
        #expect(!pencil(member.view))
        #expect(member.drawn.contains("Família de Guilherme"))
        let admin = try await list(World())
        #expect(pencil(admin.view))
    }

    // MARK: RF-IDF-FAMILIA-004

    @Test("[RF-IDF-FAMILIA-004] C01 Promover adulto ativo: confirm on Marina's profile, and the list says Administrador")
    func promotes() async throws {
        let w = World()
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            try await p.tap("Tornar administrador")
            #expect(try await p.texts().contains("Tornar Marina administrador?"))
            #expect(await w.gateway.member("m-marina1")?.role == .member)
            try await p.tap("Tornar administrador")
            try await p.until { await w.gateway.member("m-marina1")?.role == .admin }
        }
        let row = try #require(try await list(w).rows.first { $0.contains("Marina") })
        #expect(row.contains("Conta Google · Administrador"))
        // On her next visit, Marina has the admin's actions.
        #expect(try await list(w, as: "u-marina").drawn.contains("Adicionar membro"))
    }

    @Test("[RF-IDF-FAMILIA-004] C02 Alvo inválido: a dependent and a pending member have no \"Tornar administrador\"")
    func invalidPromotionTarget() async throws {
        for (id, expected) in [("m-lia1", false), ("m-pedro2", false), ("m-marina1", true)] {
            try await profile(id, in: World()) { (p: Profile) async throws in
                let shown = try await p.shows("Tornar administrador")
                #expect(shown == expected, "\(id)")
            }
        }
    }

    // MARK: RF-IDF-FAMILIA-005

    @Test("[RF-IDF-FAMILIA-005] C01 Rebaixar outro administrador: confirm on Marina's profile, and she is a Member again")
    func demotesOtherAdmin() async throws {
        let w = World()
        try await twoAdmins(w)
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            try await p.tap("Remover papel de administrador")
            #expect(try await p.texts().contains("Marina continua na família como Membro."))
            #expect(await w.gateway.member("m-marina1")?.role == .admin)
            try await p.tap("Remover papel")
            try await p.until { await w.gateway.member("m-marina1")?.role == .member }
        }
        let row = try #require(try await list(w).rows.first { $0.contains("Marina") })
        #expect(row.contains("Conta Google · Membro"))
    }

    @Test("[RF-IDF-FAMILIA-005] C02 Último administrador: the only admin cannot give up the role and reads why; with two admins the action is there")
    func lastAdminKeepsTheRole() async throws {
        let note = "Você é o único administrador. A família precisa de pelo menos um; para deixar o papel ou sair, torne outro adulto administrador antes."
        try await profile("m-guilherme", in: World()) { (p: Profile) async throws in
            #expect(try await p.hides("Remover meu papel de administrador"))
            #expect(try await p.texts().contains(note))
        }
        let w = World()
        try await twoAdmins(w)
        try await profile("m-guilherme", in: w) { (p: Profile) async throws in
            #expect(try await p.shows("Remover meu papel de administrador"))
            #expect(try await p.lacks(note))
        }
    }

    // MARK: RF-IDF-FAMILIA-006

    @Test("[RF-IDF-FAMILIA-006] C01 Remover adulto ativo: the confirmation says what happens, and Marina leaves the list")
    func removesAdult() async throws {
        let w = World()
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            try await p.tap("Remover da família")
            let drawn = try await p.texts()
            #expect(drawn.contains("Marina perde o acesso agora, em todos os dispositivos e no assistente."))
            #expect(drawn.contains("Os dados pessoais de Marina (metas, objetivos, progresso, treinos) deixam a família."))
            #expect(await w.gateway.member("m-marina1") != nil)
            try await p.tap("Remover da família")
            try await p.until { await w.gateway.member("m-marina1") == nil }
        }
        #expect(try await list(w).drawn.contains("Marina") == false)
    }

    @Test("[RF-IDF-FAMILIA-006] C03 Remover administrador mantendo ao menos um: one admin removes the other")
    func removesOtherAdmin() async throws {
        let w = World()
        try await twoAdmins(w)
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            try await p.tap("Remover da família")
            try await p.tap("Remover da família")
            try await p.until { await w.gateway.member("m-marina1") == nil }
        }
        #expect(await w.gateway.member("m-guilherme")?.role == .admin)
    }

    @Test("[RF-IDF-FAMILIA-006] C04 Membro pendente: the action is \"Cancelar convite\", not \"Remover da família\"")
    func pendingCancels() async throws {
        try await profile("m-pedro2", in: World()) { (p: Profile) async throws in
            #expect(try await p.shows("Cancelar convite"))
            #expect(try await p.hides("Remover da família"))
        }
    }

    /// Guilherme removes Marina on his own device; the world then belongs to Marina's.
    private func removeMarina(in w: World) async throws {
        await w.gateway.setCurrentUser("u-guilherme")
        try await w.gateway.removeMember("f-1", memberId: "m-marina1")
        await w.gateway.setCurrentUser("u-marina")
    }

    @Test("[RF-IDF-FAMILIA-006] C01 Opening the app, who was removed sees which family it was, until creating another")
    func removedPersonIsTold() async throws {
        let notice = "Você não faz mais parte da família Família de Guilherme."
        let w = World("u-marina")
        try await removeMarina(in: w)
        let create = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await create.refresh()
        #expect(try CreateFamilyView(model: create, navigator: NoNavigation()).inspect().texts.contains(notice))
        await create.create()
        #expect(create.next == .home)
        #expect(try await w.gateway.getMyContext()?.removedFromFamilyName == nil)
        // Someone who was never removed sees no notice.
        let casey = World("u-casey")
        let other = CreateFamilyModel(useCases: casey.useCases, flash: casey.flash, session: casey.session)
        await other.refresh()
        #expect(other.leftFamily == nil)
    }

    @Test("[RF-IDF-FAMILIA-006] C01 On the next refused action, who was removed goes to \"Criar sua família\"")
    func removedPersonActs() async throws {
        let w = World("u-marina")
        let model = await w.loaded("m-marina1")
        model.settleSleep = { _ in }
        try await removeMarina(in: w)
        #expect(!model.noFamily)
        #expect(await model.rename("Marina Lima") == false)
        #expect(model.noFamily)
    }

    // MARK: RF-IDF-FAMILIA-008

    @Test("[RF-IDF-FAMILIA-008] C01 Membro sai: confirm on the own profile, \"Criar sua família\" opens and the admin no longer sees Marina")
    func memberLeaves() async throws {
        let w = World("u-marina")
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            try await p.tap("Sair da família")
            let drawn = try await p.texts()
            #expect(drawn.contains("Sair da Família de Guilherme?"))
            #expect(drawn.contains("Para voltar, você precisará de um novo convite."))
            #expect(!p.model.noFamily)
            try await p.tap("Sair da família")
            try await p.until { p.model.noFamily }
        }
        let create = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await create.refresh()
        let drawn = try CreateFamilyView(model: create, navigator: NoNavigation()).inspect().texts
        #expect(drawn.contains("Você não faz mais parte da família Família de Guilherme."))
        #expect(drawn.contains("Criar sua família"))
        #expect(try await list(w, as: "u-guilherme").drawn.contains("Marina") == false)
    }

    @Test("[RF-IDF-FAMILIA-008] C02 Último administrador com outros adultos: the app explains, offers \"Ver membros\" and nobody leaves")
    func lastAdminIsToldToChooseAnother() async throws {
        let w = World()
        var backs = 0
        try await profile("m-guilherme", in: w, pane: true, onClose: { backs += 1 }) { (p: Profile) async throws in
            try await p.tap("Sair da família")
            let drawn = try await p.texts()
            #expect(drawn.contains("Antes de sair, escolha outro administrador"))
            #expect(drawn.contains("Você é o único administrador. Torne outro adulto administrador antes de sair."))
            #expect(backs == 0)
            try await p.tap("Ver membros")
            try await p.until { backs == 1 } // back to the list of members
        }
        #expect(await w.gateway.familyId(ofUser: "u-guilherme") == "f-1")
    }

    @Test("[RF-IDF-FAMILIA-008] C03 Único adulto ativo: the confirmation says the family is deleted, and confirming deletes it")
    func onlyAdultLeaves() async throws {
        let w = World()
        try await w.useCases.removeMember("f-1", memberId: "m-marina1")
        try await profile("m-guilherme", in: w) { (p: Profile) async throws in
            #expect(try await p.texts().contains("Você é o único adulto da família. Se sair, a família é excluída."))
            try await p.tap("Sair da família")
            let drawn = try await p.texts()
            #expect(drawn.contains("Sair e excluir a família?"))
            #expect(drawn.contains("Você é o único adulto da família. Sair exclui a família, os perfis de dependentes e todos os dados."))
            #expect(drawn.contains("Os convites pendentes deixam de funcionar."))
            #expect(await w.gateway.families["f-1"] != nil)
            try await p.tap("Sair e excluir a família")
            try await p.until { await w.gateway.families["f-1"] == nil }
        }
    }

    // MARK: RF-IDF-MEMBRO

    @Test("[RF-IDF-MEMBRO-001] C03 Membro adulto adiciona dependente: Theo is created from the form and every adult sees him on the list")
    func memberAddsDependent() async throws {
        let w = World("u-marina")
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        await model.prepare()
        var opened: String?
        let form = AddMemberView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), onDependentCreated: { opened = $0 })
        model.name = "Theo"
        try form.inspect().find(button: "Adicionar à família").tap()
        for _ in 0..<300 where opened == nil { try await Task.sleep(for: .milliseconds(10)) }
        let id = try #require(opened)
        let theo = try #require(await w.gateway.member(id))
        #expect(theo.kind == .dependent && theo.status == .active && theo.userId == nil)
        for adult in ["u-marina", "u-guilherme"] {
            let row = try #require(try await list(w, as: adult).rows.first { $0.contains("Theo") }, "\(adult)")
            #expect(row.contains("Menor de idade · gerenciado por você"))
        }
    }

    @Test("[RF-IDF-MEMBRO-004] C02 Vínculo pendente: the card says so, shares the same link again and cancels")
    func pendingLink() async throws {
        let w = World()
        let link = try await w.useCases.inviteAccountLink("f-1", memberId: "m-lia1")
        try await profile("m-lia1", in: w) { (p: Profile) async throws in
            #expect(try await p.texts().contains("Vínculo pendente"))
            try await p.tap("Compartilhar de novo")
            try await p.until { p.model.share != nil }
            #expect(p.model.share?.url == link.url)
            p.model.share = nil
            try await p.tap("Cancelar convite de vínculo")
            #expect(try await p.texts().contains("Cancelar o convite de vínculo?"))
            try await p.tap("Cancelar convite")
            try await p.until { p.model.state.value?.dependentLink == DependentLink.none }
            #expect(try await p.texts().contains("Sem conta"))
        }
    }

    @Test("[RF-IDF-MEMBRO-004] C03 Conta vinculada: the card shows the e-mail and \"Desvincular\", and the badge is still Dependente")
    func linkedAccount() async throws {
        let w = World()
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        try await profile("m-lia1", in: w) { (p: Profile) async throws in
            let drawn = try await p.texts()
            #expect(drawn.contains("pedro@example.test") && drawn.contains("Dependente") && drawn.contains("Vinculada"))
            #expect(try await p.shows("Desvincular"))
        }
    }

    @Test("[RF-IDF-MEMBRO-005] C01 O que o dependente vê: in Família, Lia opens only her own profile, without e-mail or actions of the others")
    func dependentSeesOnlyHerself() async throws {
        let w = World()
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        let seen = try await list(w, as: "u-pedro")
        let people = seen.rows.filter { row in ["Guilherme", "Marina", "Lia (você)"].contains { row.contains($0) } }
        #expect(people.count == 1 && people[0].contains("Lia (você)"))
        #expect(seen.drawn.contains("Guilherme") && seen.drawn.contains("Marina")) // only the names
        #expect(!seen.drawn.contains { $0.contains("@") })
    }

    @Test("[RF-IDF-MEMBRO-006] C01 Desvincular: confirm, the account loses the family and the profile goes back to \"Sem conta\"")
    func unlinks() async throws {
        let w = World()
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        try await profile("m-lia1", in: w) { (p: Profile) async throws in
            try await p.tap("Desvincular")
            #expect(try await p.texts().contains("Desvincular a conta de Lia?"))
            #expect(await w.gateway.familyId(ofUser: "u-pedro") == "f-1")
            try await p.tap("Desvincular")
            try await p.until { p.model.state.value?.dependentLink == DependentLink.none }
            #expect(await w.gateway.familyId(ofUser: "u-pedro") == nil)
            #expect(try await p.texts().contains("Sem conta"))
            #expect(try await p.shows("Compartilhar convite de vínculo"))
        }
        #expect(await w.gateway.member("m-lia1")?.kind == .dependent)
    }

    @Test("[RF-IDF-MEMBRO-007] C01 Converter com conta vinculada: the confirmation lists the changes, and Lia becomes an active adult with the Member role")
    func converts() async throws {
        let w = World()
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        try await profile("m-lia1", in: w) { (p: Profile) async throws in
            try await p.tap("Converter em perfil adulto")
            let drawn = try await p.texts()
            #expect(drawn.contains("Converter Lia em perfil adulto?"))
            #expect(drawn.contains("Você deixa de gerenciar as metas, os objetivos, os treinos e o progresso de Lia."))
            #expect(await w.gateway.member("m-lia1")?.kind == .dependent)
            try await p.tap("Converter em adulto")
            try await p.until { p.model.state.value?.member.kind == .adult }
            // The guardian's actions are gone; the profile is the one of an adult.
            #expect(try await p.hides("Editar nome"))
            #expect(try await p.hides("Desvincular"))
            #expect(try await p.shows("Tornar administrador"))
        }
        let lia = try #require(await w.gateway.member("m-lia1"))
        #expect(lia.kind == .adult && lia.role == .member && lia.status == .active)
    }

    @Test("[RF-IDF-MEMBRO-008] C01 Administrador abre perfil de adulto: name, role, status and the actions for each role")
    func adminOpensAdult() async throws {
        let w = World()
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            let drawn = try await p.texts()
            for text in ["Marina", "Membro", "Ativo"] { #expect(drawn.contains(text), "\(text)") }
            #expect(try await p.shows("Tornar administrador"))
            #expect(try await p.shows("Remover da família"))
            #expect(try await p.hides("Remover papel de administrador"))
        }
        try await twoAdmins(w)
        try await profile("m-marina1", in: w) { (p: Profile) async throws in
            #expect(try await p.texts().contains("Administrador"))
            #expect(try await p.shows("Remover papel de administrador"))
            #expect(try await p.shows("Remover da família"))
        }
    }

    @Test("[RF-IDF-MEMBRO-009] C03 Administrador corrige nome de pendente: \"Corrigir nome\" saves, and the invite says \"Você aparecerá como Pedro H.\"")
    func fixesPendingName() async throws {
        let w = World()
        // The dialog opens with the name on screen; another session changed it meanwhile, so saving is seen in the service.
        try await w.useCases.rename("f-1", memberId: "m-pedro2", name: "Pedro H.")
        try await profile("m-pedro2", in: w) { (p: Profile) async throws in
            try await w.useCases.rename("f-1", memberId: "m-pedro2", name: "Outro")
            try await p.tap("Corrigir nome")
            #expect(try await p.texts().contains("O convite passa a mostrar “Você aparecerá como Pedro H.”."))
            try await p.tap("Salvar")
            try await p.until { await w.gateway.member("m-pedro2")?.displayName == "Pedro H." }
        }
        let accept = InviteModel(token: FakeFamilyGateway.pedroToken, useCases: w.useCases, flash: w.flash, session: FakeSessionProvider(signedIn: false))
        await accept.refresh()
        let drawn = try InviteView(model: accept, legal: LegalLinks(environment: .dev, language: "pt-BR"), navigator: NoNavigation()).inspect().texts
        #expect(drawn.joined(separator: "\n").contains("Você aparecerá como Pedro H."))
    }

    // MARK: RF-IDF-CONVITE

    @Test("[RF-IDF-CONVITE-001] C06 Membro adiciona só dependente: only the name, no checkbox, and the note about adults")
    func memberForm() async throws {
        let w = World("u-marina")
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        await model.prepare()
        let form = AddMemberView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), onDependentCreated: { _ in })
        let drawn = try form.inspect().texts
        #expect(drawn.contains("Adicionar dependente"))
        #expect(!drawn.contains("É dependente"))
        #expect(try form.inspect().findAll(ViewType.TextField.self).count == 1)
        #expect(drawn.contains("Para convidar um adulto, peça a um administrador."))
        #expect(try form.inspect().buttons("Adicionar à família").count == 1)
        #expect(try form.inspect().buttons("Compartilhar convite").isEmpty)
    }

    /// The form with "Rafa" typed and "Compartilhar convite" tapped: the share sheet is open with the invite.
    private func shareSheet(_ w: World, _ steps: @MainActor (AddMemberView, () async throws -> String) async throws -> Void) async throws {
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        model.name = "Rafa"
        let form = AddMemberView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), onDependentCreated: { _ in })
        ViewHosting.host(view: form)
        defer { ViewHosting.expel() }
        try await form.inspection.inspect { try $0.find(button: "Compartilhar convite").tap() }
        for _ in 0..<300 where w.flash.toast == nil { try await Task.sleep(for: .milliseconds(10)) }
        try await Task.sleep(for: .milliseconds(50))
        try await steps(form) {
            var url: String?
            try await form.inspection.inspect { url = try $0.find(ShareInviteSheet.self).actualView().request.url?.absoluteString }
            return try #require(url)
        }
    }

    @Test("[RF-IDF-CONVITE-002] C01 Abrir a folha de compartilhamento: the tap creates the pending member and opens the sheet with the message and the link")
    func opensShareSheet() async throws {
        let w = World()
        try await shareSheet(w) { form, _ in
            var request: ShareRequest?
            try await form.inspection.inspect { request = try $0.find(ShareInviteSheet.self).actualView().request }
            let share = try #require(request)
            let url = try #require(share.url)
            #expect(url.absoluteString.hasPrefix("https://dev.my-family-pal.com/invite/"))
            #expect(share.message == "Guilherme convidou você para a família Família de Guilherme no My Family Pal. Toque para entrar: \(url.absoluteString)")
        }
        let rafa = await w.gateway.families["f-1"]?.members.first { $0.displayName == "Rafa" }
        #expect(rafa?.status == .pending && rafa?.kind == .adult)
    }

    @Test("[RF-IDF-CONVITE-003] C02 Folha de compartilhamento fechada sem enviar: Rafa stays Pendente and the profile shares the same link")
    func closesShareSheet() async throws {
        let w = World()
        var link = ""
        try await shareSheet(w) { form, url in
            link = try await url()
            try await form.inspection.inspect { try $0.find(ViewType.Sheet.self).dismiss() }
        }
        let row = try #require(try await list(w).rows.first { $0.contains("Rafa") })
        #expect(row.contains("Pendente"))
        let id = try #require(await w.gateway.families["f-1"]?.members.first { $0.displayName == "Rafa" }?.memberId)
        try await profile(id, in: w) { (p: Profile) async throws in
            try await p.tap("Compartilhar convite")
            try await p.until { p.model.share != nil }
            #expect(p.model.share?.url?.absoluteString == link)
        }
    }

    @Test("[RF-IDF-CONVITE-006] C01 Reenviar convite válido: \"Compartilhar convite\" on Pedro's profile opens the same link, with the same validity")
    func sharesAgain() async throws {
        let w = World()
        let before = try await w.gateway.listPendingInvites("f-1").first { $0.targetMemberId == "m-pedro2" }
        try await profile("m-pedro2", in: w) { (p: Profile) async throws in
            try await p.tap("Compartilhar convite")
            try await p.until { p.model.share != nil }
            #expect(p.model.share?.url?.lastPathComponent == FakeFamilyGateway.pedroToken)
            #expect(try await p.texts().contains("Vale até 13 de dezembro"))
        }
        #expect(try await w.gateway.listPendingInvites("f-1").first { $0.targetMemberId == "m-pedro2" } == before)
    }

    @Test("[RF-IDF-CONVITE-007] C01 Cancelar convite: confirm, the link stops working and Pedro leaves the list")
    func cancelsInvite() async throws {
        let w = World()
        try await profile("m-pedro2", in: w) { (p: Profile) async throws in
            try await p.tap("Cancelar convite")
            #expect(try await p.texts().contains("O link deixa de funcionar e Pedro sai da lista."))
            #expect(await w.gateway.member("m-pedro2") != nil)
            try await p.tap("Cancelar convite")
            try await p.until { await w.gateway.member("m-pedro2") == nil }
        }
        #expect(try await w.gateway.getInvitePreview(FakeFamilyGateway.pedroToken) == .unavailable)
        #expect(try await list(w).drawn.contains("Pedro") == false)
    }

    @Test("[RF-IDF-CONVITE-014] C01 Criar convite de vínculo: the button opens the share sheet and the profile says \"Vínculo pendente\"")
    func createsLinkInvite() async throws {
        let w = World()
        try await profile("m-lia1", in: w) { (p: Profile) async throws in
            #expect(try await p.lacks("Vínculo pendente"))
            try await p.tap("Compartilhar convite de vínculo")
            try await p.until { p.model.share != nil }
            #expect(p.model.share?.name == "Lia" && p.model.share?.url != nil)
            p.model.share = nil
            #expect(try await p.texts().contains("Vínculo pendente"))
        }
        let invite = await w.gateway.families["f-1"]?.invites.first { $0.targetMemberId == "m-lia1" }
        #expect(invite?.type == .link && invite?.status == "open")
    }
}
