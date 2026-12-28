import Foundation
import MFPNavigation
import MFPNetworking
import Observation

/// What the Home may show here: a module hidden in the variant (ADR-0051, DEC-330) is neither read nor shown. On the iPhone
/// a module is hidden with its whole destination.
public struct HomeLaunched: Equatable, Sendable {
    public var assistant = true, nutrition = true, health = true
    public init(assistant: Bool = true, nutrition: Bool = true, health: Bool = true) {
        self.assistant = assistant; self.nutrition = nutrition; self.health = health
    }
}

/// Home (07-inicio): reads each widget from its owning module (RN-INI-RESUMO-009) and keeps each failure in its own place
/// (RN-INI-PAINEL-011). It opens with what was kept on the device and reads again (RF-APP-DADOS-001). The member's choices
/// (dismissed notices, the guide and the record) are their preferences (ADR-0070).
@Observable @MainActor
public final class HomeModel {
    public private(set) var now: LocalDateTime
    public private(set) var context: Load<HomeContext> = .loading
    private var members: Load<[PanelMember]> = .loading
    private var menus: Load<[WeekMenu?]> = .loading
    private var nutrition: Load<HomeNutritionSummary> = .loading
    private var health: Load<HomeHealthSummary> = .loading
    private var earlierDays: Load<Int> = .loading
    private var invites: Load<[FailedInvite]> = .loading
    private var conversations: Load<Int?> = .loading
    /// The sessions open on this device, by member; never kept with what was read.
    private var openWorkouts: [String: OpenWorkout] = [:]
    public private(set) var refreshing = false
    /// When the oldest data on screen was read, for "Sem conexão, mostrando dados de 14:32".
    public private(set) var savedAt: Date?
    /// Some source failed and what it had read before is still on screen, whoever asked for the read (CMP-003 of cr01,
    /// DEC-415); or the refresh the member asked for failed in a source that never answered.
    public private(set) var refreshFailed = false
    /// Grows each time a refresh the member asked for ends ("Atualizado", or that it could not, for VoiceOver).
    public private(set) var refreshedCount = 0
    /// The session's name: the greeting while GetMyContext loads (prototype "carregando").
    public var sessionName: String?
    private var launchedHere = HomeLaunched()
    /// The day being celebrated since the Home opened.
    private var celebrating: LocalDate?

    @ObservationIgnored private let gateway: any HomeGateway
    @ObservationIgnored let preferences: MemberPreferencesStore
    @ObservationIgnored private let store: any HomeStore
    @ObservationIgnored private let connectivity: (any ConnectivityMonitor)?
    @ObservationIgnored private let deviceWorkout: DeviceWorkout
    @ObservationIgnored private let clock: () -> LocalDateTime
    @ObservationIgnored private let wallClock: () -> Date
    @ObservationIgnored private var started = false
    /// The latest read; an older one still travelling is ignored when it answers.
    @ObservationIgnored private var reading = 0
    @ObservationIgnored private var reconnect: ReconnectRegistration?

    public init(gateway: any HomeGateway, preferences: MemberPreferencesStore, store: any HomeStore = InMemoryHomeStore(),
                connectivity: (any ConnectivityMonitor)? = nil, deviceWorkout: @escaping DeviceWorkout = { _ in nil },
                clock: @escaping () -> LocalDateTime = { LocalDateTime(Date()) }, wallClock: @escaping () -> Date = Date.init) {
        self.gateway = gateway; self.preferences = preferences; self.store = store; self.connectivity = connectivity
        self.deviceWorkout = deviceWorkout; self.clock = clock; self.wallClock = wallClock
        now = clock()
        // Back online: refresh on its own (RF-APP-DADOS-003), while the registration is kept.
        reconnect = connectivity?.onReconnect { [weak self] in
            guard let self, self.started else { return }
            Task { await self.load() }
        }
    }

    public var isOnline: Bool { connectivity?.isOnline ?? true }

    // MARK: - What the screen shows

    /// The panel is for adults: the two summaries answer 403 to a dependent with an account (RN-INI-PAINEL-010), whose own
    /// Home is the one of module 01. Until that screen exists here, the widgets of a summary stay out for them.
    private var summaries: HomeLaunched {
        context.value?.isDependent == true ? HomeLaunched(assistant: launchedHere.assistant, nutrition: false, health: false) : launchedHere
    }

    public var launched: HomeLaunched { launchedHere }

    public var order: [PanelSlot] {
        let shown = summaries
        return panelOrder(diary: shown.nutrition, menu: launchedHere.nutrition, workouts: shown.health, goals: shown.health)
    }

