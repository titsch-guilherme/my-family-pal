import Foundation
import Testing
@testable import MFPNavigation

/// Member preferences on iOS (ADR-0070): the navigation order is read from and written to the service, like on web and
/// Android (RF-APP-NAV-010 C01, C08).
@MainActor @Suite struct MemberPreferencesStoreTests {
    private static let at = Date(timeIntervalSince1970: 1_796_731_200) // 2026-12-08 12:00 UTC

    private final class MemoryStorage: PendingPreferencesStorage, @unchecked Sendable {
        var data: [String: Data] = [:]
        func read(member: String) -> Data? { data[member] }
        func write(member: String, _ value: Data?) { data[member] = value }
    }

    private actor Backend: PreferencesBackend {
        var remote: MemberPreferences
        var failures: Int
        var saved: [PreferencesUpdate] = []
        init(remote: MemberPreferences = MemberPreferences(), failures: Int = 0) { self.remote = remote; self.failures = failures }
        func load() async throws -> MemberPreferences { remote }
        func save(_ update: PreferencesUpdate) async throws {
            if failures > 0 { failures -= 1; throw URLError(.badServerResponse) }
            saved.append(update)
        }
        func setFailures(_ n: Int) { failures = n }
        func setRemote(_ r: MemberPreferences) { remote = r }
    }

    private func store(_ storage: MemoryStorage? = nil, retry: Duration = .seconds(60)) -> MemberPreferencesStore {
        MemberPreferencesStore(storage: storage, now: { Self.at }, retryFirst: retry, retryMax: retry * 4)
    }

    @Test("[RF-APP-NAV-010] C01 a ordem salva vale na hora e é enviada ao serviço")
    func savedAndSent() async {
        let backend = Backend()
        let router = AppRouter(preferences: store())
        await router.preferences.configure(backend, member: "u-1").value
        await router.saveNavigationOrder([.home, .assistant, .nutrition, .health, .family]).value
        #expect(router.navigationOrder == [.home, .assistant, .nutrition, .health, .family])
        let sent = await backend.saved.last?.navigationOrder?.value
        #expect(sent == ["assistant", "nutrition", "health", "family"])
        #expect(!router.preferences.pending)
    }

    @Test("[RF-APP-NAV-010] C01 a ordem de outro aparelho vem do serviço")
    func readsTheService() async {
        let remote = MemberPreferences(navigationOrder: Timed(["family", "health"], at: "2026-12-08T11:00:00Z"))
        let router = AppRouter(preferences: store())
        await router.preferences.configure(Backend(remote: remote), member: "u-1").value
        #expect(router.navigationOrder == [.home, .family, .health, .nutrition, .assistant])
    }

    @Test("[RF-APP-NAV-010] C01 fechar o app antes do serviço responder mantém a nova ordem e a reenvia")
    func survivesClosing() async {
        let storage = MemoryStorage()
        let offline = Backend(failures: 100)
        let before = store(storage)
        await before.configure(offline, member: "u-1").value
        await before.update(navigationOrder: .set(["family", "health"])).value
        #expect(storage.data["u-1"] != nil)
        // The app opens again: a new store for the same member shows the order at once and sends it.
        let backend = Backend()
        let after = store(storage)
        let reading = after.configure(backend, member: "u-1")
        #expect(after.preferences.navigationOrder?.value == ["family", "health"])
        await reading.value
        #expect(await backend.saved.last?.navigationOrder?.value == ["family", "health"])
        #expect(storage.data["u-1"] == nil)
        #expect(!after.pending)
    }

    @Test("[RF-APP-NAV-010] C01 abrir o app logo depois de o serviço aceitar mantém a nova ordem até a leitura do serviço mostrá-la")
    func acceptedSurvivesALaggingRead() async {
        let storage = MemoryStorage()
        // The service accepts the change, but its read model has not caught up yet.
        let backend = Backend()
        let before = store(storage)
        await before.configure(backend, member: "u-1").value
        await before.update(navigationOrder: .set(["assistant", "nutrition"])).value
        #expect(!before.pending)
        #expect(storage.data["u-1"] == nil)
        #expect(storage.data[MemberPreferencesStore.sentEntry("u-1")] != nil)
        // The app opens again and reads the service before its read model has the change.
        let after = store(storage)
        let reading = after.configure(backend, member: "u-1")
        #expect(after.preferences.navigationOrder?.value == ["assistant", "nutrition"])
        await reading.value
        #expect(after.preferences.navigationOrder?.value == ["assistant", "nutrition"])
        // Once the read shows it, the device forgets it.
        await backend.setRemote(MemberPreferences(navigationOrder: Timed(["assistant", "nutrition"], at: "2026-12-08T12:00:00.000Z")))
        await after.refresh()
        #expect(after.preferences.navigationOrder?.value == ["assistant", "nutrition"])
        #expect(storage.data[MemberPreferencesStore.sentEntry("u-1")] == nil)
    }

