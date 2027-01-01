import Foundation
import MFPAuth
import MFPConfig
import MFPNavigation
import MFPTesting
import Testing
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// Cenários Gherkin do módulo 01 (identidade e família) no iOS, com a família semente de Guilherme no serviço em
// memória. O que a tela mostra vem do estado do modelo (`MemberModel.Content.actions`, `dependentLink`...) e do
// catálogo de textos (`T`); o que o serviço recusa vem do `FakeFamilyGateway`, com os mesmos códigos de erro.

/// Relógio que o teste adianta (convite que expira no meio do fluxo).
private final class TestClock: @unchecked Sendable {
    var now = World.now
}

/// Serviço que falha quando o teste pede: toda chamada responde com `failure`; a da conta, a do perfil e a dos convites, com a delas.
final class Connection: @unchecked Sendable {
    var failure, account, profile, invites: FamilyError?
    /// A conta responde mesmo com `failure` nas outras chamadas.
    var accountAnswers = false
    /// Runs while the family is being read: what happens in the app before the answer.
    var duringFamily: (@Sendable () async -> Void)?
    /// The same while an invite is being accepted.
    var duringAccept: (@Sendable () async -> Void)?
}

struct FlakyGateway: FamilyGateway {
    let base: FakeFamilyGateway
    let connection = Connection()
    private func check(_ own: FamilyError? = nil) throws { if let failure = own ?? connection.failure { throw failure } }

    func getMyContext() async throws -> MyContext? { if !connection.accountAnswers { try check(connection.account) }; return try await base.getMyContext() }
    func getFamily(_ f: String) async throws -> FamilySummary { try check(); await connection.duringFamily?(); return try await base.getFamily(f) }
    func listMembers(_ f: String) async throws -> [MemberItem] { try check(); return try await base.listMembers(f) }
    func getMemberProfile(_ f: String, memberId: String) async throws -> MemberProfile { try check(connection.profile); return try await base.getMemberProfile(f, memberId: memberId) }
    func listPendingInvites(_ f: String) async throws -> [PendingInvite] { try check(connection.invites); return try await base.listPendingInvites(f) }
    func getInvitePreview(_ t: String) async throws -> InvitePreview { try check(); return try await base.getInvitePreview(t) }
    func getInviteShareLink(_ f: String, inviteId: String) async throws -> URL { try check(); return try await base.getInviteShareLink(f, inviteId: inviteId) }
    func createFamily(name: String) async throws -> String { try check(); return try await base.createFamily(name: name) }
    func renameFamily(_ f: String, name: String) async throws { try check(); try await base.renameFamily(f, name: name) }
    func changeMemberRole(_ f: String, memberId: String, role: MemberRole) async throws { try check(); try await base.changeMemberRole(f, memberId: memberId, role: role) }
    func removeMember(_ f: String, memberId: String) async throws { try check(); try await base.removeMember(f, memberId: memberId) }
    func leaveFamily(_ f: String) async throws { try check(); try await base.leaveFamily(f) }
    func addDependent(_ f: String, displayName: String) async throws -> String { try check(); return try await base.addDependent(f, displayName: displayName) }
    func updateMemberProfile(_ f: String, memberId: String, displayName: String) async throws { try check(); try await base.updateMemberProfile(f, memberId: memberId, displayName: displayName) }
    func unlinkAccount(_ f: String, memberId: String) async throws { try check(); try await base.unlinkAccount(f, memberId: memberId) }
    func convertDependentToAdult(_ f: String, memberId: String) async throws { try check(); try await base.convertDependentToAdult(f, memberId: memberId) }
    func createInvite(_ f: String, invitedName: String) async throws -> InviteLink { try check(); return try await base.createInvite(f, invitedName: invitedName) }
    func renewInvite(_ f: String, memberId: String) async throws -> InviteLink { try check(); return try await base.renewInvite(f, memberId: memberId) }
    func createAccountLinkInvite(_ f: String, memberId: String) async throws -> InviteLink { try check(); return try await base.createAccountLinkInvite(f, memberId: memberId) }
    func revokeInvite(_ f: String, inviteId: String) async throws { try check(); try await base.revokeInvite(f, inviteId: inviteId) }
    func acceptInvite(token: String, leaveCurrentFamily: Bool) async throws { await connection.duringAccept?(); try check(); try await base.acceptInvite(token: token, leaveCurrentFamily: leaveCurrentFamily) }
    func registerUserAccount(termsVersion: String) async throws { try check(); try await base.registerUserAccount(termsVersion: termsVersion) }
    func deleteUserAccount() async throws { try check(); try await base.deleteUserAccount() }
    func getTrainingDefaults(_ f: String, memberId: String) async throws -> TrainingDefaults { try check(); return try await base.getTrainingDefaults(f, memberId: memberId) }
    func setTrainingDefaults(_ f: String, memberId: String, _ d: TrainingDefaults) async throws { try check(); try await base.setTrainingDefaults(f, memberId: memberId, d) }
}

