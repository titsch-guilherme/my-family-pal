import MFPAuth
import MFPConfig
import MFPNetworking
import MFPStorage
import Foundation
import os
import MFPTesting
import Testing
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

/// Mesma família semente do web-app e do Android.
@MainActor
struct World {
    // O "hoje" dos protótipos aprovados (8 de dezembro de 2026, meio-dia em Brasília), como o app sem serviço.
    nonisolated static let now = Date(timeIntervalSince1970: 1_796_742_000) // 2026-12-08T15:00:00Z
    let gateway: FakeFamilyGateway
    let useCases: FamilyUseCases
    let flash = FamilyFlash()
    let session: FakeSessionProvider

    init(_ user: String = "u-guilherme", signedIn: Bool = true, now: @escaping @Sendable () -> Date = { World.now }) {
        gateway = FakeFamilyGateway(currentUserId: user, now: now)
        useCases = FamilyUseCases(gateway: gateway)
        session = FakeSessionProvider(signedIn: signedIn)
    }

    func member(_ id: String) -> MemberModel { MemberModel(memberId: id, useCases: useCases, flash: flash, session: session) }
    func invite(_ token: String) -> InviteModel { InviteModel(token: token, useCases: useCases, flash: flash, session: session) }
    func loaded(_ id: String) async -> MemberModel { let m = member(id); await m.refresh(); return m }
}

@MainActor @Suite struct FamilyAndMembersTests {
    @Test("[RF-IDF-FAMILIA-001] C01/C02 cria com o nome sugerido e vai para o início")
    func createsFamily() async {
        let w = World("u-casey")
        let model = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await model.refresh()
        #expect(model.name == "Família de Casey")
        await model.create()
        #expect(model.next == .home)
        #expect(await w.gateway.familyId(ofUser: "u-casey") != nil)
    }

    @Test("[RF-IDF-FAMILIA-001] nome vazio não cria")
    func emptyName() async {
        let w = World("u-casey")
        await #expect(throws: FamilyError.invalidName) { _ = try await w.useCases.createFamily(name: "   ") }
    }

    @Test("[RF-IDF-FAMILIA-001] o limite de 60 conta unidades UTF-16, como o serviço (cr01 IDF-011)")
    func nameLimitCountsUTF16() {
        let family = "👨‍👩‍👧"  // 1 grapheme, 8 UTF-16 units
        #expect(FamilyRules.isValidName(String(repeating: "a", count: 60)))
        #expect(!FamilyRules.isValidName(String(repeating: "a", count: 61)))
        #expect(!FamilyRules.isValidName(String(repeating: "a", count: 53) + family))
        #expect(FamilyRules.isValidName(String(repeating: "a", count: 52) + family))
    }

    @Test("[RF-IDF-FAMILIA-001] quem já tem família vai para o início; sem conta, para os termos")
    func createRedirects() async {
        let w = World()
        let model = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await model.refresh()
        #expect(model.next == .home)
        let nobody = World("u-nova")
        let other = CreateFamilyModel(useCases: nobody.useCases, flash: nobody.flash, session: nobody.session)
        other.newAccountAwaitingRead = { _ in false }
        await other.refresh()
        #expect(other.next == .terms)
    }

    // E2E journey 01 against dev (2026-12-14): the account was created, the read model took 9.5 s to have it, and
    // "Criar sua família" sent the person back to the terms without a word.
    @Test("[RF-IDF-AUTH-011] C01 conta recém-criada que a leitura ainda não tem: criar família espera em vez de voltar aos termos")
    func createWaitsForTheNewAccount() async {
        let w = World("u-casey")
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.contextMisses = Misses(3)
        let model = CreateFamilyModel(useCases: FamilyUseCases(gateway: lagging), flash: w.flash, session: w.session)
        var awaiting = true
        model.newAccountAwaitingRead = { user in user == "user-1" && awaiting }
        model.newAccountRead = { awaiting = false }
        model.settleSleep = { _ in }
        await model.refresh()
        #expect(model.next == nil)
        #expect(model.state == .ready("Casey Lima"))
        #expect(model.name == "Família de Casey")
        #expect(!awaiting)
    }

    @Test("[RF-IDF-AUTH-011] C01 se a conta não aparece depois das esperas, criar família mostra a falha e não volta aos termos")
    func createFailsInsteadOfGoingBackToTheTerms() async {
        let w = World("u-casey")
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.contextMisses = Misses(100)
        let model = CreateFamilyModel(useCases: FamilyUseCases(gateway: lagging), flash: w.flash, session: w.session)
        model.newAccountAwaitingRead = { _ in true }
        model.newAccountRead = {}
        let waits = Counter()
        model.settleSleep = { _ in await waits.add() }
        await model.refresh()
        #expect(model.next == nil)
        #expect(model.state == .failed(FamilyError(.notFound, "account-not-registered")))
        #expect(await waits.count == 4)
    }

    // Review of PR 219: the mark of the new account outlived the session.
    @Test("[RF-IDF-AUTH-011] C01 outra pessoa que entra depois no mesmo aparelho, sem conta, vai para os termos")
    func someoneElseGoesToTheTerms() async {
        let w = World("u-nova")
        let model = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        // The mark is of another user: the session here is "user-1".
        model.newAccountAwaitingRead = { user in user == "someone-else" }
        model.settleSleep = { _ in }
        await model.refresh()
        #expect(model.next == .terms)
    }

    // E2E journey 01 on iOS against dev (2026-12-14): CreateFamily was projected 1.25 s later; Família, opened in
    // between, read "no family" and sent the person back to "Criar sua família".
    @Test("[RF-IDF-FAMILIA-001] C02 família recém-criada que a leitura ainda não tem: a lista espera em vez de voltar a criar família")
    func listWaitsForTheFamilyJustCreated() async throws {
        let w = World("u-casey")
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.staleContext = try await w.gateway.getMyContext()
        lagging.staleContextReads = Misses(2)
        let useCases = FamilyUseCases(gateway: lagging)
        let create = CreateFamilyModel(useCases: useCases, flash: w.flash, session: w.session)
        create.name = "Família de Casey"
        await create.create()
        #expect(create.next == .home)
        let list = FamilyListModel(useCases: useCases, flash: w.flash)
        let waits = Counter()
        list.settleSleep = { _ in await waits.add() }
        await list.refresh()
        #expect(!list.noFamily)
        #expect(list.state.value?.family.name == "Família de Casey")
        #expect(await waits.count >= 1)
        // Once read, the next "no family" is true again (the person left on another device, for instance).
        #expect(!w.flash.hasJustCreatedFamily())
    }

    @Test("[RF-IDF-FAMILIA-001] C02 se a família criada não aparece depois das esperas, a lista mostra a falha e não volta a criar família")
    func listFailsInsteadOfGoingBackToCreate() async throws {
        let w = World("u-casey")
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.staleContext = try await w.gateway.getMyContext()
        lagging.staleContextReads = Misses(100)
        let useCases = FamilyUseCases(gateway: lagging)
        let create = CreateFamilyModel(useCases: useCases, flash: w.flash, session: w.session)
        create.name = "Família de Casey"
        await create.create()
        let list = FamilyListModel(useCases: useCases, flash: w.flash)
        list.settleSleep = { _ in }
        await list.refresh()
        #expect(!list.noFamily)
        #expect(list.state == .failed(FamilyError(.notFound, "family-not-projected")))
    }