    /// `nil`: nobody to show it to yet, or a person without a family.
    public var panel: PanelState? {
        guard let ctx = context.value, ctx.familyId != nil, let me = ctx.memberId else { return nil }
        var panel = PanelState(me: me, now: now, order: order)
        panel.members = members.map { panelMembers($0, me: me) }
        panel.menus = menus
        panel.nutrition = nutrition
        panel.health = summaries.health ? health.map { $0.withOpenWorkouts(openWorkouts) } : nil
        panel.earlierDays = earlierDays
        panel.keptBest = preferences.preferences.homeBestStreak?.value
        panel.celebrating = celebrating == now.date && nutrition.value?.date == now.date && panel.today?.complete == true && panel.streak != nil
        return panel
    }

    private var guideDismissed: Bool { preferences.preferences.firstStepsDismissed?.value == true }

    /// The guide of a new family (RF-INI-PASSOS-004). It waits for every source, so its tabs do not come in one by one; one
    /// that failed only takes its own tab out.
    public var guide: [GuideTab]? {
        guard let ctx = context.value, let me = ctx.memberId, !guideDismissed else { return nil }
        let shown = summaries
        guard !members.isLoading, !shown.nutrition || !nutrition.isLoading, !shown.health || !health.isLoading,
              !shown.assistant || !conversations.isLoading else { return nil }
        let others = members.value.map { $0.count { $0.memberId != me && $0.status != .removed } }
        return setupGuide(GuideFacts(isAdmin: ctx.isAdmin, otherMembers: others, ownConversations: conversations.value ?? nil,
                                     assistantLaunched: shown.assistant, nutrition: shown.nutrition ? nutrition.value?.setup : nil,
                                     health: shown.health ? health.value?.setup : nil), dismissed: false)
    }

    /// The stack of RN-INI-RESUMO-002. While the guide asks for the family's first menu, the notice would ask for the same
    /// thing right under it: it waits for the first menu or for the guide to be dismissed (DIV-374).
    public var notices: Load<[Notice]> {
        guard let ctx = context.value else { return .loading }
        let hasMenus = launchedHere.nutrition
        if hasMenus, case .failed = menus { return .failed }
        if ctx.isAdmin, case .failed = invites { return .failed }
        if hasMenus && menus.isLoading || ctx.isAdmin && invites.isLoading { return .loading }
        let thisWeek = weekStartOf(now.date)
        let menu = menus.value?.compactMap { $0 }.first { $0.weekStart == thisWeek }
        let guideMayAsk = summaries.nutrition && !guideDismissed && menu == nil
        if guideMayAsk && nutrition.isLoading { return .loading }
        let guideAsks = guideMayAsk && nutrition.value?.setup.everHadMenu == false
        return .ready(noticeStack(failedInvites: invites.value ?? [], menu: menu, menuLaunched: hasMenus && !guideAsks, weekStart: thisWeek,
                                  dismissed: preferences.preferences.isDismissed))
    }

    // MARK: - Actions

    /// Each time the Home opens: first what the device kept, then the services, so what was just done in another module is
    /// in the panel (DIV-210). The modules launched here come from the navigation: a hidden one is never read.
    public func start(_ launched: HomeLaunched) async {
        launchedHere = launched
        celebrating = nil
        now = clock()
        if !started {
            started = true
            await restore()
        }
        await readOpenWorkouts(health.value)
        await load()
    }

    /// The Home opens right after the family is created, when the service may still say "no family" for a moment: while it
    /// does, it is asked again, so the Home does not stay empty (DIV-1373). The screen's task ends the waits on leaving.
    public func waitForFamily(_ waits: [Duration] = [.milliseconds(400), .milliseconds(800), .milliseconds(1_600), .milliseconds(3_200)],
                              then last: Duration = .seconds(30)) async {
        var waits = waits[...]
        while context.value?.familyId == nil, context.isReady {
            do { try await Task.sleep(for: waits.popFirst() ?? last) } catch { return }
            await load()
        }
    }

    /// Pull to refresh or "Atualizar". Offline the screen says it cannot (RF-APP-DADOS-003 C03), so this is not called.
    public func refresh() async {
        guard started else { return }
        now = clock()
        await load(user: true)
    }

    public func retry() async { if started { await load() } }

    /// The greeting and the next meal follow the clock without leaving the screen (RF-INI-RESUMO-001 C06); a new day reads again.
    public func tick() async {
        let day = now.date
        now = clock()
        if started && now.date != day { await load() }
    }