@MainActor
private func list(_ w: World) async throws -> FamilyData {
    let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
    await model.refresh()
    return try #require(model.state.value)
}

@MainActor
private func content(_ model: MemberModel) throws -> MemberModel.Content { try #require(model.state.value) }

/// Lia com a conta Google vinculada (a de Pedro na semente) e logada no app.
@MainActor
private func liaSignedIn() async -> World {
    let w = World()
    await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
    await w.gateway.setCurrentUser("u-pedro")
    return w
}

@MainActor
private func code(_ block: () async throws -> Void) async -> String? {
    do { try await block(); return nil } catch { return (error as? FamilyError)?.code ?? "\(error)" }
}

// MARK: - Conta (RF-IDF-AUTH)

@MainActor @Suite(.serialized) struct AccountScenarioTests {
    init() { T.portuguese = true }

    @Test("(RF-IDF-AUTH-003) C02 a mesma conta em outro dispositivo vê a mesma família e os mesmos dados")
    func sameAccountOtherDevice() async throws {
        let w = World()
        // Dois aparelhos (celular e web-app) com a mesma conta, no mesmo serviço.
        let phone = try await list(w)
        let other = FamilyListModel(useCases: FamilyUseCases(gateway: w.gateway), flash: FamilyFlash())
        await other.refresh()
        let web = try #require(other.state.value)
        #expect(web.context.userId == phone.context.userId)
        #expect(web.viewer == phone.viewer && web.family == phone.family)
        #expect(web.members == phone.members && web.invites == phone.invites)
    }

    @Test("(RF-IDF-AUTH-008) C02 sair da conta não é sair da família: ao entrar de novo, mesma família e mesmo papel")
    func signOutKeepsFamily() async throws {
        let w = World()
        let before = try await list(w)
        let me = await w.loaded("m-guilherme")
        await me.signOut()
        let ended = await w.session.currentSession()
        #expect(ended == nil)
        #expect(await w.session.signIn() == .success)
        let after = try await list(w)
        #expect(after.viewer == before.viewer && after.viewer.isAdmin)
        #expect(after.family.familyId == "f-1")
        #expect(after.members.first { $0.memberId == "m-guilherme" }?.role == .admin)
    }

    @Test("(RF-IDF-AUTH-010) C03 único administrador: a confirmação diz que a família deixa de existir e quem perde o quê")
    func deleteAsOnlyAdmin() async throws {
        let w = World()
        let me = await w.loaded("m-guilherme")
        let items = try #require(try content(me).deleteFamilyItems)
        #expect(items == [
            "Você é o único administrador ou o único adulto ativo: a Família de Guilherme deixa de existir.",
            "Perdem o acesso: Marina. Os convites pendentes deixam de funcionar.",
            "São excluídos: Lia, os convites e todos os dados da família.",
            "Não dá para desfazer.",
        ])
        #expect(T.adultDeleteFamilyConfirm == "Excluir conta e família")
        // Quem não é o único administrador nem o único adulto tem a confirmação simples.
        let marina = World("u-marina")
        #expect(try content(await marina.loaded("m-marina1")).deleteFamilyItems == nil)

        await me.deleteAccount()
        #expect(await w.session.signOuts == 1)
        #expect(await w.gateway.families["f-1"] == nil)
        #expect(await w.gateway.familyId(ofUser: "u-marina") == nil)
        let context = try await w.gateway.getMyContext()
        #expect(context == nil)
    }
}