    @Test("[RF-IDF-FAMILIA-008] quem cria e logo sai da família não fica esperando a família criada")
    func leavingClearsTheFamilyJustCreated() {
        let flash = FamilyFlash()
        flash.familyCreated()
        #expect(flash.hasJustCreatedFamily())
        flash.familyLeft("f-9", name: "Família de Casey")
        #expect(!flash.hasJustCreatedFamily())
    }

    @Test("[RF-IDF-FAMILIA-002] C01 lista você primeiro, com pendentes e dependentes")
    func listsMembers() async throws {
        let model = FamilyListModel(useCases: World().useCases, flash: FamilyFlash())
        await model.refresh()
        let data = try #require(model.state.value)
        #expect(data.members.first?.memberId == "m-guilherme")
        #expect(data.members.contains { $0.status == .pending })
        #expect(data.members.contains { $0.kind == .dependent })
        #expect(FamilyRules.invite(of: data.invites, memberId: "m-ana3", type: .join)?.state == .expired)
    }

    @Test("[RF-IDF-FAMILIA-002] C02 membro sem papel de administrador não vê convites")
    func memberSeesNoInvites() async throws {
        let model = FamilyListModel(useCases: World("u-marina").useCases, flash: FamilyFlash())
        await model.refresh()
        let data = try #require(model.state.value)
        #expect(!data.viewer.isAdmin)
        #expect(data.invites.isEmpty)
    }

    @Test("[RF-IDF-FAMILIA-003] C01 administrador renomeia")
    func renamesFamily() async {
        let model = FamilyListModel(useCases: World().useCases, flash: FamilyFlash())
        await model.refresh()
        #expect(await model.rename("  Casa   Silva "))
        #expect(model.state.value?.family.name == "Casa Silva")
    }

    @Test("[RF-IDF-FAMILIA-003] C01 o nome novo da família aparece na hora, sem esperar a projeção")
    func renameFamilyShowsAtOnce() async {
        // E2E journey 02 against dev (2026-12-13): the list kept the old name after "Salvar".
        let w = World()
        let model = FamilyListModel(useCases: FamilyUseCases(gateway: LaggingRenameGateway(base: w.gateway)), flash: FamilyFlash())
        await model.refresh()
        #expect(await model.rename("  Casa   Silva "))
        #expect(model.state.value?.family.name == "Casa Silva")
    }

    @Test("[RF-IDF-MEMBRO-001] C01 o perfil recém-criado abre mesmo com a leitura atrasada")
    func justCreatedProfileOpens() async {
        // E2E journey 02 against dev (2026-12-13): the profile opened before the read model had the new member.
        let w = World()
        let gateway = LaggingRenameGateway(base: w.gateway, profileMisses: Misses(2))
        let model = MemberModel(memberId: "m-lia1", useCases: FamilyUseCases(gateway: gateway), flash: w.flash, session: w.session)
        await model.refresh()
        #expect(model.state.value?.member.memberId == "m-lia1")
    }

