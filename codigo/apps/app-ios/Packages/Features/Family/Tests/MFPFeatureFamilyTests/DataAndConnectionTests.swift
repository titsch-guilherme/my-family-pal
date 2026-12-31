import Foundation
import MFPFeatureFamilyFakes
import MFPNetworking
import MFPStorage
import Testing
@testable import MFPFeatureFamily

private let busy = FamilyError(.network)
private let refused = FamilyError(.forbidden, "not-a-family-member")

/// Data and connection on the Family screen and on the profiles (00-compartilhado, RF-APP-DADOS-001 to -004; prototype
/// compartilhado/DadosEConexao): stored state, pull to refresh, offline and unavailable actions.
@MainActor
struct DataWorld {
    var w = World()
    let connectivity = FixedConnectivity(online: true)
    let cache = InMemoryCacheStore()
    var env: FamilyDataEnvironment { FamilyDataEnvironment(connectivity: connectivity, cache: cache, now: { World.now }) }

    func list() -> FamilyListModel { FamilyListModel(useCases: w.useCases, flash: w.flash, env: env) }
    func member(_ id: String) -> MemberModel { MemberModel(memberId: id, useCases: w.useCases, flash: w.flash, session: w.session, env: env) }
}

@MainActor @Suite struct DataAndConnectionTests {
    // MARK: RF-APP-DADOS-001

    @Test("[RF-APP-DADOS-001] C01 opens with what is stored on the device, even without network")
    func opensWithSaved() async {
        let d = DataWorld()
        await d.list().load()
        await d.w.gateway.setNetworkDown(true)
        let again = d.list()
        await again.load()
        #expect(again.state.value?.members.contains { $0.displayName.hasPrefix("Marina") } == true)
        #expect(again.savedAt == World.now)
    }

    @Test("[RF-APP-DADOS-001] C02 first time with nothing stored and no network shows the error, not an empty list")
    func firstTimeOffline() async {
        let d = DataWorld()
        await d.w.gateway.setNetworkDown(true)
        let model = d.list()
        await model.load()
        guard case .failed(let e) = model.state else { Issue.record("esperava erro"); return }
        #expect(e.kind == .network)
    }