// MARK: - Membros (RF-IDF-MEMBRO)

@MainActor @Suite(.serialized) struct MemberScenarioTests {
    init() { T.portuguese = true }

    private func dependentNotice() {
        #expect(T.addDependentWarningTitle == "Dados de dependentes")
        #expect(T.addDependentWarningBody.contains("Você é responsável pelo perfil e pelos dados deste dependente"))
        #expect(T.addDependentWarningBody.contains(T.addPrivacyPolicy))
        #expect(LegalLinks(environment: .dev, language: "pt-BR").dependents.absoluteString == "https://dev.my-family-pal.com/pt-br/privacy/#dependents")
    }

    @Test("(RF-IDF-MEMBRO-001) C02 marcar \"É dependente\" mostra o aviso com link para a Política de Privacidade")
    func dependentNoticeOnAdd() {
        let model = AddMemberModel(useCases: World().useCases, flash: FamilyFlash())
        #expect(!model.dependent)
        model.dependent = true
        #expect(model.dependent && T.addDependent == "É dependente")
        dependentNotice()
    }

    @Test("(RF-IDF-MEMBRO-001) C03, (RF-IDF-CONVITE-001) C06 the Member role adds only dependents, without the checkbox (DIV-015)")
    func memberAddsDependent() async throws {
        let w = World("u-marina")
        let data = try await list(w)
        #expect(!data.viewer.isAdmin && data.viewer.isGuardian) // "Adicionar dependente" no lugar de "Adicionar membro"
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        await model.prepare()
        #expect(model.onlyDependent && model.addsDependent)
        model.name = "Bia"
        guard case let .dependent(id)? = await model.submit() else { Issue.record("esperava dependente"); return }
        #expect(await w.gateway.member(id)?.kind == .dependent)
        #expect(try await list(w).members.count == data.members.count + 1)
    }

    @Test("(RF-IDF-MEMBRO-002) C01 perfil do dependente: meta, selo, \"Você controla tudo\", atalhos, conta e ações")
    func dependentProfileContent() async throws {
        let c = try content(await World().loaded("m-lia1"))
        #expect(c.member.displayName == "Lia" && c.member.kind == .dependent && c.member.isGuardianOf)
        #expect(T.dependentMeta == "Menor de idade · gerenciado por você")
        #expect(T.badgeDependent == "Dependente")
        #expect(T.dependentControlTitle == "Você controla tudo")
        #expect(T.dependentControlBody("Lia").hasPrefix("Metas de macros, cardápio, treinos, objetivos e registros de progresso de Lia são editados por você"))
        #expect([T.dependentGoals, T.dependentObjectives, T.dependentWorkouts] == ["Metas diárias de macros", "Objetivos e progresso", "Treinos"])
        #expect(T.dependentAccountTitle == "Conta Google (opcional)")
        #expect(c.dependentLink == .none)
        #expect(c.actions == [.shareLink, .editName, .remove])
        #expect([T.adultEditName, T.adultRemove] == ["Editar nome", "Remover da família"])
    }

    @Test("(RF-IDF-MEMBRO-004) C01 perfil sem conta explica o convite de vínculo e oferece compartilhá-lo")
    func dependentWithoutAccount() async throws {
        let c = try content(await World().loaded("m-lia1"))
        #expect(c.dependentLink == .none && c.actions.contains(.shareLink))
        #expect(T.dependentNoAccountBody("Lia") == "Se Lia tiver uma conta Google, compartilhe um convite de vínculo. Com a própria conta, Lia entra no app e você continua gerenciando o perfil.")
        #expect(T.dependentShareLink == "Compartilhar convite de vínculo")
    }

