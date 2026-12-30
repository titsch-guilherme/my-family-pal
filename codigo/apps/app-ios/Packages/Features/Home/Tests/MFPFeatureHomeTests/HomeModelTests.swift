import Foundation
import MFPNavigation
import MFPNetworking
import MFPStorage
import Testing
@testable import MFPFeatureHome
@testable import MFPFeatureHomeFakes

/// The Home's state on iOS (07-inicio): each widget from its owning module, each failure in its own place, modules hidden
/// in the variant neither read nor shown, what the device kept shown first, and the member's choices in their preferences.
@MainActor @Suite struct HomeModelTests {
    /// The sample family with a log of the reads, answers a test can break or hold, and its own member.
    private actor Service: HomeGateway {
        struct Down: Error {}
        private(set) var reads: [String] = []
        private(set) var periods: [SummaryPeriod] = []
        var state: String?
        var down: Set<String> = []
        var context: HomeContext?
        private var held: [CheckedContinuation<Void, Never>] = []
        var holding = false
        private var inner: FakeHomeGateway { FakeHomeGateway(state: state) }

        init(_ state: String? = nil, down: Set<String> = [], context: HomeContext? = nil) { self.state = state; self.down = down; self.context = context }

        func set(state: String?) { self.state = state }
        func set(down: Set<String>) { self.down = down }
        func set(context: HomeContext?) { self.context = context }
        func hold() { holding = true }
        func release() { holding = false; held.forEach { $0.resume() }; held = [] }
        func forgetReads() { reads = []; periods = [] }

        private func answer(_ name: String) async throws {
            reads.append(name)
            if holding { await withCheckedContinuation { held.append($0) } }
            if down.contains(name) || down.contains("all") { throw Down() }
        }

        func myContext() async throws -> HomeContext {
            try await answer("context")
            if let context { return context }
            return try await inner.myContext()
        }
        func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
            try await answer("menu"); return try await inner.weekMenu(familyId: familyId, weekStart: weekStart)
        }
        func failedInvites(familyId: String) async throws -> [FailedInvite] { try await answer("invites"); return try await inner.failedInvites(familyId: familyId) }
        func members(familyId: String) async throws -> [PanelMember] { try await answer("members"); return try await inner.members(familyId: familyId) }
        func nutritionSummary(familyId: String, period: SummaryPeriod) async throws -> HomeNutritionSummary {
            try await answer("nutrition"); periods.append(period); return try await inner.nutritionSummary(familyId: familyId, period: period)
        }
        func healthSummary(familyId: String, period: SummaryPeriod) async throws -> HomeHealthSummary {
            try await answer("health"); return try await inner.healthSummary(familyId: familyId, period: period)
        }
        func ownConversations() async throws -> Int? { try await answer("conversations"); return try await inner.ownConversations() }
    }

    private final class Clock { var now: LocalDateTime; init(_ now: LocalDateTime) { self.now = now } }

    private func make(_ service: any HomeGateway, _ state: String? = nil, store: any HomeStore = InMemoryHomeStore(),
                      preferences: MemberPreferencesStore = MemberPreferencesStore(), connectivity: (any ConnectivityMonitor)? = nil,
                      clock: Clock? = nil, deviceWorkout: @escaping DeviceWorkout = { _ in nil }, at: Date = Date(timeIntervalSince1970: 0)) -> HomeModel {
        make(service, state, store: store, preferences: preferences, connectivity: connectivity, clock: clock, deviceWorkout: deviceWorkout, wall: { at })
    }

    private func make(_ service: any HomeGateway, _ state: String? = nil, store: any HomeStore = InMemoryHomeStore(),
                      preferences: MemberPreferencesStore = MemberPreferencesStore(), connectivity: (any ConnectivityMonitor)? = nil,
                      clock: Clock? = nil, deviceWorkout: @escaping DeviceWorkout = { _ in nil }, wall: @escaping () -> Date) -> HomeModel {
        let clock = clock ?? Clock(FakeHomeGateway.timeOf(state))
        return HomeModel(gateway: service, preferences: preferences, store: store, connectivity: connectivity, deviceWorkout: deviceWorkout,
                         clock: { clock.now }, wallClock: wall)
    }

    private func started(_ state: String? = nil, launched: HomeLaunched = HomeLaunched()) async -> HomeModel {
        let m = make(FakeHomeGateway(state: state), state)
        await m.start(launched)
        return m
    }

    private func failed(_ m: HomeModel) -> [PanelSlot] { m.panel.map { p in p.order.filter { p.answer($0) == .failed } } ?? [] }
    private func keys(_ m: HomeModel) -> [String]? { m.notices.value?.map(\.key) }

    /// Waits for what a task of the model does on its own.
    private func eventually(_ what: Comment, at: SourceLocation = #_sourceLocation, _ done: () async -> Bool) async {
        for _ in 0..<400 { if await done() { return }; try? await Task.sleep(for: .milliseconds(5)) }
        Issue.record(what, sourceLocation: at)
    }

    // MARK: Each source

    @Test("[RF-INI-RESUMO-009] cada widget vem da consulta do serviço dono, com um resumo por módulo")
    func readsEachOwner() async {
        let service = Service()
        await make(service).start(HomeLaunched())
        let names = await service.reads
        #expect(Set(names) == ["context", "menu", "invites", "members", "nutrition", "health", "conversations"])
        #expect(names.count { $0 == "nutrition" } == 1)
        #expect(names.count { $0 == "health" } == 1)
        let period = await service.periods.first
        #expect(period?.date == LocalDate(2026, 12, 8))
        #expect(period?.from == LocalDate(2026, 9, 8))
    }

    @Test("[RF-INI-PAINEL-001] C01 o painel do protótipo inteiro, com os avisos e sem guia")
    func prototypeHome() async {
        let m = await started()
        #expect(m.context.value?.displayName == "Guilherme")
        #expect(keys(m) == ["failed-invite:I-ANA", "draft-menu:MENU-2026-12-07"])
        #expect(m.guide == nil)
        #expect(m.panel?.order.allSatisfy { m.panel?.answer($0) == .ready } == true)
    }

    @Test("[RF-INI-RESUMO-007] C01 Saúde fora do ar falha só nos widgets dela, e tentar de novo os traz")
    func healthFailsAlone() async {
        let service = Service(down: ["health"])
        let m = make(service)
        await m.start(HomeLaunched())
        #expect(m.panel?.answer(.diary) == .ready)
        #expect(m.panel?.answer(.menuToday) == .ready)
        #expect(failed(m).contains(.fullDay) && failed(m).contains(.streak) && failed(m).contains(.goals))
        #expect(m.notices.value?.isEmpty == false)
        await service.set(down: [])
        await m.retry()
        #expect(failed(m).isEmpty)
    }

    @Test("[RF-INI-RESUMO-006] C01 Alimentação escondida não é lida nem mostrada")
    func hiddenNutrition() async {
        let service = Service("vazio")
        let m = make(service, "vazio")
        await m.start(HomeLaunched(assistant: false, nutrition: false))
        #expect(Set(await service.reads).isDisjoint(with: ["menu", "nutrition", "conversations"]))
        #expect(m.panel.map { Set($0.order).isDisjoint(with: [.diary, .menuToday, .menuWeek]) } == true)
        #expect(keys(m) == [])
        #expect(m.guide?.isEmpty == false)
    }

    @Test("[RF-INI-PAINEL-010] a dependente com conta não pede os resumos, que o serviço nega")
    func dependent() async {
        let service = Service(context: HomeContext(displayName: "Lia", familyId: "F-SILVA", memberId: "M-LIA", isAdmin: false, isDependent: true))
        let m = make(service)
        await m.start(HomeLaunched())
        #expect(Set(await service.reads).isDisjoint(with: ["nutrition", "health", "invites"]))
        #expect(failed(m).isEmpty)
    }

    @Test("quem não tem família não lê nada dela")
    func noFamily() async {
        let service = Service(context: HomeContext(displayName: "Ana", familyId: nil, memberId: nil, isAdmin: false))
        let m = make(service)
        await m.start(HomeLaunched())
        #expect(await service.reads == ["context"])
        #expect(m.panel == nil)
    }

    // MARK: Opening again

    @Test("[RF-INI-RESUMO-007] C03 abrir já mostra o que estava guardado, enquanto o serviço responde")
    func opensWithWhatWasKept() async {
        let store = DeviceHomeStore(cache: InMemoryCacheStore())
        let first = Date(timeIntervalSince1970: 1_796_731_200)
        await make(FakeHomeGateway(), store: store, at: first).start(HomeLaunched())

        let service = Service("feito")
        await service.hold()
        let m = make(service, store: store, at: first.addingTimeInterval(3600))
        let opening = Task { await m.start(HomeLaunched()) }
        await eventually("não leu de novo") { await service.reads == ["context"] }
        #expect(m.context.value?.displayName == "Guilherme")
        #expect(m.panel?.energy?.value?.members.first?.today.consumedKcal == 1240)
        #expect(keys(m) == ["failed-invite:I-ANA", "draft-menu:MENU-2026-12-07"])
        #expect(m.savedAt == first)
        #expect(m.refreshing)

        await service.release()
        await opening.value
        #expect(m.panel?.energy?.value?.members.first?.today.consumedKcal == 2050)
        #expect(m.savedAt == first.addingTimeInterval(3600))
        #expect(!m.refreshing)
    }

    @Test("[RF-INI-RESUMO-007] C02 e C03 sem conexão fica o guardado, com a hora de quando foi lido")
    func offlineKeepsWhatWasKept() async {
        let store = InMemoryHomeStore(), first = Date(timeIntervalSince1970: 1_796_731_200)
        await make(FakeHomeGateway(), store: store, at: first).start(HomeLaunched())
        let m = make(Service(down: ["all"]), store: store, at: first.addingTimeInterval(3600))
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Guilherme")
        #expect(failed(m).isEmpty)
        #expect(m.savedAt == first)
    }

    @Test("[RF-INI-RESUMO-007] sem nada guardado, a primeira leitura que falha mostra o erro e tentar de novo resolve")
    func firstReadFails() async {
        let service = Service(down: ["context"])
        let m = make(service)
        await m.start(HomeLaunched())
        #expect(!m.context.isReady)
        if case .failed = m.context {} else { Issue.record("deveria mostrar o erro") }
        await service.set(down: [])
        await m.retry()
        #expect(m.context.isReady)
    }

    @Test("o que é feito em outra tela aparece ao voltar ao Início (DIV-210), sem apagar o que estava mostrado")
    func readsAgainEachOpening() async {
        let service = Service()
        let m = make(service)
        await m.start(HomeLaunched())
        await service.set(state: "feito")
        await service.hold()
        let back = Task { await m.start(HomeLaunched()) }
        await eventually("não releu") { m.refreshing }
        #expect(m.panel?.answer(.diary) == .ready)
        await service.release()
        await back.value
        #expect(m.panel?.energy?.value?.members.first?.today.consumedKcal == 2050)
    }

    @Test("sair do Início no meio da leitura não deixa widget com erro")
    func leavingDoesNotFail() async {
        let service = Service()
        await service.hold()
        let m = make(service)
        let screen = Task { await m.start(HomeLaunched()) }
        await eventually("não leu") { await !service.reads.isEmpty }
        screen.cancel()
        await service.release()
        await screen.value
        #expect(m.context.isReady)
        #expect(failed(m).isEmpty)
    }

    @Test("[RF-APP-DADOS-003] a volta da conexão relê sozinha")
    func reconnects() async {
        let connectivity = FixedConnectivity(online: false)
        let service = Service(down: ["all"])
        let m = make(service, connectivity: connectivity)
        await m.start(HomeLaunched())
        #expect(!m.isOnline)
        await service.set(down: [])
        connectivity.set(true)
        await eventually("não releu na volta da conexão") { m.context.isReady && !m.refreshing }
        #expect(failed(m).isEmpty)
    }

    @Test("a conta que saiu não aparece para a próxima pessoa")
    func signedOut() async {
        let service = Service()
        let m = make(service)
        m.sessionName = "Guilherme"
        await m.start(HomeLaunched())
        await service.hold()
        let reading = Task { await m.refresh() }
        await eventually("não releu") { m.refreshing }
        m.sessionEnded()
        await service.release()
        await reading.value
        #expect(!m.context.isReady)
        #expect(m.panel == nil)
        #expect(m.savedAt == nil && m.sessionName == nil)
    }

    @Test("outra pessoa na mesma leitura não herda os widgets da anterior")
    func anotherMember() async {
        let service = Service()
        let m = make(service)
        await m.start(HomeLaunched())
        await service.set(context: HomeContext(displayName: "Rui", familyId: "F-RUI", memberId: "M-RUI", isAdmin: true))
        await service.set(down: ["members", "nutrition", "health", "menu", "invites"])
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Rui")
        #expect(m.panel?.order.allSatisfy { m.panel?.answer($0) == .failed } == true)
    }

    @Test("[RF-APP-DADOS-003] atualizar com uma fonte fora do ar avisa, e some quando a leitura seguinte dá certo")
    func refreshFails() async {
        let service = Service()
        let m = make(service)
        await m.start(HomeLaunched())
        await service.set(down: ["health"])
        await m.refresh()
        #expect(m.refreshFailed)
        #expect(m.refreshedCount == 1)
        #expect(failed(m).isEmpty)
        await service.set(down: [])
        await m.start(HomeLaunched())
        #expect(!m.refreshFailed)
        await service.set(down: ["context"])
        await m.refresh()
        #expect(m.refreshFailed)
        #expect(m.refreshedCount == 2)
    }

    private final class Wall { var at = Date(timeIntervalSince1970: 1_796_731_200) }

    @Test("[RF-APP-DADOS-003] APP-P-10 a releitura sozinha que falha avisa, com a hora do dado mais antigo na tela (DEC-415)")
    func automaticRefreshFails() async {
        let service = Service(), store = InMemoryHomeStore(), wall = Wall(), first = wall.at
        let m = make(service, store: store, wall: { wall.at })
        await m.start(HomeLaunched())
        wall.at = first.addingTimeInterval(3600)
        await service.set(down: ["health"])
        await m.start(HomeLaunched())
        #expect(m.refreshFailed)
        #expect(m.refreshedCount == 0)
        #expect(m.savedAt == first)
        #expect(await store.snapshot()?.savedAt == first)
        await service.set(down: [])
        await m.start(HomeLaunched())
        #expect(!m.refreshFailed)
        #expect(m.savedAt == wall.at)
    }

    @Test("[RF-INI-RESUMO-007] C01 a fonte que nunca respondeu mostra o erro no lugar dela, sem o aviso de dado antigo")
    func neverAnswered() async {
        let wall = Wall(), m = make(Service(down: ["health"]), wall: { wall.at })
        await m.start(HomeLaunched())
        wall.at.addTimeInterval(3600)
        await m.start(HomeLaunched())
        #expect(failed(m).contains(.goals))
        #expect(!m.refreshFailed)
        #expect(m.savedAt == wall.at)
    }

    @Test("quem saiu da família não vê os dados dela ao abrir de novo")
    func leftTheFamily() async {
        let store = InMemoryHomeStore()
        await make(FakeHomeGateway(), store: store).start(HomeLaunched())
        let alone = Service(context: HomeContext(displayName: "Guilherme", familyId: nil, memberId: nil, isAdmin: false))
        await make(alone, store: store).start(HomeLaunched())
        let m = make(Service(down: ["all"]), store: store)
        await m.start(HomeLaunched())
        #expect(m.panel == nil)
        let kept = await store.snapshot()
        #expect(kept != nil && kept?.members == nil && kept?.nutrition == nil)
    }

    // MARK: The workout open on this device

    /// What the workout module would answer, with whom it was asked about.
    private actor Device {
        private(set) var asked: Set<String> = []
        private var open: [String: OpenWorkout] = [:]
        func set(_ open: [String: OpenWorkout]) { self.open = open }
        func answer(_ id: String) -> OpenWorkout? { asked.insert(id); return open[id] }
    }

    @Test("[RF-INI-PAINEL-004] C02 o treino aberto neste aparelho aparece em andamento, sem rede também, e sai ao ser concluído")
    func openOnThisDevice() async throws {
        let service = Service("andamento"), device = Device()
        let m = make(service, "andamento", deviceWorkout: { await device.answer($0) })
        await m.start(HomeLaunched())
        func mine() throws -> HealthToday { try #require(m.panel?.health?.value?.of("M-GUILHERME")).today }
        let planned = try mine()
        #expect(planned.state == .scheduled)
        await device.set(["M-GUILHERME": OpenWorkout(sessionId: "S-HERE", workoutId: planned.workoutId)])
        // Offline too: the session lives on the device.
        await service.set(down: ["all"])
        await m.start(HomeLaunched())
        #expect(try mine().state == .inProgress && mine().sessionId == "S-HERE" && mine().onThisDevice)
        await device.set([:])
        await m.start(HomeLaunched())
        #expect(try mine() == planned)
        #expect(await device.asked.contains("M-GUILHERME"))
    }

    @Test("[RF-INI-PAINEL-004] C02 o treino que conduzo neste aparelho para outro membro aparece em andamento já na primeira abertura")
    func openForAnother() async throws {
        let today = try #require(await started("sequenciaZerada").panel?.health?.value)
        let other = try #require(today.members.first { $0.memberId != "M-GUILHERME" && $0.today.workoutId != nil && $0.today.state == .scheduled })
        let device = Device(), store = InMemoryHomeStore()
        await device.set([other.memberId: OpenWorkout(sessionId: "S-OTHER", workoutId: other.today.workoutId)])
        let m = make(FakeHomeGateway(state: "sequenciaZerada"), "sequenciaZerada", store: store, deviceWorkout: { await device.answer($0) })
        await m.start(HomeLaunched())
        let shown = try #require(m.panel?.health?.value)
        #expect(shown.of(other.memberId)?.today.state == .inProgress)
        #expect(shown.of("M-GUILHERME")?.today == today.of("M-GUILHERME")?.today)
        // What the device adds is not kept with what was read.
        #expect(await store.snapshot()?.health == today)
    }

    @Test("a família recém-criada que o serviço ainda não mostra aparece sozinha (DIV-1373)")
    func familyArrives() async {
        let service = Service(context: HomeContext(displayName: "Guilherme", familyId: nil, memberId: nil, isAdmin: false))
        let m = make(service)
        await m.start(HomeLaunched())
        let waiting = Task { await m.waitForFamily([.milliseconds(1), .milliseconds(1)], then: .milliseconds(5)) }
        await eventually("não perguntou de novo") { await service.reads.count > 4 }
        await service.set(context: nil)
        await waiting.value
        #expect(m.panel?.answer(.diary) == .ready)
    }

    @Test("a virada do dia relê; o minuto que passa só muda o relógio")
    func newDay() async {
        let service = Service(), clock = Clock(LocalDateTime(date: LocalDate(2026, 12, 8), hour: 23, minute: 58))
        let m = make(service, clock: clock)
        await m.start(HomeLaunched())
        await service.forgetReads()
        clock.now = LocalDateTime(date: LocalDate(2026, 12, 8), hour: 23, minute: 59)
        await m.tick()
        #expect(await service.reads.isEmpty)
        clock.now = LocalDateTime(date: LocalDate(2026, 12, 9), hour: 0, minute: 0)
        await m.tick()
        #expect(await service.periods.first?.date == LocalDate(2026, 12, 9))
    }

    // MARK: Guide and notices

    @Test("[RF-INI-PASSOS-004] C01 a família nova vê o guia, e o aviso do cardápio espera por ele (DIV-374)")
    func newFamilyGuide() async {
        let m = await started("vazio")
        #expect(m.guide?.isEmpty == false)
        #expect(keys(m) == [])
        m.dismissGuide()
        #expect(m.guide == nil)
        #expect(m.preferences.preferences.firstStepsDismissed?.value == true)
        #expect(keys(m) == ["no-menu:2026-12-07"])
    }

    @Test("[RF-INI-RESUMO-002] C03 dispensar o aviso do topo mostra o próximo e fica nas preferências")
    func dismissNotice() async {
        let m = await started()
        m.dismissNotice("failed-invite:I-ANA")
        #expect(keys(m) == ["draft-menu:MENU-2026-12-07"])
        #expect(m.preferences.preferences.isDismissed("failed-invite:I-ANA"))
    }

    @Test("[RF-INI-RESUMO-002] convites ou cardápio que não respondem mostram o erro dos avisos")
    func noticesFail() async {
        for source in ["invites", "menu"] {
            let m = make(Service(down: [source]))
            await m.start(HomeLaunched())
            if case .failed = m.notices {} else { Issue.record("\(source): deveria falhar") }
        }
    }

    // MARK: Record and celebration

    private actor Preferences: PreferencesBackend {
        var remote: MemberPreferences
        private(set) var records: [Int] = []
        init(record: Int? = nil) { remote = MemberPreferences(); if let record { remote.homeBestStreak = Timed(record, at: "2026-12-01T00:00:00Z") } }
        func load() -> MemberPreferences { remote }
        func save(_ update: PreferencesUpdate) { if let r = update.homeBestStreak?.value { records.append(r) } }
    }

    @Test("[RF-INI-PAINEL-008] C07 o recorde só sobe, e só depois de o serviço dizer o dele")
    func record() async {
        let backend = Preferences(record: 2), preferences = MemberPreferencesStore()
        let m = make(FakeHomeGateway(), preferences: preferences)
        await m.start(HomeLaunched())
        #expect(preferences.preferences.homeBestStreak == nil)
        await preferences.configure(backend, member: "U-1").value
        await m.settle()
        let days = m.panel?.streak?.days ?? 0
        #expect(days > 2)
        #expect(preferences.preferences.homeBestStreak?.value == days)
        await eventually("não enviou o recorde") { await backend.records == [days] }
    }

    @Test("[RF-INI-PAINEL-008] C07 um recorde maior de outro aparelho fica")
    func largerRecord() async {
        let backend = Preferences(record: 90), preferences = MemberPreferencesStore()
        await preferences.configure(backend, member: "U-1").value
        let m = make(FakeHomeGateway(), preferences: preferences)
        await m.start(HomeLaunched())
        #expect(m.panel?.best == 90)
        #expect(await backend.records.isEmpty)
    }

    @Test("[RF-INI-PAINEL-007] C04 o dia completo comemora uma vez neste aparelho")
    func celebratesOnce() async {
        let defaults = UserDefaults(suiteName: "home-model-tests")!
        defaults.removePersistentDomain(forName: "home-model-tests")
        let store = DeviceHomeStore(cache: InMemoryCacheStore(), defaults: defaults)
        let m = make(FakeHomeGateway(state: "feito"), "feito", store: store)
        await m.start(HomeLaunched())
        #expect(m.panel?.celebrating == true)
        await m.refresh()
        #expect(m.panel?.celebrating == true, "atualizar na mesma abertura não a tira da tela")
        await m.start(HomeLaunched())
        #expect(m.panel?.celebrating == false)
        let again = make(FakeHomeGateway(state: "feito"), "feito", store: store)
        await again.start(HomeLaunched())
        #expect(again.panel?.celebrating == false)
    }

    // MARK: Another person or another family

    private func person(_ name: String) -> HomeContext { HomeContext(displayName: name, familyId: "F-SILVA", memberId: "M-GUILHERME", isAdmin: true) }

    @Test("(DIV-2100, DIV-2101) outra pessoa ou outra família: o Início esquece o que mostrava e lê de novo ao abrir")
    func resetForgetsAndReadsAgain() async {
        let service = Service(context: person("Antes")), m = make(service)
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Antes")
        await service.set(context: person("Depois"))
        m.reset()
        #expect(!m.context.isReady && !m.notices.isReady && m.panel == nil && m.guide == nil && m.savedAt == nil)
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Depois")
    }

    @Test("(DIV-2100, DIV-2101) a leitura que começou antes da troca não volta a mostrar a pessoa ou a família anterior, nem a guarda")
    func readUnderWayIsThrownAway() async {
        let service = Service(context: person("Antes")), store = InMemoryHomeStore(), m = make(service, store: store)
        await service.hold()
        let old = Task { await m.start(HomeLaunched()) }
        await eventually("não começou a ler") { await service.reads == ["context"] }
        m.reset()
        await service.release()
        await old.value
        #expect(!m.context.isReady && m.savedAt == nil && !m.refreshing)
        #expect(await store.snapshot() == nil)
    }

    @Test("[RF-IDF-FAMILIA-008] C01 (DIV-1998) o que o aparelho guardou da família anterior não abre de novo")
    func eraseTheKept() async {
        let cache = InMemoryCacheStore(), store = DeviceHomeStore(cache: cache)
        let m = make(Service(), store: store)
        await m.start(HomeLaunched())
        #expect(await store.snapshot() != nil)
        await m.leftFamily()
        #expect(await store.snapshot() == nil && m.panel == nil)
    }

    @Test("(DIV-2100) sair da conta apaga também o nome da saudação")
    func sessionEnds() async {
        let m = await started()
        m.sessionName = "Guilherme Silva"
        m.sessionEnded()
        #expect(m.sessionName == nil && m.panel == nil && !m.context.isReady)
    }

    @Test("[RF-INI-RESUMO-001] enquanto o contexto carrega, a saudação usa o nome da sessão")
    func loadingUsesSessionName() async {
        let m = make(FakeHomeGateway(state: "carregando"))
        m.sessionName = "Guilherme Silva"
        let task = Task { await m.start(HomeLaunched()) }
        await Task.yield()
        if case .loading = m.context {} else { Issue.record("deveria estar carregando") }
        #expect(m.sessionName == "Guilherme Silva")
        task.cancel()
    }
}
