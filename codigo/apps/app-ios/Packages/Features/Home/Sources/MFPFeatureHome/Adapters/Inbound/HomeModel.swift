import Foundation
import MFPNavigation
import MFPNetworking
import Observation

/// What the Home may show here: a module hidden in the variant (ADR-0051, DEC-330) is neither read nor shown.
public struct HomeLaunched: Equatable, Sendable {
    public var assistant = true, menu = true, recipes = true, workouts = true
    public init(assistant: Bool = true, menu: Bool = true, recipes: Bool = true, workouts: Bool = true) {
        self.assistant = assistant; self.menu = menu; self.recipes = recipes; self.workouts = workouts
    }
}

/// One card's data: loading for the first time, failed (with "Tentar de novo" in its place) or loaded.
public enum Load<Value> {
    case loading, failed, ready(Value)
    var value: Value? { if case .ready(let v) = self { v } else { nil } }
    var isReady: Bool { value != nil }
    func map<R>(_ f: (Value) -> R) -> Load<R> {
        switch self {
        case .loading: .loading
        case .failed: .failed
        case .ready(let v): .ready(f(v))
        }
    }
}

/// Home (07-inicio): reads each card from its owning module (RN-INI-RESUMO-009) and keeps each card's failure in its own
/// place (RF-INI-RESUMO-007). The member's choices (dismissed notices and first steps) are their preferences (ADR-0070).
@Observable @MainActor
public final class HomeModel {
    public private(set) var now: LocalDateTime
    public private(set) var context: Load<HomeContext> = .loading
    private var menus: Load<[WeekMenu?]> = .loading
    private var invites: Load<[FailedInvite]> = .loading
    private var plan: Load<WorkoutPlanView?> = .loading
    private var facts: Load<StepFacts> = .loading
    public private(set) var refreshing = false
    /// When the shown data was read, for "Sem conexão, mostrando dados de 14:32".
    public private(set) var savedAt: Date?
    /// Grows each time a refresh the member asked for ends ("Atualizado" for VoiceOver).
    public private(set) var refreshedCount = 0
    public private(set) var launched = HomeLaunched()
    /// The session's name: the greeting while GetMyContext loads (prototype "carregando").
    public var sessionName: String?

    @ObservationIgnored private let gateway: any HomeGateway
    @ObservationIgnored let preferences: MemberPreferencesStore
    @ObservationIgnored private let connectivity: (any ConnectivityMonitor)?
    @ObservationIgnored private let clock: () -> LocalDateTime
    @ObservationIgnored private let wallClock: () -> Date
    @ObservationIgnored private var started = false
    @ObservationIgnored private var loadTask: Task<Void, Never>?
    @ObservationIgnored private let pause: @Sendable (Duration) async throws -> Void
    /// Grows when the session ends: a read that started before it is dropped.
    @ObservationIgnored private var sessions = 0

    /// Waits between reads of a context that has no family; after the last one, every `noFamilyLastWait`.
    private static let noFamilyWaits: [Duration] = [.milliseconds(400), .milliseconds(800), .milliseconds(1_600), .milliseconds(3_200)]
    private static let noFamilyLastWait: Duration = .seconds(30)