    @Test("(RF-IDF-MEMBRO-004) C02 vínculo pendente mostra \"Compartilhar de novo\" e cancelar")
    func dependentLinkPending() async throws {
        let w = World()
        let lia = await w.loaded("m-lia1")
        await lia.inviteAccountLink()
        let c = try content(lia)
        #expect(c.dependentLink == .pending)
        #expect(c.actions.prefix(2) == [.shareLinkAgain, .cancelLink])
        #expect(T.dependentLinkPending == "Vínculo pendente" && T.dependentShareAgain == "Compartilhar de novo")
        #expect(T.dependentCancelLink.hasPrefix("Cancelar"))
        // Cancelar volta o perfil para "sem conta".
        #expect(await lia.revokeInvite(try #require(c.linkInvite), leaveScreen: false))
        #expect(try content(lia).dependentLink == .none)
    }

    @Test("(RF-IDF-MEMBRO-004) C03 conta vinculada mostra o e-mail e \"Desvincular\"; o selo continua Dependente")
    func dependentLinked() async throws {
        let w = World()
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        let c = try content(await w.loaded("m-lia1"))
        #expect(c.dependentLink == .linked)
        #expect(c.linkedEmail == "pedro@example.test")
        #expect(c.actions.contains(.unlink) && T.dependentUnlink == "Desvincular")
        #expect(c.member.kind == .dependent) // selo "Dependente"
    }

    @Test("(RF-IDF-MEMBRO-005) C01 o dependente vê o app e o próprio perfil, não os dados de outros membros")
    func dependentSees() async throws {
        let w = await liaSignedIn()
        let data = try await list(w)
        #expect(data.viewer.isDependent && data.viewer.memberId == "m-lia1")
        #expect(Set(Tab.allCases).isSuperset(of: [.home, .nutrition, .health]))
        let lia = try #require(data.members.first { $0.memberId == "m-lia1" })
        let marina = try #require(data.members.first { $0.memberId == "m-marina1" })
        #expect(FamilyRules.canOpen(data.viewer, lia) && !FamilyRules.canOpen(data.viewer, marina))
        #expect(try content(await w.loaded("m-lia1")).own)
        let other = await w.loaded("m-marina1")
        #expect(other.state == .failed(FamilyError(.forbidden, "not-allowed")))
        #expect(data.invites.isEmpty)
    }

    @Test("(RF-IDF-MEMBRO-005) C02 o dependente não convida, não adiciona, não remove e não sai da família")
    func dependentDoes() async throws {
        let w = await liaSignedIn()
        let own = await w.loaded("m-lia1")
        // Só "Sair da conta" (RF-IDF-AUTH-008): nem "Sair da família" (RN-IDF-MEMBRO-007) nem "Excluir conta"
        // (RN-IDF-AUTH-010).
        #expect(try content(own).actions == [.signOut])
        let add = AddMemberModel(useCases: w.useCases, flash: w.flash)
        add.name = "Rafa"
        #expect(await add.submit() == nil && add.actionError?.code == "adult-required")
        let refused1 = await code { try await w.useCases.removeMember("f-1", memberId: "m-marina1") }
        #expect(refused1 == "admin-required")
        #expect(!(await own.leave()))
        #expect(own.actionError?.code == "dependent-cannot-leave")
        #expect(await w.gateway.familyId(ofUser: "u-pedro") == "f-1")
        // Com a conta vinculada, o próprio texto do perfil diz que Lia altera as próprias metas, objetivos e treinos.
        #expect(T.dependentControlBody("Lia").contains("Lia também pode alterar as próprias metas, objetivos e treinos"))
    }

    @Test("(RF-IDF-MEMBRO-005) C03 depois de o dependente ter conta, o responsável continua com autonomia total")
    func guardianKeepsControl() async throws {
        let w = await liaSignedIn()
        await w.gateway.setCurrentUser("u-guilherme")
        let lia = await w.loaded("m-lia1")
        let c = try content(lia)
        #expect(c.member.isGuardianOf && c.dependentLink == .linked)
        #expect(Set(c.actions).isSuperset(of: [.editName, .remove, .unlink]))
        #expect(await lia.rename("Lia M."))
        #expect(await w.gateway.member("m-lia1")?.displayName == "Lia M.")
    }