    public func dismissNotice(_ key: String) { preferences.update(dismissNotice: key) }
    public func dismissGuide() { preferences.update(firstStepsDismissed: true) }

    /// Once the day and the streak are known: the record of the member only grows (INI-P-21), sent after the service said
    /// which one it has, and the complete day is celebrated once a day on this device (RF-INI-PAINEL-007 C04).
    public func settle() async {
        guard let panel, let streak = panel.streak else { return }
        if preferences.loaded, panel.best > (panel.keptBest ?? 0) { preferences.update(homeBestStreak: panel.best) }
        let today = now.date
        guard nutrition.value?.date == today, streak.todayComplete, celebrating != today else { return }
        guard celebratesNow(panel.today, today: today, lastCelebrated: await store.lastCelebrated(memberId: panel.me)) else { return }
        await store.celebrated(memberId: panel.me, on: today)
        celebrating = today
    }

    /// The session ended (DIV-2100): the next person on this device starts from nothing, not even the name of the greeting.
    public func sessionEnded() {
        reset()
        sessionName = nil
    }

    /// The person left the family (DIV-1998): the next one does not open with what the device kept of it.
    public func leftFamily() async {
        reset()
        await store.erase()
    }

    /// The person changed family (DIV-2101): nothing read stays, a read still travelling is dropped, and the next `start` reads again.
    public func reset() {
        reading += 1
        started = false
        refreshing = false
        refreshFailed = false
        context = .loading
        savedAt = nil
        forget()
    }

    // MARK: - Reading

    private func restore() async {
        guard let kept = await store.snapshot(), !context.isReady else { return }
        func put<T>(_ path: ReferenceWritableKeyPath<HomeModel, Load<T>>, _ value: T?) { if let value { self[keyPath: path] = .ready(value) } }
        put(\.members, kept.members); put(\.menus, kept.menus.map { $0.map(Optional.some) }); put(\.nutrition, kept.nutrition)
        put(\.health, kept.health); put(\.invites, kept.invites); put(\.earlierDays, kept.earlierDays)
        savedAt = kept.savedAt
        context = .ready(kept.context)
    }

    /// In a task of its own: leaving the Home cancels the screen's task, not the read, or the widgets would come back failed.
    private func load(user: Bool = false) async { await Task { await readAll(user: user) }.value }

    private func readAll(user: Bool) async {
        reading += 1
        let run = reading
        // What was never read shows its place again; what was read stays while the new answer travels (RF-APP-DADOS-003).
        if context.isReady { refreshing = true } else { context = .loading }
        defer { if run == reading { refreshing = false } }
        guard let ctx = try? await gateway.myContext() else {
            guard run == reading else { return }
            if !context.isReady { context = .failed }
            ended(user: user, [context.isReady ? .stale : .missing])
            return
        }
        guard run == reading else { return }
        if let shown = context.value, shown.familyId != ctx.familyId || shown.memberId != ctx.memberId { forget() }
        askAgain()
        context = .ready(ctx)
        guard let familyId = ctx.familyId, let memberId = ctx.memberId else {
            ended(user: user, [.fresh])
            // Out of the family: what was kept of it does not open again.
            if await store.snapshot() != nil, run == reading { await keep(ctx) }
            return
        }
        await readOpenWorkouts(health.value)
        guard run == reading else { return }

        let gateway = self.gateway, shown = summaries, period = SummaryPeriod(today: now.date), weeks = menuWeeks(now)
        // Each widget shows as soon as its own reads answer.
        var reads = [Task { await read(\.members, run) { try await gateway.members(familyId: familyId) } }]
        if launchedHere.nutrition { reads.append(Task { await read(\.menus, run) { try await Self.menus(gateway, familyId, weeks) } }) }
        if shown.nutrition { reads.append(Task { await read(\.nutrition, run) { try await gateway.nutritionSummary(familyId: familyId, period: period) } }) }
        if shown.health {
            // With the sessions open here of the members it brings, so both show at once.
            reads.append(Task { await read(\.health, run, before: readOpenWorkouts) { try await gateway.healthSummary(familyId: familyId, period: period) } })
        }
        if ctx.isAdmin { reads.append(Task { await read(\.invites, run) { try await gateway.failedInvites(familyId: familyId) } }) }
        if shown.assistant && !guideDismissed { reads.append(Task { await read(\.conversations, run) { try await gateway.ownConversations() } }) }
        var answers: [Answer] = []
        for one in reads { answers.append(await one.value) }
        guard run == reading else { return }
        answers.append(await readEarlierDays(run, familyId: familyId, memberId: memberId, period: period, withHealth: shown.health))
        guard run == reading else { return }
        ended(user: user, answers)
        await keep(ctx)
        await settle()
    }

