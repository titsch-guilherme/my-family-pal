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
}