    @Test("(RF-IDF-MEMBRO-005) C04 o dependente não vê nem altera dados de outros membros")
    func dependentCannotTouchOthers() async throws {
        let w = await liaSignedIn()
        let refused2 = await code { _ = try await w.gateway.getMemberProfile("f-1", memberId: "m-marina1") }
        #expect(refused2 == "not-allowed")
        let refused3 = await code { try await w.useCases.rename("f-1", memberId: "m-marina1", name: "Mari") }
        #expect(refused3 == "profile-edit-not-allowed")
        let refused4 = await code { try await w.useCases.changeRole("f-1", memberId: "m-marina1", role: .admin) }
        #expect(refused4 == "admin-required")
        #expect(await w.gateway.member("m-marina1")?.displayName == "Marina")
    }

    @Test("(RF-APP-NAV-008) C02 a Lia, com a conta vinculada, vê em Família só os nomes")
    func dependentSeesNamesOnly() async throws {
        let w = await liaSignedIn()
        let context = try #require(try await w.gateway.getMyContext())
        let viewer = try #require(FamilyRules.viewer(of: context))
        let members = try await w.gateway.listMembers("f-1")
        let visible = FamilyRules.visibleMembers(viewer, members)
        #expect(visible.map(\.displayName) == ["Guilherme", "Marina", "Lia"])
        #expect(visible.map { memberMeta($0, viewer: viewer, invites: []) }
            == [T.familyMetaYourGuardian, T.familyMetaMemberGuardian, T.familyMetaDependentLinkedSelf])
        #expect(visible.map { FamilyRules.showsStatusBadge(viewer, $0) } == [false, false, true])
    }

    @Test("(RF-IDF-MEMBRO-007) C03 sem data de nascimento, nenhum dependente vira adulto sozinho")
    func noAutomaticTransition() async throws {
        let later = World.now.addingTimeInterval(20 * 365 * 86_400)
        let gateway = FakeFamilyGateway(now: { later })
        let data = try #require(try await FamilyUseCases(gateway: gateway).loadFamily())
        let lia = try #require(data.members.first { $0.memberId == "m-lia1" })
        #expect(lia.kind == .dependent && lia.role == nil)
        #expect(!Mirror(reflecting: lia).children.contains { ($0.label ?? "").lowercased().contains("birth") })
    }

    @Test("(RF-IDF-MEMBRO-009) C02 o administrador não edita o nome de outro adulto ativo")
    func adminCannotRenameAdult() async throws {
        let w = World()
        let marina = await w.loaded("m-marina1")
        #expect(!(try content(marina).actions.contains(.editName)))
        #expect(!(await marina.rename("Mari")))
        #expect(marina.actionError?.code == "profile-edit-not-allowed")
        #expect(await w.gateway.member("m-marina1")?.displayName == "Marina")
    }

    @Test("(RF-IDF-MEMBRO-009) C03 corrigir o nome do pendente muda o que o aceite mostra")
    func adminFixesPendingName() async throws {
        let w = World()
        let pedro = await w.loaded("m-pedro2")
        #expect(try content(pedro).actions.contains(.fixName))
        #expect(await pedro.rename("Pedro H."))
        // Pedro abre o link (ainda sem sessão).
        let accept = InviteModel(token: FakeFamilyGateway.pedroToken, useCases: w.useCases, flash: w.flash, session: FakeSessionProvider(signedIn: false))
        await accept.refresh()
        guard case let .signedOut(.valid(_, _, _, invited)) = accept.state else { Issue.record("esperava o aceite, veio \(accept.state)"); return }
        #expect(invited == "Pedro H.")
        #expect(T.acceptLead(invited).hasPrefix("Você aparecerá como Pedro H."))
    }

    @Test("(RF-IDF-MEMBRO-010) C02 o serviço recusa a ação não permitida e nada muda")
    func serverRefuses() async throws {
        let w = World("u-marina")
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        #expect(!(await model.rename("Casa da Marina")))
        #expect(model.actionError?.kind == .forbidden)
        let refused5 = await code { try await w.useCases.removeMember("f-1", memberId: "m-guilherme") }
        #expect(refused5 == "admin-required")
        let refused6 = await code { _ = try await w.useCases.inviteAdult("f-1", name: "Rafa") }
        #expect(refused6 == "admin-required")
        let after = try await list(w)
        #expect(after.family.name == "Família de Guilherme")
        #expect(after.members.map(\.memberId) == model.state.value?.members.map(\.memberId))
    }

    @Test("(RF-IDF-MEMBRO-010) C03 mesma regra no assistente: o pedido sem permissão não é executado e volta com o motivo")
    func assistantSameRule() async throws {
        // O assistente age com a identidade do usuário, pelos mesmos comandos (sem tela): Marina (Membro) pede para
        // renomear a família e remover alguém; o serviço recusa com o motivo e nada muda.
        let w = World("u-marina")
        let renamed = await code { try await w.useCases.renameFamily("f-1", name: "Casa da Marina") }
        #expect(renamed == "admin-required")
        let removed = await code { try await w.useCases.removeMember("f-1", memberId: "m-pedro2") }
        #expect(removed == "admin-required")
        let after = try await list(w)
        #expect(after.family.name == "Família de Guilherme")
        #expect(await w.gateway.member("m-pedro2")?.status == .pending)
    }
}