    @Test("[RF-IDF-FAMILIA-002] C03 um membro que não existe termina em não encontrado")
    func missingMemberIsNotFound() async {
        let w = World()
        let model = MemberModel(memberId: "m-nao-existe", useCases: w.useCases, flash: w.flash, session: w.session)
        await model.refresh()
        if case .failed(let e) = model.state { #expect(e.kind == .notFound) } else { Issue.record("esperava não encontrado") }
    }

    @Test("[RF-IDF-FAMILIA-002] C03 a falha passageira na releitura mantém o perfil, com o aviso (DIV-2490)", arguments: [
        HTTPFamilyGateway.domainError(.unexpectedStatus(429)), HTTPFamilyGateway.domainError(.unexpectedStatus(500)),
        FamilyError(.unauthorized), FamilyError(.conflict), FamilyError(.validation), .familyNotProjected,
    ])
    func passingFailureKeepsTheProfile(error: FamilyError) async {
        let w = World(), gateway = FlakyGateway(base: w.gateway)
        let model = MemberModel(memberId: "m-lia1", useCases: FamilyUseCases(gateway: gateway), flash: w.flash, session: w.session)
        await model.refresh()
        gateway.connection.failure = error
        await model.refresh()
        #expect(model.state.value?.member.memberId == "m-lia1" && model.refreshFailed)
        gateway.connection.failure = nil
        await model.refresh()
        #expect(!model.refreshFailed)
    }

    @Test("[RF-IDF-FAMILIA-002] C03 quem saiu da família com o perfil aberto termina em não encontrado",
          arguments: [FamilyError(.notFound, "member-not-found"), FamilyError(.forbidden, "not-a-family-member")])
    func goneMemberLeavesTheScreen(error: FamilyError) async {
        let w = World(), gateway = FlakyGateway(base: w.gateway)
        let model = MemberModel(memberId: "m-lia1", useCases: FamilyUseCases(gateway: gateway), flash: w.flash, session: w.session)
        await model.refresh()
        gateway.connection.failure = error
        await model.refresh()
        #expect(model.state == .failed(error))
    }

    @Test("[RF-IDF-FAMILIA-007] C01 o dependente removido some da lista na hora, mesmo com a leitura atrasada")
    func removedDependentLeavesTheListAtOnce() async {
        // E2E journey 02 against dev (2026-12-13): back on the list, the removed dependent was still there.
        let w = World()
        let useCases = FamilyUseCases(gateway: LaggingRenameGateway(base: w.gateway, lagRemoval: true))
        let member = MemberModel(memberId: "m-lia1", useCases: useCases, flash: w.flash, session: w.session)
        await member.refresh()
        #expect(await member.remove())
        let list = FamilyListModel(useCases: useCases, flash: w.flash)
        await list.refresh()
        #expect(list.state.value?.members.contains { $0.memberId == "m-lia1" } == false)
        #expect(list.state.value?.members.contains { $0.memberId == "m-marina1" } == true)
    }

    @Test("[RF-IDF-FAMILIA-004] C01 promove membro a administrador")
    func promotes() async {
        let w = World()
        let model = await w.loaded("m-marina1")
        #expect(await model.changeRole(.admin))
        #expect(await w.gateway.member("m-marina1")?.role == .admin)
    }

    @Test("[RF-IDF-FAMILIA-005] C02 único administrador não pode deixar o papel")
    func lastAdmin() async throws {
        let w = World()
        let model = await w.loaded("m-guilherme")
        let c = try #require(model.state.value)
        #expect(c.own && FamilyRules.isOnlyAdmin(c.data.family, memberId: "m-guilherme"))
        #expect(!c.actions.contains(.demoteSelf)) // the profile does not offer it
        #expect(!(await model.changeRole(.member)))
        #expect(model.actionError?.code == "last-admin")
    }

    @Test("[RF-IDF-FAMILIA-006] C01 remove membro adulto")
    func removesAdult() async {
        let w = World()
        let model = await w.loaded("m-marina1")
        #expect(await model.remove())
        #expect(await w.gateway.familyId(ofUser: "u-marina") == nil)
    }

    @Test("[RF-IDF-FAMILIA-007] C01 remove e exclui o perfil do dependente")
    func removesDependent() async {
        let w = World()
        let model = await w.loaded("m-lia1")
        #expect(await model.remove())
        #expect(w.flash.toast == T.dependentRemoved("Lia"))
        #expect(await w.gateway.member("m-lia1") == nil)
    }

    @Test("[RF-IDF-FAMILIA-008] C01 membro sai e vê \"Criar sua família\" com o aviso")
    func leaves() async {
        let w = World("u-marina")
        let model = await w.loaded("m-marina1")
        #expect(await model.leave())
        #expect(model.noFamily)
        let create = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await create.refresh()
        #expect(create.leftFamily == "Família de Guilherme")
    }

    @Test("[RF-IDF-FAMILIA-008] C01 quem saiu deixa de ter no aparelho os dados da família")
    func leavesNothingOnTheDevice() async {
        let w = World("u-marina")
        let cache = InMemoryCacheStore()
        await cache.set(Data("list".utf8), forKey: "shopping.snapshot.v1")
        let env = FamilyDataEnvironment(connectivity: FixedConnectivity(), cache: cache)
        let model = MemberModel(memberId: "m-marina1", useCases: w.useCases, flash: w.flash, session: w.session, env: env)
        await model.load()
        #expect(await env.read() != nil)
        #expect(await model.leave())
        #expect(await env.read() == nil)
        #expect(await cache.value(forKey: "shopping.snapshot.v1") == nil)
    }

    @Test("[RF-IDF-FAMILIA-008] C01 quem saiu vê \"Criar sua família\" mesmo com a leitura atrasada")
    func leavesWhileTheReadModelLags() async {
        // E2E journey 03 against dev (2026-12-14): the context still named the family and the app opened "Início".
        let w = World("u-marina")
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.lagLeave = true
        let useCases = FamilyUseCases(gateway: lagging)
        let model = MemberModel(memberId: "m-marina1", useCases: useCases, flash: w.flash, session: w.session)
        await model.refresh()
        #expect(await model.leave())
        let create = CreateFamilyModel(useCases: useCases, flash: w.flash, session: w.session)
        await create.refresh()
        #expect(create.next == nil)
        #expect(create.leftFamily == "Família de Guilherme")
        // Someone who is in a family and did not just leave it still goes to the app.
        let other = CreateFamilyModel(useCases: useCases, flash: FamilyFlash(), session: w.session)
        await other.refresh()
        #expect(other.next == .home)
    }

    @Test("[RF-IDF-FAMILIA-008] C02 único administrador não sai enquanto houver outros adultos")
    func lastAdminCannotLeave() async {
        let w = World()
        let model = await w.loaded("m-guilherme")
        #expect(!(await model.leave()))
        #expect(model.actionError?.code == "last-admin")
        #expect(await w.gateway.familyId(ofUser: "u-guilherme") == "f-1")
    }

    @Test("[RF-IDF-MEMBRO-001] C01 cria o perfil de dependente")
    func addsDependent() async throws {
        let w = World()
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        model.name = "Bia"
        model.dependent = true
        guard case let .dependent(id)? = await model.submit() else { Issue.record("esperava dependente"); return }
        let created = try #require(await w.gateway.member(id))
        #expect(created.kind == .dependent && created.status == .active)
    }

    @Test("[RF-IDF-MEMBRO-002] C02 an adult member is also a guardian and manages the dependent (DIV-015)")
    func memberManagesDependent() async {
        let w = World("u-marina")
        let model = await w.loaded("m-lia1")
        #expect(await model.remove())
        #expect(model.actionError == nil)
        #expect(await w.gateway.member("m-lia1") == nil)
    }

    @Test("[RF-IDF-MEMBRO-005] convite de vínculo do dependente abre a folha de compartilhamento")
    func linkInvite() async throws {
        let w = World()
        let model = await w.loaded("m-lia1")
        await model.inviteAccountLink()
        let share = try #require(model.share)
        #expect(share.name == "Lia" && share.inviter == "Guilherme" && share.family == "Família de Guilherme")
        #expect(share.url?.path().hasPrefix("/invite/") == true)
        #expect(share.message?.hasPrefix("Guilherme convidou você") == true)
    }

    @Test("[RF-IDF-CONVITE-014] C01 o convite de vínculo aparece mesmo que outra mudança chegue antes dele")
    func linkInviteShowsOnceProjected() async {
        // E2E journey 03 against dev (2026-12-16): the late effect of unlinking ended the reloads before the invite.
        let w = World()
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.lateInvites = LateInvites()
        let model = MemberModel(memberId: "m-lia1", useCases: FamilyUseCases(gateway: lagging), flash: w.flash, session: w.session)
        let gate = Gate()
        model.settleSleep = { _ in await gate.pass() }
        await model.refresh()
        await model.inviteAccountLink()
        #expect(model.state.value?.data.family.name == "Outra mudança")
        #expect(model.state.value?.data.invites.contains { $0.targetMemberId == "m-lia1" } == false)
        await gate.open()
        await model.settling?.value
        #expect(model.state.value?.data.invites.contains { $0.targetMemberId == "m-lia1" } == true)
    }

    @Test("[RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007] C01 desvincula; converte só com conta vinculada")
    func unlinkAndConvert() async {
        let w = World()
        let model = await w.loaded("m-lia1")
        await model.convertToAdult()
        #expect(model.actionError?.code == "account-not-linked")
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        await model.refresh()
        await model.convertToAdult()
        #expect(await w.gateway.member("m-lia1")?.kind == .adult)

        let w2 = World()
        await w2.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        let other = await w2.loaded("m-lia1")
        await other.unlink()
        #expect(await w2.gateway.member("m-lia1")?.userId == nil)
    }

    @Test("[RF-IDF-MEMBRO-008] C01/C02 o próprio perfil mostra o e-mail, o de outro adulto não")
    func email() async {
        let w = World()
        #expect(await w.loaded("m-guilherme").state.value?.profile.email == "guilherme@example.test")
        #expect(await w.loaded("m-marina1").state.value?.profile.email == nil)
    }

    @Test("[RF-IDF-MEMBRO-009] C01 edita o próprio nome")
    func renamesSelf() async {
        let w = World("u-marina")
        let model = await w.loaded("m-marina1")
        #expect(await model.rename("Mari"))
        #expect(await w.gateway.member("m-marina1")?.displayName == "Mari")
    }

    @Test("[RF-IDF-MEMBRO-009] C01 o nome novo aparece na hora, no perfil e na lista, sem esperar a projeção")
    func renameShowsAtOnce() async {
        // Manual test of 2026-12-13 (B4): the screen kept the old name until the read model caught up.
        // The command is accepted but the projection has not caught up: every read still returns the old name.
        let w = World("u-marina")
        let model = MemberModel(memberId: "m-marina1", useCases: FamilyUseCases(gateway: LaggingRenameGateway(base: w.gateway)), flash: w.flash, session: w.session)
        await model.refresh()
        #expect(await model.rename("  Mari  "))
        #expect(model.state.value?.member.displayName == "Mari")
        #expect(model.state.value?.data.members.first { $0.memberId == "m-marina1" }?.displayName == "Mari")
    }

    @Test("[RF-IDF-FAMILIA-004] C01 o papel novo aparece na hora, no perfil e na lista, sem esperar a projeção")
    func roleShowsAtOnce() async {
        // E2E journey 03 against dev (2026-12-14): the profile kept "Membro" after the promotion was accepted.
        // The command is accepted but the projection has not caught up: every read still returns the old role.
        let w = World()
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.lagRole = true
        let model = MemberModel(memberId: "m-marina1", useCases: FamilyUseCases(gateway: lagging), flash: w.flash, session: w.session)
        await model.refresh()
        #expect(model.state.value?.member.role == .member)
        #expect(await model.changeRole(.admin))
        #expect(model.state.value?.member.role == .admin)
        #expect(model.state.value?.data.members.first { $0.memberId == "m-marina1" }?.role == .admin)
        #expect(model.state.value?.data.family.adminMemberIds.contains("m-marina1") == true)
    }

    @Test("[RF-IDF-FAMILIA-004] C01 uma leitura atrasada não desfaz o papel novo, no perfil nem na lista")
    func roleSurvivesALaggingRead() async throws {
        // Code review of PR 139 (2026-12-14): in dev the projection took longer than the late reload, and the read
        // brought "Membro" back. The read model keeps the old role for as long as the test wants.
        let w = World()
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.lagRole = true
        let reads = Counter()
        lagging.reads = reads
        let useCases = FamilyUseCases(gateway: lagging)
        let model = MemberModel(memberId: "m-marina1", useCases: useCases, flash: w.flash, session: w.session)
        // The waits pass at once and are written down: the test follows the reloads, not the clock.
        let waits = Waits()
        model.settleSleep = { await waits.add($0) }
        await model.refresh()
        let start = await reads.count
        #expect(await model.changeRole(.admin))
        // A read that still has the old role is shown with the new one.
        await model.refresh()
        #expect(model.state.value?.member.role == .admin)
        #expect(model.state.value?.data.family.adminMemberIds.contains("m-marina1") == true)
        // The list, opened after, reads the old role too and shows the new one.
        let list = FamilyListModel(useCases: useCases, flash: w.flash)
        await list.refresh()
        #expect(list.state.value?.members.first { $0.memberId == "m-marina1" }?.role == .admin)
        #expect(list.state.value?.family.adminMemberIds.contains("m-marina1") == true)
        // The reloads after the write stop after the last wait, even with the read model still behind: the four
        // waits of the backoff, one reload after each, and nothing after.
        await model.settling?.value
        #expect(await waits.all == [.seconds(1), .seconds(2), .seconds(4), .seconds(8)])
        // Six reads since the write: one after each wait, the reload the test asked of the profile and the list's.
        #expect(await reads.count == start + 6)
        #expect(w.flash.awaitingChanges)
        // The read model catches up: the read confirms the change and nothing is left waiting.
        let familyId = try #require(model.state.value?.data.viewer.familyId)
        try await w.gateway.changeMemberRole(familyId, memberId: "m-marina1", role: .admin)
        await model.refresh()
        #expect(model.state.value?.member.role == .admin)
        #expect(!w.flash.awaitingChanges)
    }

    @Test("[RF-IDF-FAMILIA-004] C01 com a leitura em dia, uma recarga confirma o papel e as outras não acontecem")
    func reloadsStopOnceTheReadConfirms() async throws {
        let w = World()
        var counting = LaggingRenameGateway(base: w.gateway)
        let reads = Counter()
        counting.reads = reads
        let model = MemberModel(memberId: "m-marina1", useCases: FamilyUseCases(gateway: counting), flash: w.flash, session: w.session)
        let waits = Waits()
        model.settleSleep = { await waits.add($0) }
        await model.refresh()
        let before = await reads.count
        #expect(await model.changeRole(.admin))
        await model.settling?.value
        // One reload after the first wait: it shows the role, so the three others never run.
        #expect(await waits.all == [.seconds(1)])
        #expect(await reads.count == before + 1)
        #expect(!w.flash.awaitingChanges)
    }

    @Test("[RF-IDF-MEMBRO-007] C01 a conversão aparece sozinha quando a leitura alcança o comando")
    func convertShowsOnceProjected() async throws {
        // The command is accepted, but the reads of the first reload still bring the dependent: the screen reloads
        // again by itself once the read model has had time to catch up.
        let w = World()
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        let late = LateCommand()
        var lagging = LaggingRenameGateway(base: w.gateway)
        lagging.lateConvert = late
        let model = MemberModel(memberId: "m-lia1", useCases: FamilyUseCases(gateway: lagging), flash: w.flash, session: w.session)
        // The first wait is held until the test has looked at the screen; the others pass at once.
        let gate = Gate()
        model.settleSleep = { _ in await gate.pass() }
        await model.refresh()
        await model.convertToAdult()
        #expect(model.state.value?.member.kind == .dependent)
        await gate.open()
        await model.settling?.value
        #expect(model.state.value?.member.kind == .adult)
    }

    @Test("[RF-IDF-MEMBRO-010] C02 membro sem papel de administrador não muda outros adultos")
    func memberCannotChangeRoles() async {
        let w = World("u-marina")
        let model = await w.loaded("m-guilherme")
        #expect(!(await model.changeRole(.member)))
        #expect(model.actionError?.kind == .forbidden)
    }

    @Test("[RF-IDF-AUTH-010] C02 excluir a conta encerra a sessão")
    func deletesAccount() async {
        let w = World("u-marina")
        let model = await w.loaded("m-marina1")
        await model.deleteAccount()
        #expect(await w.session.signOuts == 1)
        #expect(await w.gateway.familyId(ofUser: "u-marina") == nil)
    }

    @Test("[RF-IDF-AUTH-010] C02 depois de excluir a conta o app sai sem reler a família (DIV-553)")
    func deletingTheAccountReadsNothing() async {
        let w = World("u-marina")
        let reads = Counter()
        let model = MemberModel(memberId: "m-marina1", useCases: FamilyUseCases(gateway: LaggingRenameGateway(base: w.gateway, reads: reads)),
                                flash: w.flash, session: w.session)
        await model.refresh()
        let before = await reads.count
        #expect(before > 0)
        await model.deleteAccount()
        #expect(await w.session.signOuts == 1)
        #expect(await reads.count == before)
        #expect(model.settling == nil)
    }

    @Test("[RF-IDF-AUTH-010] C04 login antigo pede para entrar de novo")
    func reauth() async {
        let w = World("u-marina")
        await w.gateway.setRecentSignIn(false)
        let model = await w.loaded("m-marina1")
        await model.deleteAccount()
        #expect(model.needsReauth)
        #expect(model.actionError == nil)
        await model.reauthenticate()
        #expect(!model.needsReauth)
    }

    @Test("[RF-IDF-AUTH-010] C02 (DIV-2102) no perfil de quem tem família, entrar de novo pede a reautenticação, e não um login comum")
    func reauthenticationIsNotAPlainSignIn() async {
        let w = World("u-marina")
        let session = SignInRecorder()
        let model = MemberModel(memberId: "m-marina1", useCases: w.useCases, flash: w.flash, session: session)
        await model.reauthenticate()
        #expect(await session.calls == ["reauthenticate"])
        #expect(model.actionError == nil)
    }

    @Test("[RF-IDF-AUTH-010] C08 Google recusado ou de outra conta não é uma falha de rede, e sem rede fica o texto de conexão; fechar o navegador não muda nada")
    func failedReauthenticationTellsThePerson() async {
        let w = World("u-marina")
        let failed = MemberModel(memberId: "m-marina1", useCases: w.useCases, flash: w.flash, session: SignInRecorder(.refused))
        await failed.reauthenticate()
        #expect(failed.actionError == .reauthenticationRefused)
        let offline = MemberModel(memberId: "m-marina1", useCases: w.useCases, flash: w.flash, session: SignInRecorder(.failed))
        await offline.reauthenticate()
        #expect(errorText(offline.actionError) == T.commonNetwork && offline.actionError != .reauthenticationRefused)
        let cancelled = MemberModel(memberId: "m-marina1", useCases: w.useCases, flash: w.flash, session: SignInRecorder(.cancelled))
        await cancelled.reauthenticate()
        #expect(cancelled.actionError == nil)
    }
}

@MainActor @Suite struct InviteTests {
    @Test("[RF-IDF-CONVITE-001, RF-IDF-CONVITE-002] C01 cria o convite e abre a folha de compartilhamento")
    func invitesAdult() async {
        let w = World()
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        model.name = "  Rafa "
        guard case let .shared(share)? = await model.submit() else { Issue.record("esperava compartilhar"); return }
        #expect(share.name == "Rafa" && share.inviter == "Guilherme")
        #expect(share.url?.absoluteString.contains("/invite/") == true)
        #expect(w.flash.toast == T.familyAfterShare("Rafa"))
    }