    /// How one read ended: `stale` keeps on screen what an earlier read brought; `missing` has nothing to show.
    private enum Answer { case fresh, stale, missing }

    /// With something of an earlier read still on screen, the time shown stays the one of that read.
    private func ended(user: Bool, _ answers: [Answer]) {
        let stale = answers.contains(.stale)
        if !stale, answers.contains(.fresh) { savedAt = wallClock() }
        refreshFailed = stale || (user && answers.contains(.missing) && context.isReady)
        if user { refreshedCount += 1 }
    }

    /// The sessions open on this device, whatever the services answer: one's own and the ones run here for another member,
    /// such as a dependent (RN-INI-PAINEL-005).
    private func readOpenWorkouts(_ health: HomeHealthSummary?) async {
        guard let me = context.value?.memberId else { return }
        var open: [String: OpenWorkout] = [:]
        for id in Set([me] + (health?.members.map(\.memberId) ?? [])) { open[id] = await deviceWorkout(id) }
        if context.value?.memberId == me { openWorkouts = open }
    }

    /// One read, shown as soon as it answers and `before` ended. A failed refresh keeps what was shown (RF-APP-DADOS-003); a
    /// first read that fails shows the widget's error.
    private func read<T: Sendable>(_ path: ReferenceWritableKeyPath<HomeModel, Load<T>>, _ run: Int, before: ((T) async -> Void)? = nil,
                                   _ ask: @Sendable () async throws -> T) async -> Answer {
        let answer = try? await ask()
        if let answer, run == reading { await before?(answer) }
        guard run == reading else { return .missing }
        guard let answer else {
            if self[keyPath: path].isReady { return .stale }
            self[keyPath: path] = .failed
            return .missing
        }
        self[keyPath: path] = .ready(answer)
        return .fresh
    }

    private nonisolated static func menus(_ gateway: any HomeGateway, _ familyId: String, _ weeks: [LocalDate]) async throws -> [WeekMenu?] {
        try await withThrowingTaskGroup(of: (Int, WeekMenu?).self) { group in
            for (i, week) in weeks.enumerated() { group.addTask { (i, try await gateway.weekMenu(familyId: familyId, weekStart: week)) } }
            var out = [WeekMenu?](repeating: nil, count: weeks.count)
            for try await (i, menu) in group { out[i] = menu }
            return out
        }
    }

    /// A streak that fills the period goes on in the ones before it: read back until the day that broke it.
    private func readEarlierDays(_ run: Int, familyId: String, memberId: String, period: SummaryPeriod, withHealth: Bool) async -> Answer {
        guard let nutrition = nutrition.value, !withHealth || health.isReady,
              streakOf(me: memberId, nutrition: nutrition, health: withHealth ? health.value : nil).openEnded else { return .fresh }
        let gateway = self.gateway
        return await read(\.earlierDays, run) {
            var days = 0, before = period.before
            while true {
                let asked = before
                async let food = gateway.nutritionSummary(familyId: familyId, period: asked)
                let training = withHealth ? try await gateway.healthSummary(familyId: familyId, period: asked) : nil
                let run = earlierRun(me: memberId, nutrition: try await food, health: training)
                days += run.days
                if !run.openEnded { return days }
                before = before.before
            }
        }
    }

    private func keep(_ ctx: HomeContext) async {
        guard let savedAt else { return }
        await store.keep(HomeSnapshot(context: ctx, members: members.value, menus: menus.value?.compactMap { $0 }, nutrition: nutrition.value,
                                      health: health.value, invites: invites.value, earlierDays: earlierDays.value, savedAt: savedAt))
    }

    /// A widget that failed gives its place back to the loading shape while it is read again.
    private func askAgain() {
        members.askAgain(); menus.askAgain(); nutrition.askAgain(); health.askAgain()
        earlierDays.askAgain(); invites.askAgain(); conversations.askAgain()
    }

    /// Another family or another person: nothing of the one before stays on screen.
    private func forget() {
        members = .loading; menus = .loading; nutrition = .loading; health = .loading
        earlierDays = .loading; invites = .loading; conversations = .loading
        openWorkouts = [:]
        celebrating = nil
    }
}

private extension Load {
    var isLoading: Bool { if case .loading = self { true } else { false } }
    mutating func askAgain() { if case .failed = self { self = .loading } }
}