// MARK: - Convites (RF-IDF-CONVITE)

@MainActor @Suite(.serialized) struct InviteScenarioTests {
    init() { T.portuguese = true }

    @Test("(RF-IDF-CONVITE-001) C04 marcar \"É dependente\" no formulário mostra o aviso sobre dados de dependentes")
    func dependentNoticeOnForm() {
        let model = AddMemberModel(useCases: World().useCases, flash: FamilyFlash())
        model.dependent = true
        #expect(model.dependent)
        #expect(T.addDependentWarningBody == "Você é responsável pelo perfil e pelos dados deste dependente. Saiba mais na Política de privacidade.")
        #expect(T.addPrivacyPolicy == "Política de privacidade")
        #expect(LegalLinks(environment: .prod, language: "pt-BR").dependents.absoluteString == "https://my-family-pal.com/pt-br/privacy/#dependents")
    }

    @Test("(RF-IDF-CONVITE-001) C06 the Member role does not invite adults")
    func memberInvitesNoAdult() async throws {
        let w = World("u-marina")
        let data = try await list(w)
        #expect(!data.viewer.isAdmin)
        let refused = await code { _ = try await w.useCases.inviteAdult("f-1", name: "Rafa") }
        #expect(refused == "admin-required")
        #expect(try await list(w).members.count == data.members.count)
    }

    @Test("(RF-IDF-CONVITE-002) C02 o app entrega a mensagem e o link à folha do sistema; não envia nada por conta própria")
    func systemShareSheet() async throws {
        let w = World()
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        model.name = "Rafa"
        guard case let .shared(share)? = await model.submit() else { Issue.record("esperava compartilhar"); return }
        let url = try #require(share.url)
        #expect(share.message == "Guilherme convidou você para a família Família de Guilherme no My Family Pal. Toque para entrar: \(url.absoluteString)")
        // Só existe o convite pendente; a pessoa ainda não recebeu nada (o envio é pelo app que ela escolher na folha).
        let rafa = try #require(try await list(w).members.first { $0.displayName == "Rafa" })
        #expect(rafa.status == .pending)
    }

    @Test("(RF-IDF-CONVITE-002) C03 sem conexão: avisa, mantém o formulário e não cria pendente")
    func createInviteOffline() async throws {
        let base = FakeFamilyGateway(now: { World.now })
        let gateway = FlakyGateway(base: base)
        let before = try await base.listMembers("f-1").count
        gateway.connection.failure = FamilyError(.network)
        let model = AddMemberModel(useCases: FamilyUseCases(gateway: gateway), flash: FamilyFlash())
        model.name = "Rafa"
        #expect(await model.submit() == nil)
        #expect(model.actionError?.kind == .network)
        #expect(T.addErrorAdult == "Não foi possível criar o convite. Verifique a conexão e tente de novo.")
        #expect(model.name == "Rafa" && !model.dependent && model.valid)
        #expect(try await base.listMembers("f-1").count == before)
    }