    @Test("[RF-IDF-CONVITE-001] C05 nome vazio não envia")
    func emptyInvite() async {
        let model = AddMemberModel(useCases: World().useCases, flash: FamilyFlash())
        model.name = "   "
        #expect(!model.valid)
        #expect(await model.submit() == nil)
    }

    @Test("[RF-IDF-CONVITE-003, RF-IDF-CONVITE-006] C01 pendente mostra a validade; reenviar devolve o mesmo link, criado em outra sessão, sem mudar a validade")
    func pendingInvite() async throws {
        let w = World()
        let model = await w.loaded("m-pedro2")
        let invite = try #require(FamilyRules.invite(of: model.state.value!.data.invites, memberId: "m-pedro2", type: .join))
        #expect(invite.state == .open)
        await model.shareAgain(invite)
        #expect(model.share?.url == URL(string: "https://dev.my-family-pal.com/invite/\(FakeFamilyGateway.pedroToken)"))
        let after = try await w.gateway.listPendingInvites(model.state.value!.data.viewer.familyId)
        #expect(after.first { $0.inviteId == invite.inviteId }?.expiresAt == invite.expiresAt)
    }

    @Test("[RF-IDF-CONVITE-007] C01 cancela e o membro sai da lista")
    func revokes() async throws {
        let w = World()
        let model = await w.loaded("m-pedro2")
        let invite = try #require(FamilyRules.invite(of: model.state.value!.data.invites, memberId: "m-pedro2"))
        let listed = model.state.value!.data.members
        #expect(await model.revokeInvite(invite, leaveScreen: true))
        #expect(w.flash.toast == T.pendingCancelled)
        // A list read before the read model catches up still brings the pending member: the screen hides it.
        #expect(listed.contains { $0.memberId == "m-pedro2" })
        #expect(!w.flash.withoutRemoved(listed).members.contains { $0.memberId == "m-pedro2" })
        #expect(await w.gateway.member("m-pedro2") == nil)
    }

