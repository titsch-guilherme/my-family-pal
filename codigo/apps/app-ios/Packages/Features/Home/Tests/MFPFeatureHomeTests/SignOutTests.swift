import MFPNavigation
import Testing
@testable import MFPFeatureHome
@testable import MFPFeatureHomeFakes

/// Signing out (RF-IDF-AUTH-008): the app keeps the Home's model while it runs, so what it read leaves with the person (DIV-1995).
@MainActor @Suite struct SignOutTests {
    /// Another account each time `account` changes; a read waits while `held`.
    private actor Accounts {
        var name = "Guilherme", family = "F-Guilherme", down = false
        private var held = false, waiting: [CheckedContinuation<Void, Never>] = []
        func enter(_ name: String, family: String? = nil, down: Bool = false) {
            self.name = name; self.family = family ?? "F-\(name)"; self.down = down
        }
        func hold() { held = true }
        func release() { held = false; waiting.forEach { $0.resume() }; waiting = [] }
        var waits: Bool { !waiting.isEmpty }
        func read() async throws -> HomeContext {
            let mine = name, family = family
            if down { throw FakeHomeGateway.Failure() }
            if held { await withCheckedContinuation { waiting.append($0) } }
            return HomeContext(displayName: mine, familyId: family, memberId: "M-\(mine)", isAdmin: true)
        }
    }

    private struct Gateway: HomeGateway {
        let inner = FakeHomeGateway()
        let accounts: Accounts
        func myContext() async throws -> HomeContext { try await accounts.read() }
        func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
            familyId == "F-Guilherme" ? try await inner.weekMenu(familyId: familyId, weekStart: weekStart) : nil
        }
        func failedInvites(familyId: String) async throws -> [FailedInvite] { familyId == "F-Guilherme" ? try await inner.failedInvites(familyId: familyId) : [] }
        func workoutPlan(familyId: String, memberId: String) async throws -> WorkoutPlanView? { nil }
        func otherMembers(familyId: String, memberId: String) async throws -> Int { 0 }
        func recipes(familyId: String) async throws -> Int { 0 }
        func ownWorkouts(familyId: String, memberId: String) async throws -> Int { 0 }
        func ownConversations() async throws -> Int? { 0 }
    }

    private func home() async -> (HomeModel, Accounts) {
        let accounts = Accounts()
        let m = HomeModel(gateway: Gateway(accounts: accounts), preferences: MemberPreferencesStore(), clock: { FakeHomeGateway.timeOf(nil) })
        m.sessionName = "Guilherme"
        await m.start(HomeLaunched())
        return (m, accounts)
    }

    @Test("[RF-IDF-AUTH-008] C01 a próxima conta vê o próprio Início, e não o de quem saiu (DIV-1995)")
    func nextAccount() async {
        let (m, accounts) = await home()
        #expect(m.context.value?.displayName == "Guilherme" && m.notices.value?.isEmpty == false)
        m.signedOut()
        #expect(m.context.value == nil && m.meal.value == nil && m.savedAt == nil && m.sessionName == nil)
        await accounts.enter("Marina")
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Marina" && m.notices.value?.contains { $0.key.hasPrefix("failed-invite") } == false)
    }

    @Test("[RF-IDF-FAMILIA-008] C01 quem saiu da família e criou outra vê o Início da nova, e não o da anterior (DIV-1998)")
    func nextFamily() async {
        let (m, accounts) = await home()
        m.signedOut()
        await accounts.enter("Guilherme", family: "F-nova")
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Guilherme" && m.context.value?.familyId == "F-nova")
        #expect(m.notices.value?.contains { $0.key.hasPrefix("failed-invite") } == false)
    }

    @Test("[RF-IDF-AUTH-008] C01 sem conexão na próxima conta, o Início mostra a falha, e não os dados de quem saiu (DIV-1995)")
    func nextAccountOffline() async {
        let (m, accounts) = await home()
        m.signedOut()
        await accounts.enter("Marina", down: true)
        await m.start(HomeLaunched())
        if case .failed = m.context {} else { Issue.record("the Home of the previous account is still there") }
    }

    @Test("[RF-IDF-AUTH-008] C01 uma leitura que ainda estava a caminho na saída não volta (DIV-1995)")
    func lateRead() async {
        let (m, accounts) = await home()
        await accounts.hold()
        let late = Task { await m.refresh() }
        while !(await accounts.waits) { await Task.yield() }
        m.signedOut()
        await accounts.release()
        await late.value
        #expect(m.context.value == nil && m.savedAt == nil && m.refreshedCount == 0)
    }
}