    @Test("(RF-IDF-CONVITE-003) C02 fechar a folha sem enviar deixa o membro pendente e o convite compartilhável")
    func shareSheetClosed() async throws {
        let w = World()
        let add = AddMemberModel(useCases: w.useCases, flash: w.flash)
        add.name = "Rafa"
        guard case let .shared(share)? = await add.submit() else { Issue.record("esperava compartilhar"); return }
        // A folha fecha sem destino: nada mais é chamado.
        let rafa = try #require(try await list(w).members.first { $0.displayName == "Rafa" })
        #expect(rafa.status == .pending)
        let profile = await w.loaded(rafa.memberId)
        let c = try content(profile)
        #expect(c.actions.first == .shareInvite)
        await profile.shareAgain(try #require(c.joinInvite))
        #expect(profile.share?.url == share.url)
    }

    @Test("(RF-IDF-CONVITE-004) C02 C06 o link é https no domínio do ambiente: sem o app, abre a página do convite no navegador")
    func linkOpensInBrowser() async throws {
        let w = World()
        let add = AddMemberModel(useCases: w.useCases, flash: w.flash)
        add.name = "Rafa"
        guard case let .shared(share)? = await add.submit() else { Issue.record("esperava compartilhar"); return }
        let url = try #require(share.url)
        #expect(url.scheme == "https" && url.host() == AppEnvironment.dev.host)
        #expect(url.pathComponents.dropFirst().first == "invite" && url.pathComponents.count == 3)
        // O mesmo link aberto no app leva ao aceite (no computador, o web-app serve o mesmo caminho).
        #expect(DeepLinkParser.route(for: url, allowedHosts: [AppEnvironment.dev.host]) == .invite(token: url.lastPathComponent))
    }

    @Test("(RF-IDF-CONVITE-007) C02 link de convite cancelado mostra \"convite indisponível\"")
    func cancelledLink() async throws {
        let w = World()
        let pedro = await w.loaded("m-pedro2")
        #expect(await pedro.revokeInvite(try #require(try content(pedro).joinInvite), leaveScreen: true))
        await w.gateway.setCurrentUser("u-casey")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        #expect(model.state == .unavailable)
        #expect(T.acceptUnavailableTitle == "Este convite não está mais disponível")
    }

    @Test("(RF-IDF-CONVITE-009) C02 sem recusa explícita: fechar a tela não muda nada")
    func noDecline() async throws {
        let w = World("u-casey")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        guard case .ready = model.state else { Issue.record("esperava o aceite, veio \(model.state)"); return }
        // A tela só tem "Aceitar convite" e fechar; ao fechar, o convite continua aberto e Pedro, pendente.
        #expect(!model.accepted)
        #expect(await w.gateway.member("m-pedro2")?.status == .pending)
        #expect(await w.gateway.familyId(ofUser: "u-casey") == nil)
        let again = w.invite(FakeFamilyGateway.pedroToken)
        await again.refresh()
        guard case .ready = again.state else { Issue.record("o convite deveria continuar válido"); return }
    }

    @Test("(RF-IDF-CONVITE-010) C03 convite cancelado ou expirado durante o login mostra \"convite indisponível\"")
    func inviteGoneDuringSignIn() async throws {
        // Cancelado antes de o login terminar.
        let w = World("u-pedro", signedIn: false)
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        guard case .signedOut = model.state else { Issue.record("esperava sem sessão"); return }
        await w.gateway.setCurrentUser("u-guilherme")
        try await w.useCases.revokeInvite("f-1", inviteId: "i-pedro")
        await w.gateway.setCurrentUser("u-pedro")
        await model.signInAndAccept()
        #expect(model.state == .unavailable && !model.accepted)
        #expect(await w.gateway.familyId(ofUser: "u-pedro") == nil)

        // Expirado antes de o login terminar.
        let clock = TestClock()
        let gateway = FakeFamilyGateway(currentUserId: "u-pedro", now: { clock.now })
        let expiring = InviteModel(token: FakeFamilyGateway.pedroToken, useCases: FamilyUseCases(gateway: gateway), flash: FamilyFlash(),
                                   session: FakeSessionProvider(signedIn: false))
        await expiring.refresh()
        guard case .signedOut = expiring.state else { Issue.record("esperava sem sessão"); return }
        clock.now = World.now.addingTimeInterval(6 * 86_400)
        await expiring.signInAndAccept()
        #expect(expiring.state == .unavailable && !expiring.accepted)
        #expect(await gateway.familyId(ofUser: "u-pedro") == nil)
    }
}

// MARK: - Família (RF-IDF-FAMILIA)

@MainActor @Suite(.serialized) struct FamilyScenarioTests {
    init() { T.portuguese = true }