    @Test("[RF-APP-DADOS-001] C03 the refresh replaces the content without going through loading")
    func refreshKeepsContent() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        await d.w.gateway.setNetworkDown(true)
        await model.refresh()
        #expect(model.state.value != nil, "a failed refresh keeps the data on screen")
    }

    // MARK: RF-APP-DADOS-002

    @Test("[RF-APP-DADOS-002] C01 and C04 pulling fetches again; C03 the VoiceOver Atualizar action uses the same path and reports the end for the \"Atualizado\" announcement")
    func pullRefreshes() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        let before = await d.w.gateway.contextReads
        await model.userRefresh()
        #expect(await d.w.gateway.contextReads == before + 1)
        #expect(model.refreshedCount == 1)
        #expect(!model.refreshing)
        #expect(T.dataRefreshed == "Atualizado" || T.dataRefreshed == "Updated")
    }

    // cr01 CMP-003 (APP-P-10, DEC-415): online, a refresh that fails keeps the data with the notice and the time, and
    // is announced as a failure, never as "Atualizado"; the next one that works clears it.
    @Test("[RF-APP-DADOS-002] C04 a refresh that fails keeps the list, shows the notice and is not announced as done")
    func failedRefresh() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        await d.w.gateway.setNetworkDown(true)
        await model.userRefresh()
        #expect(model.state.value != nil)
        #expect(model.refreshFailed)
        #expect(model.offlineText(hasData: true) == T.dataRefreshFailedShowing(dataTime(World.now)))
        #expect(model.refreshedAnnouncement == T.dataRefreshFailedShowing(dataTime(World.now)))
        await d.w.gateway.setNetworkDown(false)
        await model.userRefresh()
        #expect(!model.refreshFailed)
        #expect(model.offlineText(hasData: true) == nil)
        #expect(model.refreshedAnnouncement == T.dataRefreshed)
    }

    @Test("[RF-APP-DADOS-002] C05 pulling offline warns with the data time and does not fetch")
    func pullOffline() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        d.connectivity.set(false)
        let before = await d.w.gateway.contextReads
        await model.userRefresh()
        #expect(await d.w.gateway.contextReads == before)
        #expect(model.state.value != nil)
        #expect(d.w.flash.toast == T.dataOfflinePull(dataTime(World.now)))
    }

    // MARK: RF-APP-DADOS-003

    @Test("[RF-APP-DADOS-003] C01 offline shows the notice with the time; C03 online, no notice")
    func offlineBanner() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        #expect(model.offlineText(hasData: true) == nil)
        d.connectivity.set(false)
        #expect(model.offlineText(hasData: true) == T.dataOfflineShowing(dataTime(World.now)))
    }

    @Test("[RF-APP-DADOS-003] C02 the connection comes back: refreshes on its own and the notice goes away")
    func reconnectRefreshes() async throws {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        d.connectivity.set(false)
        let before = await d.w.gateway.contextReads
        d.connectivity.set(true)
        for _ in 0..<50 where await d.w.gateway.contextReads == before { try await Task.sleep(for: .milliseconds(10)) }
        #expect(await d.w.gateway.contextReads > before)
        #expect(model.offlineText(hasData: true) == nil)
    }

    // cr01 CMP-006: each model used to leave its reconnect closure registered for good.
    @Test("[RF-APP-DADOS-003] C02 a screen that closed stops refreshing on reconnect")
    func reconnectReleased() async {
        let d = DataWorld()
        var model: FamilyListModel? = d.list()
        #expect(d.connectivity.reconnectActions == 1)
        model = nil
        #expect(model == nil)
        #expect(d.connectivity.reconnectActions == 0)
    }

    @Test("[RF-APP-DADOS-003] the stored profile stays readable offline")
    func profileOffline() async {
        let d = DataWorld()
        let first = d.member("m-lia1")
        await first.load()
        #expect(first.state.value != nil, "primeira carga: \(first.state)")
        await d.w.gateway.setNetworkDown(true)
        d.connectivity.set(false)
        let again = d.member("m-lia1")
        await again.load()
        #expect(again.state.value?.member.displayName.hasPrefix("Lia") == true)
        #expect(again.offlineText(hasData: true) != nil)
    }

    // DIV-2490: what the service refused does not come back from the device.

    private func open(_ d: DataWorld, _ gateway: FlakyGateway, _ id: String) async -> MemberModel {
        let model = MemberModel(memberId: id, useCases: FamilyUseCases(gateway: gateway), flash: d.w.flash, session: d.w.session, env: d.env)
        await model.load()
        return model
    }

    @Test("[RF-IDF-FAMILIA-002] C03 o perfil recusado não volta do aparelho quando a leitura seguinte falha de passagem (DIV-2490)",
          arguments: [FamilyError(.notFound, "member-not-found"), refused])
    func refusedProfileLeavesTheDevice(refusal: FamilyError) async {
        let d = DataWorld(), gateway = FlakyGateway(base: d.w.gateway)
        _ = await open(d, gateway, "m-marina1")
        let lia = await open(d, gateway, "m-lia1")
        gateway.connection.profile = refusal
        await lia.refresh()
        #expect(lia.state == .failed(refusal))
        gateway.connection.profile = busy
        #expect(await open(d, gateway, "m-lia1").state == .failed(busy))
        // Only the refused profile leaves: the others still open from the device.
        #expect(await open(d, gateway, "m-marina1").state.value?.member.memberId == "m-marina1")
    }

    @Test("[RF-IDF-FAMILIA-006] C01 quem foi removido deixa de ver a família, mesmo com a leitura da conta fora do ar (DIV-2490)", arguments: [false, true])
    func removedMemberSeesNothing(accountDown: Bool) async {
        let d = DataWorld(), gateway = FlakyGateway(base: d.w.gateway)
        let list = FamilyListModel(useCases: FamilyUseCases(gateway: gateway), flash: d.w.flash, env: d.env)
        await list.load()
        let lia = await open(d, gateway, "m-lia1")
        // The account answers and still names the family (the projection is behind), or fails.
        gateway.connection.failure = refused
        if accountDown { gateway.connection.account = busy } else { gateway.connection.accountAnswers = true }
        await list.refresh()
        await lia.refresh()
        #expect(list.state == .failed(refused) && lia.state == .failed(refused))
        gateway.connection.failure = busy
        gateway.connection.accountAnswers = false
        let again = FamilyListModel(useCases: FamilyUseCases(gateway: gateway), flash: d.w.flash, env: d.env)
        await again.load()
        #expect(again.state == .failed(busy), "nothing of the family is left on the device")
        #expect(!(await d.env.hasFamily()))
    }

    @Test("[RF-APP-DADOS-003] a recusa só dos convites não tira a família da tela (DIV-2490)")
    func refusedInvitesKeepTheFamily() async {
        let d = DataWorld(), gateway = FlakyGateway(base: d.w.gateway)
        let list = FamilyListModel(useCases: FamilyUseCases(gateway: gateway), flash: d.w.flash, env: d.env)
        await list.load()
        gateway.connection.invites = FamilyError(.forbidden, "not-allowed")
        await list.refresh()
        #expect(list.state.value != nil && list.refreshFailed)
    }

    @Test("[RF-APP-DADOS-001] C01 o próprio perfil só abre pela conta quando ele está guardado, e nada fica depois de sair da família ou da conta (DIV-2166)")
    func ownProfileKept() async {
        let d = DataWorld(w: World("u-marina"))
        let module = FamilyModule(gateway: d.w.gateway, session: d.w.session, environment: .dev, data: d.env)
        #expect(await module.savedOwnMember() == nil)
        #expect(!(await module.hasSavedFamily()))
        // Entering the app reads the account for the badge: enough to open later, without Família nor a profile.
        module.publishBadge = { _ in }
        await module.refreshBadge()
        #expect(await module.hasSavedFamily())
        #expect(await module.savedOwnMember() == nil)
        // New terms still to accept: the badge does not let the app open past them (RF-IDF-AUTH-011 C03).
        let accepted = await d.w.gateway.acceptedTerms
        await d.w.gateway.setAcceptedTerms("terms-0.0+privacy-0.0", at: accepted.at)
        await module.refreshBadge()
        #expect(!(await module.hasSavedFamily()))
        await d.w.gateway.setAcceptedTerms(accepted.version, at: accepted.at)
        await module.refreshBadge()
        #expect(await module.hasSavedFamily())
        // The list keeps who the person is, but not their profile yet.
        await d.list().load()
        #expect(await module.hasSavedFamily())
        #expect(await module.savedOwnMember() == nil)
        let own = d.member("m-marina1")
        await own.load()
        #expect(await module.savedOwnMember() == "m-marina1")
        #expect(await own.leave())
        #expect(await module.savedOwnMember() == nil)
        #expect(!(await module.hasSavedFamily()))

        let other = DataWorld(), next = FamilyModule(gateway: other.w.gateway, session: other.w.session, environment: .dev, data: other.env)
        await other.member("m-guilherme").load()
        #expect(await next.savedOwnMember() == "m-guilherme")
        await other.cache.removeAll()  // what the app does on sign-out
        #expect(await next.savedOwnMember() == nil)
    }

    @Test("[RF-IDF-AUTH-006] C01 quem acaba de criar a família, ou a abriu, volta a abrir o app sem conexão (DIV-2210)")
    func createdOrOpened() async {
        let created = DataWorld(w: World("u-casey"))
        let model = CreateFamilyModel(useCases: created.w.useCases, flash: created.w.flash, session: created.w.session, env: created.env)
        await model.refresh()
        model.name = "Família nova"
        #expect(!(await created.env.hasFamily()))
        await model.create()
        #expect(model.next == .home)
        #expect(await created.env.hasFamily())

        let opened = DataWorld()
        await opened.list().load()
        #expect(await opened.env.hasFamily())
        // Opened with new terms still to accept: the mark leaves.
        await opened.w.gateway.setAcceptedTerms("terms-0.0+privacy-0.0", at: "2026-12-08T14:00:00Z")
        await opened.list().refresh()
        #expect(!(await opened.env.hasFamily()))
    }

    @Test("[RF-IDF-AUTH-011] C03 com termos novos por aceitar, criar ou trocar de família não deixa o app abrir sem conexão", arguments: [true, false])
    func enteredWithNewTerms(pending: Bool) async throws {
        let created = DataWorld(w: World("u-casey"))
        if pending { await created.w.gateway.setAcceptedTerms("terms-0.0+privacy-0.0", at: "2026-12-08T14:00:00Z") }
        let create = CreateFamilyModel(useCases: created.w.useCases, flash: created.w.flash, session: created.w.session, env: created.env)
        await create.refresh()
        create.name = "Família nova"
        await create.create()
        #expect(create.next == .home)
        #expect(await created.env.hasFamily() == !pending)

        // The mark of the family before this one does not stay either.
        await created.env.rememberFamily(true)
        let invite = InviteModel(token: FakeFamilyGateway.pedroToken, useCases: created.w.useCases, flash: created.w.flash,
                                 session: created.w.session, cache: created.cache)
        await invite.refresh()
        await invite.switchAndAccept()
        #expect(invite.accepted)
        #expect(await created.env.hasFamily() == !pending)
    }

    // MARK: RF-APP-DADOS-004

    @Test("[RF-APP-DADOS-004] C01 and C02 a family action offline warns and is neither sent nor queued")
    func actionOffline() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        d.connectivity.set(false)
        #expect(await model.rename("Família Nova") == false)
        #expect(d.w.flash.toast == T.dataOfflineAction)
        d.connectivity.set(true)
        #expect(await d.w.gateway.families["f-1"]?.name == "Família de Guilherme", "nothing queued")
    }

    @Test("[RF-APP-DADOS-004] C03 the action comes back with the connection")
    func actionBack() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        d.connectivity.set(false)
        #expect(!model.requireOnline())
        d.connectivity.set(true)
        #expect(model.requireOnline())
        #expect(await model.rename("Família Nova"))
    }

    @Test("[RF-APP-DADOS-001] o cache SwiftData guarda e apaga no logout")
    func swiftDataCache() async throws {
        let store = try SwiftDataCacheStore.make(inMemory: true)
        await store.set(Data("x".utf8), forKey: "k")
        #expect(await store.value(forKey: "k") == Data("x".utf8))
        await store.removeAll()
        #expect(await store.value(forKey: "k") == nil)
    }
}