    @Test("[RF-IDF-CONVITE-008] C01 expirado gera um novo link")
    func renews() async {
        let w = World()
        let model = await w.loaded("m-ana3")
        await model.renewInvite()
        #expect(model.share?.url != nil)
        #expect(FamilyRules.invite(of: model.state.value!.data.invites, memberId: "m-ana3", type: .join)?.state == .open)
    }

    @Test("[RF-IDF-CONVITE-009] C01 sem sessão mostra quem convidou e o nome")
    func signedOut() async {
        let w = World("u-pedro", signedIn: false)
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        #expect(model.state == .signedOut(.valid(type: .join, familyName: "Família de Guilherme", inviterFirstName: "Guilherme", invitedName: "Pedro")))
    }

    @Test("[RF-IDF-CONVITE-010] C02 com sessão e sem família aceita e entra")
    func accepts() async {
        let w = World("u-pedro")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        await model.accept()
        #expect(model.accepted)
        #expect(await w.gateway.member("m-pedro2")?.status == .active)
    }

    @Test("[RF-IDF-CONVITE-010][RF-IDF-AUTH-005] CONVITE-010 C01 e AUTH-005 C02: entrar com Google aceita sem segundo toque")
    func signInAccepts() async {
        let w = World("u-pedro", signedIn: false)
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        await model.signInAndAccept()
        #expect(model.accepted)
    }

    @Test("[RF-IDF-AUTH-011] C01 pessoa nova aceita os termos ao aceitar o convite")
    func newPersonAccepts() async {
        let w = World("u-nova")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        guard case .ready(_, registered: false) = model.state else { Issue.record("esperava conta nova"); return }
        await model.accept()
        #expect(await w.gateway.familyId(ofUser: "u-nova") == "f-1")
    }

    @Test("[RF-IDF-AUTH-011] C01 (DIV-2765) pessoa nova aceita, com o convite, a versão dos termos em vigor no serviço")
    func newPersonAcceptsTheServedTerms() async {
        let w = World("u-nova")
        await w.gateway.setTermsInForce("terms-0.4+privacy-0.2")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        // Another version with the invite open: refused, read again and accepted on the second touch.
        await w.gateway.setTermsInForce("terms-0.5+privacy-0.2")
        await model.accept()
        #expect(!model.accepted && model.actionError != nil)
        #expect(await w.gateway.registeredTerms == nil)
        await model.refresh()
        await model.accept()
        #expect(model.accepted)
        #expect(await w.gateway.registeredTerms == "terms-0.5+privacy-0.2")
    }

    @Test("[RF-IDF-CONVITE-010] (DEC-2766) na volta do login, versão dos termos que não é a do app espera o toque; com conta, aceita sozinho",
          arguments: [("u-nova", false), ("u-pedro", true)])
    func otherTermsWaitForTheTouch(user: String, acceptsAlone: Bool) async {
        let w = World(user, signedIn: false)
        await w.gateway.setTermsInForce("terms-0.4+privacy-0.2")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        await model.signInAndAccept()
        #expect(model.accepted == acceptsAlone)
        guard !acceptsAlone else { return }
        // Nothing registered yet: the invite stays open, with the links of both texts, and the touch accepts what is in force.
        guard case .ready(_, registered: false) = model.state else { Issue.record("the invite should wait for the touch"); return }
        #expect(await w.gateway.registeredTerms == nil)
        await model.accept()
        #expect(model.accepted)
        #expect(await w.gateway.registeredTerms == "terms-0.4+privacy-0.2")
    }