    public init(gateway: any HomeGateway, preferences: MemberPreferencesStore, connectivity: (any ConnectivityMonitor)? = nil,
                clock: @escaping () -> LocalDateTime = { LocalDateTime(Date()) }, wallClock: @escaping () -> Date = Date.init,
                pause: @escaping @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }) {
        self.gateway = gateway; self.preferences = preferences; self.connectivity = connectivity
        self.clock = clock; self.wallClock = wallClock; self.pause = pause
        now = clock()
        // Back online: refresh on its own (RF-APP-DADOS-003).
        connectivity?.onReconnect { [weak self] in
            guard let self, self.started else { return }
            self.loadTask = Task { await self.load() }
        }
    }

    public var isOnline: Bool { connectivity?.isOnline ?? true }

    /// The family is known, or it is known that the reading failed; without a family the Home is only passing by. Only
    /// then may the app put something over it (RN-ONB-MODULOS-001).
    public var answered: Bool {
        if case .failed = context { return true }
        return context.value?.familyId != nil
    }

    /// The context was read and has no family: `followFamily` reads it again.
    public var withoutFamily: Bool { context.value.map { $0.familyId == nil || $0.memberId == nil } ?? false }

    // MARK: - What the screen shows

    /// `nil` inside: no notices area.
    public var notices: Load<[Notice]> {
        if case .failed = menus { return .failed }
        if case .failed = invites { return .failed }
        guard let m = menus.value, let i = invites.value else { return .loading }
        let thisWeek = weekStartOf(now.date)
        let menuOfWeek = m.compactMap { $0 }.first { $0.weekStart == thisWeek }
        return .ready(noticeStack(failedInvites: i, menu: menuOfWeek, menuLaunched: launched.menu, weekStart: thisWeek,
                                  dismissed: preferences.preferences.isDismissed))
    }

    /// `.ready(nil)`: no card.
    public var meal: Load<NextMeal?> { launched.menu ? menus.map { nextMeal($0, now: now) } : .ready(nil) }
    public var workout: Load<NextWorkout?> { launched.workouts ? plan.map { nextWorkout($0, now: now) } : .ready(nil) }

    /// `.ready(nil)`: the area does not show (dismissed, all done).
    public var steps: Load<[(step: FirstStep, done: Bool)]?> {
        preferences.preferences.firstStepsDismissed?.value == true ? .ready(nil) : facts.map { firstSteps($0, dismissed: false) }
    }

    // MARK: - Actions

    /// The modules launched here, from the navigation. The first read waits for it: a module hidden here is never read.
    public func start(_ value: HomeLaunched) async {
        if started && launched == value { return }
        started = true
        launched = value
        await load()
    }

    /// Pull to refresh or "Atualizar". Offline the screen says it cannot (RF-APP-DADOS-003 C03), so this is not called.
    public func refresh() async {
        now = clock()
        guard started else { return }
        await load(user: true)
    }

    public func retry() async { if started { await load() } }

    /// The greeting changes at 5h, 12h and 18h without leaving the screen (RF-INI-RESUMO-001 C06).
    public func tick() { now = clock() }

    public func dismissNotice(_ key: String) { preferences.update(dismissNotice: key) }
    public func dismissSteps() { preferences.update(firstStepsDismissed: true) }

    /// Reads the context again while it has no family. The Home opens right after the family is created, when the context
    /// may still say "no family" for a moment (the projection catching up with CMD-CreateFamily), and this model lives as
    /// long as the app: without reading it again, the Home would stay empty (DIV-1380, as DIV-1373 on the web). Runs while
    /// the Home is on screen, so each opening starts from the first wait, and a read that fails counts too.
    public func followFamily() async {
        var reads = 0
        while withoutFamily {
            let wait = reads < Self.noFamilyWaits.count ? Self.noFamilyWaits[reads] : Self.noFamilyLastWait
            reads += 1
            guard (try? await pause(wait)) != nil, !Task.isCancelled else { return }
            guard withoutFamily else { return }
            // On its own task: leaving the Home stops the waits, not a read halfway through its cards.
            await Task { await self.load(quiet: true) }.value
        }
    }

    /// The session ended: whoever signs in next on this device starts from an empty Home, not from this one (DIV-1381).
    public func signedOut() {
        sessions += 1
        started = false
        sessionName = nil
        context = .loading; menus = .loading; invites = .loading; plan = .loading; facts = .loading
        savedAt = nil
        refreshing = false
    }

    /// `quiet`: a read nobody asked for, with no progress bar.
    private func load(user: Bool = false, quiet: Bool = false) async {
        let l = launched
        let at = clock()
        let session = sessions
        if !context.isReady { context = .loading } else if !quiet { refreshing = true }
        defer { if session == sessions { refreshing = false } }
        let read = try? await gateway.myContext()
        guard session == sessions else { return }
        guard let ctx = read else {
            if !context.isReady { context = .failed }
            return
        }
        guard let familyId = ctx.familyId, let memberId = ctx.memberId else {
            context = .ready(ctx); menus = .ready([]); invites = .ready([]); plan = .ready(nil)
            facts = .ready(StepFacts(isAdmin: false, otherMembers: 0, recipes: 0, ownWorkouts: 0, ownConversations: 0, assistantLaunched: l.assistant))
            savedAt = wallClock()
            return
        }
        let gateway = self.gateway
        async let menusR: [WeekMenu?]? = l.menu ? Self.attempt { try await withThrowingTaskGroup(of: (Int, WeekMenu?).self) { g in
            let weeks = menuWeeks(at)
            for (i, w) in weeks.enumerated() { g.addTask { (i, try await gateway.weekMenu(familyId: familyId, weekStart: w)) } }
            var out = [WeekMenu?](repeating: nil, count: weeks.count)
            for try await (i, m) in g { out[i] = m }
            return out
        } } : []
        async let invitesR: [FailedInvite]? = ctx.isAdmin ? Self.attempt { try await gateway.failedInvites(familyId: familyId) } : []
        async let planR: WorkoutPlanView?? = l.workouts ? Self.attempt { try await gateway.workoutPlan(familyId: familyId, memberId: memberId) } : .some(nil)
        async let factsR: StepFacts? = Self.attempt {
            let others = ctx.isAdmin ? try await gateway.otherMembers(familyId: familyId, memberId: memberId) : 0
            let recipes = l.recipes ? try await gateway.recipes(familyId: familyId) : 0
            let workouts = l.workouts ? try await gateway.ownWorkouts(familyId: familyId, memberId: memberId) : 0
            let conversations = try await gateway.ownConversations()
            return StepFacts(isAdmin: ctx.isAdmin, otherMembers: others, recipes: recipes, ownWorkouts: workouts,
                             ownConversations: conversations, assistantLaunched: l.assistant,
                             recipesLaunched: l.recipes, workoutsLaunched: l.workouts)
        }
        let (m, i, p, f) = await (menusR, invitesR, planR, factsR)
        guard session == sessions else { return }
        // What a context without a family showed is no card's data: a card that fails now shows its error.
        if withoutFamily { menus = .loading; invites = .loading; plan = .loading; facts = .loading }
        context = .ready(ctx)
        // A failed refresh keeps what was shown (RF-APP-DADOS-003); a first read that fails shows the card's error.
        menus = m.map(Load.ready) ?? (menus.isReady ? menus : .failed)
        invites = i.map(Load.ready) ?? (invites.isReady ? invites : .failed)
        plan = p.map(Load.ready) ?? (plan.isReady ? plan : .failed)
        facts = f.map(Load.ready) ?? (facts.isReady ? facts : .failed)
        savedAt = wallClock()
        if user { refreshedCount += 1 }
    }

    /// `nil` when the read failed.
    private nonisolated static func attempt<T: Sendable>(_ read: @Sendable () async throws -> T) async -> T? { try? await read() }
}
