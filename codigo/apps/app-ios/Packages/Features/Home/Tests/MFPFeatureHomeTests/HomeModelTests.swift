import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureHome
@testable import MFPFeatureHomeFakes

/// The Home's state on iOS (07-inicio): each card from its owning module, each failure in its own place, modules hidden
/// in the variant neither read nor shown, and the member's dismissals in their preferences (ADR-0070).
@MainActor @Suite struct HomeModelTests {
    /// Counts the reads, to show a hidden module is never read.
    private actor Reads { var names: [String] = []; func add(_ n: String) { names.append(n) } }

    private struct Counting: HomeGateway {
        let inner: FakeHomeGateway
        let reads: Reads
        func myContext() async throws -> HomeContext { await reads.add("context"); return try await inner.myContext() }
        func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
            await reads.add("menu"); return try await inner.weekMenu(familyId: familyId, weekStart: weekStart)
        }
        func failedInvites(familyId: String) async throws -> [FailedInvite] { await reads.add("invites"); return try await inner.failedInvites(familyId: familyId) }
        func workoutPlan(familyId: String, memberId: String) async throws -> WorkoutPlanView? {
            await reads.add("plan"); return try await inner.workoutPlan(familyId: familyId, memberId: memberId)
        }
        func otherMembers(familyId: String, memberId: String) async throws -> Int { try await inner.otherMembers(familyId: familyId, memberId: memberId) }
        func recipes(familyId: String) async throws -> Int { await reads.add("recipes"); return try await inner.recipes(familyId: familyId) }
        func ownWorkouts(familyId: String, memberId: String) async throws -> Int { try await inner.ownWorkouts(familyId: familyId, memberId: memberId) }
        func ownConversations() async throws -> Int? { try await inner.ownConversations() }
    }

    private func model(_ state: String? = nil, gateway: (any HomeGateway)? = nil, launched: HomeLaunched = HomeLaunched()) async -> HomeModel {
        let m = HomeModel(gateway: gateway ?? FakeHomeGateway(state: state), preferences: MemberPreferencesStore(),
                          clock: { FakeHomeGateway.timeOf(state) })
        await m.start(launched)
        return m
    }

    @Test("[RF-INI-RESUMO-009] cada cartão vem da consulta do serviço dono")
    func readsEachOwner() async {
        let reads = Reads()
        _ = await model(gateway: Counting(inner: FakeHomeGateway(), reads: reads))
        let names = await reads.names
        #expect(["context", "menu", "invites", "plan", "recipes"].allSatisfy(names.contains))
    }

    @Test("[RF-INI-RESUMO-008] C01 o Início do protótipo: aviso do convite, jantar em rascunho e treino de amanhã")
    func prototypeHome() async {
        let m = await model()
        #expect(m.context.value?.displayName == "Guilherme")
        #expect(m.notices.value?.map(\.key) == ["failed-invite:I-ANA", "draft-menu:MENU-2026-12-07"])
        #expect(m.meal.value??.meal.recipeName == "Salada de grão-de-bico")
        #expect(m.workout.value??.day == .tomorrow)
        #expect(m.steps.value.map { $0 == nil } == true)
    }

    @Test("[RF-INI-RESUMO-007] C01 o treino que falha mostra o erro no lugar dele e o resto aparece")
    func workoutFailsAlone() async {
        let m = await model("erroTreino")
        if case .failed = m.workout {} else { Issue.record("o treino deveria falhar sozinho") }
        #expect(m.meal.value??.meal.recipeName == "Salada de grão-de-bico")
        #expect(m.notices.value?.isEmpty == false)
    }

    @Test("[RF-INI-RESUMO-002] C03 dispensar o aviso do topo mostra o próximo e fica nas preferências")
    func dismissNotice() async {
        let m = await model()
        m.dismissNotice("failed-invite:I-ANA")
        #expect(m.notices.value?.map(\.key) == ["draft-menu:MENU-2026-12-07"])
        #expect(m.preferences.preferences.isDismissed("failed-invite:I-ANA"))
    }

    @Test("[RF-INI-PASSOS-001] C01 família recém-criada vê os quatro passos")
    func newFamilySteps() async {
        let m = await model("familiaNova")
        #expect(m.steps.value??.map(\.step) == [.addMembers, .firstRecipe, .firstWorkout, .talkToAssistant])
        #expect(m.meal.value.map { $0 == nil } == true)
    }

    @Test("[RF-INI-PASSOS-003] C01 dispensar esconde os primeiros passos")
    func dismissSteps() async {
        let m = await model("familiaNova")
        m.dismissSteps()
        #expect(m.steps.value.map { $0 == nil } == true)
        #expect(m.preferences.preferences.firstStepsDismissed?.value == true)
    }

    @Test("[RF-INI-RESUMO-006] C01 Alimentação escondida no ambiente não lê nem mostra cardápio e receitas")
    func hiddenNutrition() async {
        let reads = Reads()
        let m = await model("familiaNova", gateway: Counting(inner: FakeHomeGateway(state: "familiaNova"), reads: reads),
                            launched: HomeLaunched(assistant: false, menu: false, recipes: false, workouts: true))
        let names = await reads.names
        #expect(!names.contains("menu") && !names.contains("recipes"))
        #expect(m.meal.value.map { $0 == nil } == true)
        #expect(m.steps.value??.map(\.step) == [.addMembers, .firstWorkout])
    }

    /// Answers the context by the number of the read, from 1; `nil` is the sample family.
    private actor Late {
        private(set) var reads = 0
        private(set) var waits: [Duration] = []
        func read() -> Int { reads += 1; return reads }
        /// Stops the waits after `limit`, as leaving the Home does.
        func wait(_ d: Duration, limit: Int) throws { waits.append(d); if waits.count > limit { throw CancellationError() } }
    }

    private struct LateGateway: HomeGateway {
        let inner: FakeHomeGateway
        let late: Late
        let answer: @Sendable (Int) throws -> HomeContext?
        func myContext() async throws -> HomeContext {
            let n = await late.read()
            if let c = try answer(n) { return c }
            return try await inner.myContext()
        }
        func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? { try await inner.weekMenu(familyId: familyId, weekStart: weekStart) }
        func failedInvites(familyId: String) async throws -> [FailedInvite] { try await inner.failedInvites(familyId: familyId) }
        func workoutPlan(familyId: String, memberId: String) async throws -> WorkoutPlanView? { try await inner.workoutPlan(familyId: familyId, memberId: memberId) }
        func otherMembers(familyId: String, memberId: String) async throws -> Int { try await inner.otherMembers(familyId: familyId, memberId: memberId) }
        func recipes(familyId: String) async throws -> Int { try await inner.recipes(familyId: familyId) }
        func ownWorkouts(familyId: String, memberId: String) async throws -> Int { try await inner.ownWorkouts(familyId: familyId, memberId: memberId) }
        func ownConversations() async throws -> Int? { try await inner.ownConversations() }
    }

    private nonisolated static let noFamily = HomeContext(displayName: "Guilherme", familyId: nil, memberId: nil, isAdmin: false)

    private func lateHome(_ late: Late, state: String = "familiaNova", limit: Int = 10,
                          answer: @escaping @Sendable (Int) throws -> HomeContext?) async -> HomeModel {
        let m = HomeModel(gateway: LateGateway(inner: FakeHomeGateway(state: state), late: late, answer: answer),
                          preferences: MemberPreferencesStore(), clock: { FakeHomeGateway.timeOf(state) },
                          pause: { try await late.wait($0, limit: limit) })
        await m.start(HomeLaunched())
        return m
    }

    @Test("[RF-ONB-MODULOS-001] [RF-INI-PASSOS-001] C01 família recém-criada que a primeira leitura não traz aparece sem recarregar")
    func familyArrivesLate() async {
        let late = Late()
        let m = await lateHome(late) { $0 == 1 ? Self.noFamily : nil }
        #expect(m.withoutFamily && !m.answered)
        await m.followFamily()
        #expect(m.answered)
        #expect(m.steps.value??.count == 4)
        #expect(await late.reads == 2)
        #expect(await late.waits == [.milliseconds(400)])
    }

    @Test("The reads without a family are spaced out, failures included, and start again at each opening")
    func spacedReads() async {
        let late = Late()
        let m = await lateHome(late, limit: 5) { n in if n == 1 { return Self.noFamily }; throw FakeHomeGateway.Failure() }
        await m.followFamily()
        #expect(await late.waits == [.milliseconds(400), .milliseconds(800), .milliseconds(1_600), .milliseconds(3_200), .seconds(30), .seconds(30)])
        #expect(await late.reads == 6)
        #expect(m.withoutFamily && !m.refreshing)
        await m.followFamily()
        #expect(await late.waits.last == .milliseconds(400))
    }

    @Test("A card that fails when the family arrives shows its error, not an empty place")
    func failedCardAfterNoFamily() async {
        let m = await lateHome(Late(), state: "erroTreino") { $0 == 1 ? Self.noFamily : nil }
        await m.followFamily()
        if case .failed = m.workout {} else { Issue.record("the workout card should show its error") }
    }

    /// Another person answers from the second read on; a read held by `gate` answers when the test opens it.
    private actor Accounts {
        private var reads = 0
        private var held: CheckedContinuation<Void, Never>?
        private var arrived: CheckedContinuation<Void, Never>?
        private let hold: Int?
        init(hold: Int? = nil) { self.hold = hold }
        func read() async -> Int {
            reads += 1
            let n = reads
            if n == hold {
                await withCheckedContinuation { held = $0; arrived?.resume(); arrived = nil }
            }
            return n
        }
        func waitForHeld() async { if held == nil { await withCheckedContinuation { arrived = $0 } } }
        func open() { held?.resume(); held = nil }
    }

    private struct TwoAccounts: HomeGateway {
        let inner = FakeHomeGateway()
        let accounts: Accounts
        func myContext() async throws -> HomeContext {
            if await accounts.read() == 1 { return try await inner.myContext() }
            return HomeContext(displayName: "Ana", familyId: "F-OUTRA", memberId: "M-ANA", isAdmin: false)
        }
        func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
            familyId == "F-SILVA" ? try await inner.weekMenu(familyId: familyId, weekStart: weekStart) : nil
        }
        func failedInvites(familyId: String) async throws -> [FailedInvite] { try await inner.failedInvites(familyId: familyId) }
        func workoutPlan(familyId: String, memberId: String) async throws -> WorkoutPlanView? { nil }
        func otherMembers(familyId: String, memberId: String) async throws -> Int { 0 }
        func recipes(familyId: String) async throws -> Int { 0 }
        func ownWorkouts(familyId: String, memberId: String) async throws -> Int { 0 }
        func ownConversations() async throws -> Int? { nil }
    }

    @Test("Signing out empties the Home, and the next person reads their own (DIV-1381)")
    func signedOutForgets() async {
        let m = await model(gateway: TwoAccounts(accounts: Accounts()))
        #expect(m.context.value?.displayName == "Guilherme")
        #expect(m.meal.value??.meal.recipeName == "Salada de grão-de-bico")
        m.sessionName = "Guilherme Silva"
        m.signedOut()
        #expect(m.context.value == nil && m.sessionName == nil && m.savedAt == nil)
        if case .loading = m.meal {} else { Issue.record("the meal of who left should be gone") }
        if case .loading = m.notices {} else { Issue.record("the notices of who left should be gone") }
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Ana")
        #expect(m.meal.value.map { $0 == nil } == true)
    }

    @Test("A read that was on its way when the person signed out is dropped (DIV-1381)")
    func readInFlightIsDropped() async {
        let accounts = Accounts(hold: 1)
        let m = HomeModel(gateway: TwoAccounts(accounts: accounts), preferences: MemberPreferencesStore(), clock: { FakeHomeGateway.timeOf(nil) })
        let reading = Task { await m.start(HomeLaunched()) }
        await accounts.waitForHeld()
        m.signedOut()
        await accounts.open()
        await reading.value
        #expect(m.context.value == nil)
        await m.start(HomeLaunched())
        #expect(m.context.value?.displayName == "Ana")
    }

    @Test("[RF-INI-RESUMO-001] enquanto o contexto carrega, a saudação usa o nome da sessão")
    func loadingUsesSessionName() async {
        let m = HomeModel(gateway: FakeHomeGateway(state: "carregando"), preferences: MemberPreferencesStore(),
                          clock: { FakeHomeGateway.timeOf("carregando") })
        m.sessionName = "Guilherme Silva"
        let task = Task { await m.start(HomeLaunched()) }
        await Task.yield()
        if case .loading = m.context {} else { Issue.record("deveria estar carregando") }
        #expect(m.sessionName == "Guilherme Silva")
        task.cancel()
    }
}