    @Test("[RF-IDF-CONVITE-011] C01 expirado e inexistente mostram a mesma tela")
    func unavailable() async {
        let w = World("u-pedro")
        let expired = w.invite(FakeFamilyGateway.anaToken), missing = w.invite("token-que-nao-existe-000000")
        await expired.refresh()
        await missing.refresh()
        #expect(expired.state == .unavailable && missing.state == .unavailable)
    }

    @Test("[RF-IDF-CONVITE-011] C01 um token fora do formato mostra a mesma tela, sem perguntar ao serviço")
    func malformedToken() async {
        let w = World("u-pedro")
        // The service answers 400 to these tokens, which the screen would show as an error.
        let service = RefusedPreviews()
        let useCases = FamilyUseCases(gateway: HTTPFamilyGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service)))
        for token in ["", "curto", String(repeating: "a", count: 21), String(repeating: "a", count: 129), "token com espaco 00000000"] {
            let model = InviteModel(token: token, useCases: useCases, flash: w.flash, session: w.session)
            await model.refresh()
            #expect(model.state == .unavailable, "\(token)")
        }
        #expect(await service.asked.isEmpty)
        // The limits of the contract are asked.
        let limits = [String(repeating: "a", count: 22), String(repeating: "a", count: 128)]
        for token in limits { await InviteModel(token: token, useCases: useCases, flash: w.flash, session: w.session).refresh() }
        #expect(await service.asked == limits)
    }

    @Test("[RF-IDF-CONVITE-012] C01 já faz parte desta família")
    func alreadyMember() async {
        let w = World("u-marina")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        await model.accept()
        #expect(model.state == .alreadyMember)
    }

    @Test("[RF-IDF-CONVITE-013] C01/C02 sai da família atual e aceita")
    func switchesFamily() async {
        let w = World("u-casey")
        let created = try? await w.useCases.createFamily(name: "Família de Casey")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        guard case let .otherFamily(_, data, blocked, onlyAdult) = model.state else { Issue.record("esperava outra família"); return }
        #expect(data.family.name == "Família de Casey" && onlyAdult && !blocked)
        await model.switchAndAccept()
        #expect(model.accepted)
        #expect(await w.gateway.familyId(ofUser: "u-casey") == "f-1")
        #expect(await w.gateway.families[created ?? ""] == nil)
    }

    @Test("[RF-IDF-CONVITE-013] C02 quem troca de família deixa de ter no aparelho os dados da anterior")
    func switchLeavesNothingOnTheDevice() async throws {
        let w = World("u-casey")
        _ = try await w.useCases.createFamily(name: "Família de Casey")
        let cache = InMemoryCacheStore()
        await cache.set(Data("list".utf8), forKey: "shopping.snapshot.v1")
        let model = InviteModel(token: FakeFamilyGateway.pedroToken, useCases: w.useCases, flash: w.flash, session: w.session, cache: cache)
        await model.refresh()
        #expect(await cache.value(forKey: "shopping.snapshot.v1") != nil)
        await model.switchAndAccept()
        #expect(model.accepted)
        #expect(await cache.value(forKey: "shopping.snapshot.v1") == nil)
    }

    // cr01 IDF-006: leaving and accepting were two commands; the sole adult lost the family when the accept failed.
    @Test("[RF-IDF-CONVITE-013] C02 convite cancelado durante a troca: o único adulto continua na família atual")
    func switchKeepsFamilyWhenInviteIsGone() async throws {
        let w = World("u-casey")
        let created = try await w.useCases.createFamily(name: "Família de Casey")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        guard case .otherFamily(_, _, _, true) = model.state else { Issue.record("esperava outra família, único adulto"); return }
        let invite = try #require(await w.gateway.families["f-1"]?.invites.first { $0.token == FakeFamilyGateway.pedroToken })
        invite.status = "revoked"
        await model.switchAndAccept()
        #expect(model.state == .unavailable)
        #expect(!model.accepted)
        #expect(await w.gateway.families[created] != nil)
        #expect(await w.gateway.familyId(ofUser: "u-casey") == created)
    }

    @Test("[RF-IDF-CONVITE-013] o corpo do AcceptInvite só leva leaveCurrentFamily na troca")
    func acceptInviteBody() throws {
        let plain = String(data: try JSONEncoder().encode(AcceptInviteBody(inviteToken: "t", leaveCurrentFamily: nil)), encoding: .utf8)
        #expect(plain == #"{"inviteToken":"t"}"#)
        let switching = try JSONSerialization.jsonObject(with: JSONEncoder().encode(AcceptInviteBody(inviteToken: "t", leaveCurrentFamily: true))) as? [String: Any]
        #expect(switching?["leaveCurrentFamily"] as? Bool == true)
    }

    @Test("[RF-IDF-CONVITE-013] C03 único administrador com outros adultos é bloqueado")
    func blocked() async throws {
        let w = World()
        await w.gateway.setCurrentUser("u-casey")
        let familyId = try await w.useCases.createFamily(name: "Família de Casey")
        _ = try await w.useCases.inviteAdult(familyId, name: "Bruno")
        let bruno = try #require(await w.gateway.families[familyId]?.members.first { $0.displayName == "Bruno" })
        bruno.status = .active
        bruno.userId = "u-bruno"
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        guard case let .otherFamily(_, _, blocked, _) = model.state else { Issue.record("esperava outra família"); return }
        #expect(blocked)
    }

    @Test("[RF-LND-LEGAL-001] C02 o aviso de dependente leva à seção sobre dependentes da política")
    func dependentsLink() {
        #expect(LegalLinks(environment: .dev, language: "pt-BR").dependents.absoluteString == "https://dev.my-family-pal.com/pt-br/privacy/#dependents")
        #expect(LegalLinks(environment: .dev, language: "en-US").dependents.absoluteString == "https://dev.my-family-pal.com/privacy/#dependents")
    }
}

/// Convite de vínculo de conta Google a perfil de dependente (RF-IDF-CONVITE-014), do perfil de Lia ao aceite.
@MainActor @Suite struct AccountLinkInviteTests {
    /// Cria o convite de vínculo de Lia como Guilherme e devolve o token do link compartilhado.
    private func linkToken(_ w: World) async throws -> String {
        let lia = await w.loaded("m-lia1")
        await lia.inviteAccountLink()
        let url = try #require(lia.share?.url)
        return url.lastPathComponent
    }

    @Test("[RF-IDF-CONVITE-014] C01 criar convite de vínculo abre o compartilhamento e o perfil mostra vínculo pendente")
    func createsLinkInvite() async throws {
        let w = World()
        let lia = await w.loaded("m-lia1")
        #expect(FamilyRules.invite(of: lia.state.value?.data.invites ?? [], memberId: "m-lia1", type: .link) == nil)
        await lia.inviteAccountLink()
        #expect(lia.share?.name == "Lia")
        await lia.refresh()
        let invite = try #require(FamilyRules.invite(of: lia.state.value?.data.invites ?? [], memberId: "m-lia1", type: .link))
        #expect(invite.state == .open)
        #expect(lia.state.value?.member.hasLinkedAccount == false)
    }