    @Test("(RF-IDF-FAMILIA-003) C02 papel Membro vê o nome da família sem opção de edição")
    func memberCannotRename() async throws {
        let w = World("u-marina")
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        let data = try #require(model.state.value)
        #expect(data.family.name == "Família de Guilherme")
        #expect(!data.viewer.isAdmin) // o lápis "Renomear a família" é só de administradores
        #expect(!(await model.rename("Casa")))
        #expect(model.actionError?.code == "admin-required")
    }

    @Test("(RF-IDF-FAMILIA-004) C02 dependente ou pendente não tem \"Tornar administrador\"")
    func invalidPromotionTarget() async throws {
        let w = World()
        for id in ["m-lia1", "m-pedro2"] {
            #expect(!(try content(await w.loaded(id)).actions.contains(.promote)), "\(id)")
            let refused7 = await code { try await w.useCases.changeRole("f-1", memberId: id, role: .admin) }
            #expect(refused7 == "not-an-active-adult")
        }
        #expect(try content(await w.loaded("m-marina1")).actions.contains(.promote))
    }

    @Test("(RF-IDF-FAMILIA-005) C01 rebaixar outro administrador")
    func demotesOtherAdmin() async throws {
        let w = World()
        try await w.useCases.changeRole("f-1", memberId: "m-marina1", role: .admin)
        let marina = await w.loaded("m-marina1")
        #expect(try content(marina).actions == [.demote, .remove])
        #expect(T.adultDemote == "Remover papel de administrador")
        #expect(await marina.changeRole(.member))
        #expect(await w.gateway.member("m-marina1")?.role == .member)
        #expect(try content(marina).member.role == .member)
    }

    @Test("(RF-IDF-FAMILIA-006) C02 no próprio perfil a ação é \"Sair da família\", não \"Remover\"")
    func ownProfileLeaves() async throws {
        let w = World()
        let actions = try content(await w.loaded("m-guilherme")).actions
        #expect(actions.contains(.leave) && !actions.contains(.remove))
        let refused8 = await code { try await w.useCases.removeMember("f-1", memberId: "m-guilherme") }
        #expect(refused8 == "use-leave-family")
    }

    @Test("(RF-IDF-FAMILIA-006) C03 com dois administradores, um remove o outro")
    func removesOtherAdmin() async throws {
        let w = World()
        try await w.useCases.changeRole("f-1", memberId: "m-marina1", role: .admin)
        let marina = await w.loaded("m-marina1")
        #expect(try content(marina).actions.contains(.remove))
        #expect(await marina.remove())
        #expect(await w.gateway.familyId(ofUser: "u-marina") == nil)
        #expect(try await list(w).family.adminMemberIds == ["m-guilherme"])
    }

    @Test("(RF-IDF-FAMILIA-006) C04 para o pendente, a ação é \"Cancelar convite\"")
    func pendingCancels() async throws {
        let c = try content(await World().loaded("m-pedro2"))
        #expect(c.actions.contains(.cancelInvite) && !c.actions.contains(.remove))
        #expect(T.pendingCancel == "Cancelar convite")
    }

    @Test("(RF-IDF-FAMILIA-008) C04 dependente com conta vinculada não tem \"Sair da família\"")
    func linkedDependentCannotLeave() async throws {
        let w = await liaSignedIn()
        let lia = await w.loaded("m-lia1")
        let c = try content(lia)
        #expect(c.own && c.member.kind == .dependent)
        #expect(!c.actions.contains(.leave))
        #expect(!(await lia.leave()))
        #expect(lia.actionError?.code == "dependent-cannot-leave")
        #expect(await w.gateway.member("m-lia1")?.userId == "u-pedro")
    }
}
