import Foundation
import MFPNetworking
import MFPStorage
import Testing
@testable import MFPFeatureFamily

/// Dados e conexão na tela Família e nos perfis (00-compartilhado, RF-APP-DADOS-001 a -004; protótipo
/// compartilhado/DadosEConexao): estado guardado, puxar para atualizar, sem conexão e ações indisponíveis.
@MainActor
struct DataWorld {
    let w = World()
    let connectivity = FixedConnectivity(online: true)
    let cache = InMemoryCacheStore()
    var env: FamilyDataEnvironment { FamilyDataEnvironment(connectivity: connectivity, cache: cache, now: { World.now }) }

    func list() -> FamilyListModel { FamilyListModel(useCases: w.useCases, flash: w.flash, env: env) }
    func member(_ id: String) -> MemberModel { MemberModel(memberId: id, useCases: w.useCases, flash: w.flash, session: w.session, env: env) }
}

@MainActor @Suite struct DataAndConnectionTests {
    // MARK: RF-APP-DADOS-001

    @Test("[RF-APP-DADOS-001] C01 abre com o que está guardado no aparelho, mesmo sem rede")
    func opensWithSaved() async {
        let d = DataWorld()
        await d.list().load()
        await d.w.gateway.setNetworkDown(true)
        let again = d.list()
        await again.load()
        #expect(again.state.value?.members.contains { $0.displayName.hasPrefix("Marina") } == true)
        #expect(again.savedAt == World.now)
    }

    @Test("[RF-APP-DADOS-001] C02 primeira vez sem nada guardado e sem rede mostra o erro, não uma lista vazia")
    func firstTimeOffline() async {
        let d = DataWorld()
        await d.w.gateway.setNetworkDown(true)
        let model = d.list()
        await model.load()
        guard case .failed(let e) = model.state else { Issue.record("esperava erro"); return }
        #expect(e.kind == .network)
    }

    @Test("[RF-APP-DADOS-001] C03 a atualização substitui o conteúdo sem passar por carregamento")
    func refreshKeepsContent() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        await d.w.gateway.setNetworkDown(true)
        await model.refresh()
        #expect(model.state.value != nil, "falha na atualização mantém os dados na tela")
    }

    // MARK: RF-APP-DADOS-002

    @Test("[RF-APP-DADOS-002] C01 e C04 puxar busca de novo; C03 a ação Atualizar do VoiceOver usa o mesmo caminho e conta o fim para o anúncio \"Atualizado\"")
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

    @Test("[RF-APP-DADOS-002] C05 puxar sem conexão avisa com a hora dos dados e não busca")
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

    @Test("[RF-APP-DADOS-003] C01 sem conexão mostra o aviso com a hora; C03 com conexão, nenhum aviso")
    func offlineBanner() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        #expect(model.offlineText(hasData: true) == nil)
        d.connectivity.set(false)
        #expect(model.offlineText(hasData: true) == T.dataOfflineShowing(dataTime(World.now)))
    }

    @Test("[RF-APP-DADOS-003] C02 a conexão volta: atualiza sozinha e o aviso some")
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

    @Test("[RF-APP-DADOS-003] o perfil guardado continua legível sem conexão")
    func profileOffline() async {
        let d = DataWorld()
        let first = d.member("m-lia")
        await first.load()
        #expect(first.state.value != nil, "primeira carga: \(first.state)")
        await d.w.gateway.setNetworkDown(true)
        d.connectivity.set(false)
        let again = d.member("m-lia")
        await again.load()
        #expect(again.state.value?.member.displayName.hasPrefix("Lia") == true)
        #expect(again.offlineText(hasData: true) != nil)
    }

    // MARK: RF-APP-DADOS-004

    @Test("[RF-APP-DADOS-004] C01 e C02 ação da família sem conexão avisa e não envia nem enfileira")
    func actionOffline() async {
        let d = DataWorld()
        let model = d.list()
        await model.load()
        d.connectivity.set(false)
        #expect(await model.rename("Família Nova") == false)
        #expect(d.w.flash.toast == T.dataOfflineAction)
        d.connectivity.set(true)
        #expect(await d.w.gateway.families["f-1"]?.name == "Família de Guilherme", "nada enfileirado")
    }

    @Test("[RF-APP-DADOS-004] C03 a ação volta com a conexão")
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