    @Test("[RF-IDF-CONVITE-014] C01 convite de vínculo vencido gera outro e abre o compartilhamento")
    func replacesExpiredLinkInvite() async throws {
        let today = OSAllocatedUnfairLock(initialState: World.now.addingTimeInterval(-8 * 86_400))
        let w = World(now: { today.withLock { $0 } })
        _ = try await w.useCases.inviteAccountLink("f-1", memberId: "m-lia1")
        today.withLock { $0 = World.now }
        let lia = await w.loaded("m-lia1")
        #expect(FamilyRules.invite(of: lia.state.value?.data.invites ?? [], memberId: "m-lia1", type: .link)?.state == .expired)
        await lia.renewInvite()
        #expect(lia.share?.url != nil)
        #expect(FamilyRules.invite(of: lia.state.value?.data.invites ?? [], memberId: "m-lia1", type: .link)?.state == .open)
    }

    @Test("[RF-IDF-CONVITE-014] C02 conta sem família aceita o vínculo e Lia continua dependente")
    func acceptsLinkInvite() async throws {
        let w = World()
        let token = try await linkToken(w)
        await w.gateway.setCurrentUser("u-pedro")
        let model = w.invite(token)
        await model.refresh()
        guard case let .ready(.valid(type, _, inviter, invited), _) = model.state else { Issue.record("esperava convite válido, veio \(model.state)"); return }
        #expect(type == .link && inviter == "Guilherme" && invited == "Lia")
        #expect(T.acceptLinkTitle(invited) == "Vincular sua conta Google ao perfil de Lia")
        await model.accept()
        #expect(model.accepted)
        let lia = try #require(await w.gateway.member("m-lia1"))
        #expect(lia.userId == "u-pedro" && lia.kind == .dependent)
    }

    @Test("[RF-IDF-CONVITE-014] C03 conta que já participa de família não é vinculada")
    func linkInviteForAccountInFamily() async throws {
        let w = World()
        let token = try await linkToken(w)
        await w.gateway.setCurrentUser("u-marina")
        let model = w.invite(token)
        await model.refresh()
        guard case .linkInFamily = model.state else { Issue.record("esperava conta já em família, veio \(model.state)"); return }
        #expect(await w.gateway.member("m-lia1")?.userId == nil)
    }

    @Test("[RF-IDF-CONVITE-014] C03 (DIV-2772) desistir do login de \"Entrar com outra conta\" deixa o convite pedindo o login")
    func givesUpOnTheOtherAccount() async throws {
        let w = World()
        let token = try await linkToken(w)
        await w.gateway.setCurrentUser("u-marina")
        let model = w.invite(token)
        await model.refresh()
        #expect(model.signedIn)
        await w.session.setNextSignIn(.cancelled)
        await model.signInWithOtherAccount()
        #expect(await w.session.signOuts == 1)
        #expect(await w.session.accountChoices == 1, "sem pedir a escolha, a mesma conta pode voltar (DIV-2781)")
        guard case .signedOut = model.state else { Issue.record("esperava o login, veio \(model.state)"); return }
        #expect(!model.signedIn)
        // Back to the sign-in, now as who the profile is for.
        await w.session.setNextSignIn(.success)
        await w.gateway.setCurrentUser("u-pedro")
        await model.signInAndAccept()
        #expect(model.accepted)
        #expect(await w.gateway.member("m-lia1")?.userId == "u-pedro")
    }
}

@MainActor @Suite struct InviteAfterTheSessionTests {
    @Test("[RF-IDF-CONVITE-013] C01 (DIV-2772) a sessão termina com o convite aberto: a família da pessoa anterior sai da tela")
    func otherFamilyLeavesTheScreen() async throws {
        let w = World("u-casey")
        _ = try await w.useCases.createFamily(name: "Família de Casey")
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        guard case .otherFamily = model.state else { Issue.record("esperava outra família, veio \(model.state)"); return }
        // With the session still on, nothing changes.
        await model.sessionEnded()
        guard case .otherFamily = model.state else { Issue.record("mudou com a sessão aberta: \(model.state)"); return }
        model.actionError = FamilyError(.network)
        await w.session.signOut()
        await model.sessionEnded()
        guard case .signedOut = model.state else { Issue.record("esperava o login, veio \(model.state)"); return }
        #expect(!model.signedIn)
        // Nor does who enters next read what failed for the one before.
        #expect(model.actionError == nil)
    }

    @Test("[RF-IDF-CONVITE-013] C01 (DIV-2773) a sessão termina com a família ainda sendo lida: a resposta atrasada não traz a pessoa anterior de volta")
    func lateAnswerOfWhoLeft() async throws {
        let w = World("u-casey")
        _ = try await w.useCases.createFamily(name: "Família de Casey")
        let gateway = FlakyGateway(base: w.gateway)
        let model = InviteModel(token: FakeFamilyGateway.pedroToken, useCases: FamilyUseCases(gateway: gateway), flash: w.flash, session: w.session)
        gateway.connection.duringFamily = {
            gateway.connection.duringFamily = nil
            await w.session.signOut()
            await model.sessionEnded()
        }
        await model.refresh()
        #expect(gateway.connection.duringFamily == nil)
        guard case .signedOut = model.state else { Issue.record("esperava o login, veio \(model.state)"); return }
        #expect(!model.signedIn)
    }

    @Test("[RF-IDF-CONVITE-013] C01 (DIV-2617) a sessão termina com o aceite em andamento: a resposta não põe o erro na tela nem abre o app",
          arguments: [true, false])
    func lateAcceptOfWhoLeft(fails: Bool) async {
        let w = World("u-pedro")
        let gateway = FlakyGateway(base: w.gateway)
        let model = InviteModel(token: FakeFamilyGateway.pedroToken, useCases: FamilyUseCases(gateway: gateway), flash: w.flash, session: w.session)
        await model.refresh()
        guard case .ready = model.state else { Issue.record("esperava o convite, veio \(model.state)"); return }
        gateway.connection.duringAccept = {
            await w.session.signOut()
            await model.sessionEnded()
            if fails { gateway.connection.failure = FamilyError(.network) }
        }
        await model.accept()
        #expect(model.actionError == nil && !model.accepted)
        // Accepted meanwhile, the invite is used.
        guard fails else { #expect(model.state == .unavailable); return }
        guard case .signedOut = model.state else { Issue.record("esperava o login, veio \(model.state)"); return }
    }
}

/// Session that records which sign-in was asked for.
private actor SignInRecorder: SessionProvider {
    private(set) var calls: [String] = []
    private let outcome: SignInOutcome
    init(_ outcome: SignInOutcome = .success) { self.outcome = outcome }
    func accessToken() async -> String? { nil }
    func signIn() async -> SignInOutcome { calls.append("signIn"); return .success }
    func reauthenticate() async -> SignInOutcome { calls.append("reauthenticate"); return outcome }
    func signOut() async {}
}

private actor Misses {
    private var left: Int
    init(_ left: Int) { self.left = left }
    func take() -> Bool { if left > 0 { left -= 1; return true }; return false }
}

/// A command the read model only shows after a number of reads, like a projection that is still catching up.
private actor LateCommand {
    private var command: (@Sendable () async throws -> Void)?
    private var staleReads = 0
    func accept(_ command: @escaping @Sendable () async throws -> Void, staleReads: Int) { self.command = command; self.staleReads = staleReads }
    func beforeRead() async {
        guard let command else { return }
        if staleReads > 0 { staleReads -= 1; return }
        self.command = nil
        try? await command()
    }
}

/// Writes down the waits between reloads, which pass at once.
private actor Waits {
    private(set) var all: [Duration] = []
    func add(_ wait: Duration) { all.append(wait) }
}

/// Holds whoever passes until it is opened.
private actor Gate {
    private var isOpen = false
    private var waiting: [CheckedContinuation<Void, Never>] = []
    func pass() async {
        if isOpen { return }
        await withCheckedContinuation { waiting.append($0) }
    }
    func open() {
        isOpen = true
        waiting.forEach { $0.resume() }
        waiting = []
    }
}

/// The family service refusing every invite token with 400, as it does with the ones out of the contract's format.
private actor RefusedPreviews: HTTPTransport {
    private(set) var asked: [String] = []
    func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let token = URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "inviteToken" }?.value
        asked.append(token ?? "")
        return (Data("{}".utf8), HTTPURLResponse(url: request.url!, statusCode: 400, httpVersion: nil, headerFields: nil)!)
    }
}