    @Test("[RF-APP-NAV-010] C01 a ordem aceita guardada no aparelho perde para uma mudança mais nova de outro aparelho")
    func acceptedLosesToANewerRead() async {
        let storage = MemoryStorage()
        let backend = Backend()
        let s = store(storage)
        await s.configure(backend, member: "u-1").value
        await s.update(navigationOrder: .set(["health"])).value
        await backend.setRemote(MemberPreferences(navigationOrder: Timed(["family"], at: "2026-12-08T13:00:00Z")))
        let after = store(storage)
        await after.configure(backend, member: "u-1").value
        #expect(after.preferences.navigationOrder?.value == ["family"])
        #expect(storage.data[MemberPreferencesStore.sentEntry("u-1")] == nil)
        after.configure(nil, member: nil)
        #expect(storage.data.values.isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-014] C03 A escolha vale em todos os aparelhos: a deste vai ao serviço, e a de outro vem dele")
    func restSoundOfTheAccount() async throws {
        let backend = Backend()
        let here = store()
        await here.configure(backend, member: "u-1").value
        await here.update(restSound: .set(.low)).value
        #expect(await backend.saved.last?.restSound?.value == .low)
        // Another device of the same account, with nothing chosen on it.
        let remote = MemberPreferences(restSound: Timed(.low, at: "2026-12-08T11:00:00Z"))
        let other = store()
        await other.configure(Backend(remote: remote), member: "u-1").value
        #expect(other.preferences.restSound?.value == .low)
        // A sound this version does not know reads as the default, and the rest of the preferences still reads.
        let newer = Data(#"{"restSound":{"value":"bells","updatedAt":"2026-12-08T11:00:00Z"},"dismissedNotices":[]}"#.utf8)
        #expect(try JSONDecoder().decode(MemberPreferences.self, from: newer).restSound?.value == .classic)
    }

    @Test("[RF-SAU-EXECUCAO-014] C03 A escolha aceita pelo serviço continua no aparelho até a leitura mostrá-la")
    func restSoundSurvivesALaggingRead() async {
        let storage = MemoryStorage()
        // The service accepts the sound, but its read model has not caught up yet (DIV-2443).
        let backend = Backend()
        let before = store(storage)
        await before.configure(backend, member: "u-1").value
        await before.update(restSound: .set(.low)).value
        #expect(!before.pending)
        #expect(storage.data[MemberPreferencesStore.sentEntry("u-1")] != nil)
        // The app opens again and reads the service before its read model has the change.
        let after = store(storage)
        await after.configure(backend, member: "u-1").value
        // The late read keeps the copy on the device; without it, only this run of the app would still know the choice.
        #expect(storage.data[MemberPreferencesStore.sentEntry("u-1")] != nil)
        #expect(after.preferences.restSound?.value == .low)
        // Once the read shows it, the device forgets it.
        await backend.setRemote(MemberPreferences(restSound: Timed(.low, at: "2026-12-08T12:00:00.000Z")))
        await after.refresh()
        #expect(after.preferences.restSound?.value == .low)
        #expect(storage.data[MemberPreferencesStore.sentEntry("u-1")] == nil)
    }

    @Test("[RF-APP-NAV-010] C08 outro membro não herda, e sair da conta apaga o que não foi enviado")
    func perMember() async {
        let storage = MemoryStorage()
        let s = store(storage)
        await s.configure(Backend(failures: 100), member: "u-1").value
        await s.update(navigationOrder: .set(["health"])).value
        let other = store(storage)
        await other.configure(Backend(), member: "u-2").value
        #expect(other.preferences.navigationOrder == nil)
        s.configure(nil, member: nil)
        #expect(storage.data["u-1"] == nil)
        #expect(s.preferences.navigationOrder == nil)
    }

    @Test("[RF-APP-NAV-010] C01 falha do serviço é reenviada sozinha, esperando mais a cada vez")
    func retriesWithBackoff() async throws {
        let backend = Backend(failures: 2)
        let s = store(retry: .milliseconds(20))
        await s.configure(backend, member: "u-1").value
        await s.update(navigationOrder: .set(["family"])).value
        #expect(s.pending)
        for _ in 0..<100 where s.pending { try await Task.sleep(for: .milliseconds(10)) }
        #expect(!s.pending)
        #expect(await backend.saved.last?.navigationOrder?.value == ["family"])
    }

    @Test("[RF-APP-NAV-010] C07 restaurar o padrão vai ao serviço como null")
    func restoreDefaultIsNull() async throws {
        let backend = Backend()
        let s = store()
        await s.configure(backend, member: "u-1").value
        await s.update(navigationOrder: .set(nil)).value
        let body = try #require(await backend.saved.last)
        let json = try #require(String(data: try JSONEncoder().encode(body), encoding: .utf8))
        #expect(json.contains("\"value\":null"))
    }

    @Test("[RF-APP-DADOS-005] C01 Preferência sem conexão: a ordem e o aviso dispensado valem na hora e vão ao serviço quando a conexão volta")
    func offlineChangeAppliesAndGoesLater() async {
        let backend = Backend(failures: 100)
        let s = store()
        await s.configure(backend, member: "u-1").value
        await s.update(navigationOrder: .set(["assistant", "health"])).value
        await s.update(dismissNotice: "first-steps").value
        #expect(s.preferences.navigationOrder?.value == ["assistant", "health"])
        #expect(s.preferences.isDismissed("first-steps"))
        #expect(s.pending)
        #expect(await backend.saved.isEmpty)
        await backend.setFailures(0)
        await s.retry()
        let sent = await backend.saved
        #expect(sent.count == 1)
        #expect(sent.first?.navigationOrder?.value == ["assistant", "health"])
        #expect(sent.first?.notices.map(\.key) == ["first-steps"])
        #expect(!s.pending)
    }

    /// The service as two devices see it: it keeps the latest change of each field (ADR-0070).
    private actor SharedService: PreferencesBackend {
        var kept: MemberPreferences
        var online: Bool
        init(kept: MemberPreferences = MemberPreferences(), online: Bool = true) { self.kept = kept; self.online = online }
        func set(online: Bool) { self.online = online }
        func set(kept: MemberPreferences) { self.kept = kept }
        func load() async throws -> MemberPreferences { try check(); return kept }
        func save(_ update: PreferencesUpdate) async throws { try check(); kept = kept.applying(update) }
        private func check() throws { if !online { throw URLError(.notConnectedToInternet) } }
    }

    @Test("[RF-APP-DADOS-005] C02 Conflito de preferência entre aparelhos: vale a mudança mais recente, não a que chegou por último")
    func latestChangeWins() async {
        let service = SharedService(online: false)
        let phone = store()
        await phone.configure(service, member: "u-1").value
        await phone.update(navigationOrder: .set(["family"])).value
        // Ten minutes later, on the computer, which has a connection.
        await service.set(kept: MemberPreferences(navigationOrder: Timed(["health"], at: "2026-12-08T12:10:00Z")))
        await service.set(online: true)
        await phone.retry()
        await phone.refresh()
        #expect(await service.kept.navigationOrder?.value == ["health"])
        #expect(phone.preferences.navigationOrder?.value == ["health"])
        #expect(!phone.pending)
    }

    @Test("[RF-APP-DADOS-005] C02 Conflito de preferência entre aparelhos: a mudança feita sem conexão vale quando é a mais recente")
    func offlineChangeWinsWhenLatest() async {
        let service = SharedService(kept: MemberPreferences(navigationOrder: Timed(["health"], at: "2026-12-08T11:50:00Z")))
        let phone = store()
        await phone.configure(service, member: "u-1").value
        await service.set(online: false)
        await phone.update(navigationOrder: .set(["family"])).value
        await service.set(online: true)
        await phone.retry()
        await phone.refresh()
        #expect(await service.kept.navigationOrder?.value == ["family"])
        #expect(phone.preferences.navigationOrder?.value == ["family"])
    }

    @Test("[RF-INI-PAINEL-008] C07 do recorde fica o maior, venha de onde vier")
    func largestRecord() async {
        let backend = Backend(remote: MemberPreferences(homeBestStreak: Timed(20, at: "2026-12-01T00:00:00Z")))
        let s = store()
        await s.configure(backend, member: "u-1").value
        await s.update(homeBestStreak: 12).value
        #expect(s.preferences.homeBestStreak?.value == 20)
        await s.update(homeBestStreak: 21).value
        #expect(s.preferences.homeBestStreak?.value == 21)
        #expect(await backend.saved.last?.homeBestStreak?.value == 21)
    }

    @Test("[RF-INI-PAINEL-008] C07 dois recordes esperando a conexão: vai só o maior")
    func largestQueued() async {
        let backend = Backend(failures: 100)
        let s = store()
        await s.configure(backend, member: "u-1").value
        await s.update(homeBestStreak: 9).value
        await s.update(homeBestStreak: 5).value
        #expect(s.preferences.homeBestStreak?.value == 9)
        await backend.setFailures(0)
        await s.retry()
        #expect(await backend.saved.last?.homeBestStreak?.value == 9)
    }
}