/// Counts the reads of the member list.
private actor Counter {
    private(set) var count = 0
    func add() { count += 1 }
}

/// The pending invites as they were before a command, for the next reads.
private actor LateInvites {
    private var old: [PendingInvite] = []
    private var left = 0
    func hold(_ invites: [PendingInvite], reads: Int) { old = invites; left = reads }
    func take() -> [PendingInvite]? {
        guard left > 0 else { return nil }
        left -= 1
        return old
    }
}

/// Accepts CMD-UpdateMemberProfile and CMD-RenameFamily without changing the read model, like a projection that has not caught up yet.
private struct LaggingRenameGateway: FamilyGateway {
    let base: FakeFamilyGateway
    /// How many reads of a profile still answer "not found" (a member the read model does not have yet).
    var profileMisses: Misses?
    /// CMD-RemoveMember is accepted, but the read model still lists the member.
    var lagRemoval = false
    /// CMD-ChangeMemberRole is accepted, but the read model still has the old role.
    var lagRole = false
    /// CMD-LeaveFamily is accepted, but the context still names the family.
    var lagLeave = false
    /// CMD-ConvertDependentToAdult is accepted, but the reads of the first reload still bring the dependent.
    var lateConvert: LateCommand?
    /// Counts every read of the member list (one per reload of a screen).
    var reads: Counter?
    /// How many reads of the context still answer "no account" (an account the read model does not have yet).
    var contextMisses: Misses?
    /// The context as it was before a command, and how many reads still answer it (a projection that is behind).
    var staleContext: MyContext?
    var staleContextReads: Misses?
    /// CMD-CreateAccountLinkInvite is accepted and another change arrives first: the first reads lack the invite.
    var lateInvites: LateInvites?
    func getMyContext() async throws -> MyContext? {
        if let contextMisses, await contextMisses.take() { return nil }
        if let staleContext, let staleContextReads, await staleContextReads.take() { return staleContext }
        return try await base.getMyContext()
    }
    func getFamily(_ familyId: String) async throws -> FamilySummary { try await base.getFamily(familyId) }
    func listMembers(_ familyId: String) async throws -> [MemberItem] { await reads?.add(); await lateConvert?.beforeRead(); return try await base.listMembers(familyId) }
    func getMemberProfile(_ familyId: String, memberId: String) async throws -> MemberProfile {
        await lateConvert?.beforeRead()
        if let profileMisses, await profileMisses.take() { throw FamilyError(.notFound) }
        return try await base.getMemberProfile(familyId, memberId: memberId)
    }
    func listPendingInvites(_ familyId: String) async throws -> [PendingInvite] {
        if let old = await lateInvites?.take() { return old }
        return try await base.listPendingInvites(familyId)
    }
    func getInvitePreview(_ token: String) async throws -> InvitePreview { try await base.getInvitePreview(token) }
    func getInviteShareLink(_ familyId: String, inviteId: String) async throws -> URL { try await base.getInviteShareLink(familyId, inviteId: inviteId) }
    func createFamily(name: String) async throws -> String { try await base.createFamily(name: name) }
    func renameFamily(_ familyId: String, name: String) async throws {}
    func changeMemberRole(_ familyId: String, memberId: String, role: MemberRole) async throws { if !lagRole { try await base.changeMemberRole(familyId, memberId: memberId, role: role) } }
    func removeMember(_ familyId: String, memberId: String) async throws { if !lagRemoval { try await base.removeMember(familyId, memberId: memberId) } }
    func leaveFamily(_ familyId: String) async throws { if !lagLeave { try await base.leaveFamily(familyId) } }
    func addDependent(_ familyId: String, displayName: String) async throws -> String { try await base.addDependent(familyId, displayName: displayName) }
    func updateMemberProfile(_ familyId: String, memberId: String, displayName: String) async throws {}
    func unlinkAccount(_ familyId: String, memberId: String) async throws { try await base.unlinkAccount(familyId, memberId: memberId) }
    func convertDependentToAdult(_ familyId: String, memberId: String) async throws {
        guard let lateConvert else { return try await base.convertDependentToAdult(familyId, memberId: memberId) }
        let base = base
        await lateConvert.accept({ try await base.convertDependentToAdult(familyId, memberId: memberId) }, staleReads: 2)
    }
    func createInvite(_ familyId: String, invitedName: String) async throws -> InviteLink { try await base.createInvite(familyId, invitedName: invitedName) }
    func renewInvite(_ familyId: String, memberId: String) async throws -> InviteLink { try await base.renewInvite(familyId, memberId: memberId) }
    func createAccountLinkInvite(_ familyId: String, memberId: String) async throws -> InviteLink {
        if let lateInvites {
            await lateInvites.hold(try await base.listPendingInvites(familyId), reads: 2)
            try await base.renameFamily(familyId, name: "Outra mudança")
        }
        return try await base.createAccountLinkInvite(familyId, memberId: memberId)
    }
    func revokeInvite(_ familyId: String, inviteId: String) async throws { try await base.revokeInvite(familyId, inviteId: inviteId) }
    func acceptInvite(token: String, leaveCurrentFamily: Bool) async throws { try await base.acceptInvite(token: token, leaveCurrentFamily: leaveCurrentFamily) }
    func registerUserAccount(termsVersion: String) async throws { try await base.registerUserAccount(termsVersion: termsVersion) }
    func deleteUserAccount() async throws { try await base.deleteUserAccount() }
    func getTrainingDefaults(_ familyId: String, memberId: String) async throws -> TrainingDefaults { try await base.getTrainingDefaults(familyId, memberId: memberId) }
    func setTrainingDefaults(_ familyId: String, memberId: String, _ defaults: TrainingDefaults) async throws { try await base.setTrainingDefaults(familyId, memberId: memberId, defaults) }
}
