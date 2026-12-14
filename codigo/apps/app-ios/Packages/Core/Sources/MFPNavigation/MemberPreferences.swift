import Foundation
import Observation

// The member's own preferences, the same model as the web-app (`@mfp/web-navigation`, member-preferences.ts), Android
// (core/navigation, MemberPreferences.kt) and the service (ADR-0070, DEC-311): navigation order (RN-APP-NAV-013), Home
// shortcuts (RN-INI-ATALHO-002), first steps (RN-INI-PASSOS-003) and dismissed Home notices (RN-INI-RESUMO-010).
// ADR-0042 preference pattern: a change applies at once and is sent to the service; without a connection it waits and
// goes when the connection returns. The latest change wins per field, by the time it was made on the device. Changes the
// service has not accepted yet also wait on the device, per member, until it accepts them: closing the app right after
// "Salvar" neither loses the change nor shows the old order (RF-APP-NAV-010 C01).

/// A value and the moment it was chosen on a device (ISO 8601 UTC). A `nil` value is sent as an explicit `null`.
public struct Timed<Value: Codable & Equatable & Sendable>: Codable, Equatable, Sendable {
    public let value: Value
    public let updatedAt: String
    public init(_ value: Value, at updatedAt: String) { self.value = value; self.updatedAt = updatedAt }
}

public struct DismissedNotice: Codable, Equatable, Sendable {
    public let key: String
    public let dismissedAt: String
    public init(key: String, dismissedAt: String) { self.key = key; self.dismissedAt = dismissedAt }
}

public struct MemberPreferences: Codable, Equatable, Sendable {
    /// Destination ids (`nutrition`), Home left out; `nil` value = default order.
    public var navigationOrder: Timed<[String]?>?
    /// Shortcut ids (`assistant`, `health/measurements`); `nil` value = never chosen.
    public var homeShortcuts: Timed<[String]?>?
    public var firstStepsDismissed: Timed<Bool>?
    /// Dismissed notice keys (`failed-invite:<id>`, `draft-menu:<menuId>`, `no-menu:<weekStart>`).
    public var dismissedNotices: [DismissedNotice]

    public init(navigationOrder: Timed<[String]?>? = nil, homeShortcuts: Timed<[String]?>? = nil,
                firstStepsDismissed: Timed<Bool>? = nil, dismissedNotices: [DismissedNotice] = []) {
        self.navigationOrder = navigationOrder; self.homeShortcuts = homeShortcuts
        self.firstStepsDismissed = firstStepsDismissed; self.dismissedNotices = dismissedNotices
    }

    public func isDismissed(_ key: String) -> Bool { dismissedNotices.contains { $0.key == key } }

    /// Applies an update on top, the latest per field (same rule as the service).
    public func applying(_ update: PreferencesUpdate) -> MemberPreferences {
        var dismissed = dismissedNotices
        for notice in update.notices {
            if let current = dismissed.first(where: { $0.key == notice.key }), millis(current.dismissedAt) > millis(notice.updatedAt) { continue }
            dismissed.removeAll { $0.key == notice.key }
            if notice.dismissed { dismissed.insert(DismissedNotice(key: notice.key, dismissedAt: notice.updatedAt), at: 0) }
        }
        return MemberPreferences(navigationOrder: newer(navigationOrder, update.navigationOrder),
                                 homeShortcuts: newer(homeShortcuts, update.homeShortcuts),
                                 firstStepsDismissed: newer(firstStepsDismissed, update.firstStepsDismissed),
                                 dismissedNotices: dismissed)
    }

    /// These preferences as an update (each field with its own time).
    var asUpdate: PreferencesUpdate {
        PreferencesUpdate(navigationOrder: navigationOrder, homeShortcuts: homeShortcuts, firstStepsDismissed: firstStepsDismissed,
                          notices: dismissedNotices.map { NoticeChange(key: $0.key, dismissed: true, updatedAt: $0.dismissedAt) })
    }
}

public struct NoticeChange: Codable, Equatable, Sendable {
    public let key: String
    public let dismissed: Bool
    public let updatedAt: String
    public init(key: String, dismissed: Bool, updatedAt: String) { self.key = key; self.dismissed = dismissed; self.updatedAt = updatedAt }
}

public struct PreferencesUpdate: Codable, Equatable, Sendable {
    public var navigationOrder: Timed<[String]?>?
    public var homeShortcuts: Timed<[String]?>?
    public var firstStepsDismissed: Timed<Bool>?
    public var notices: [NoticeChange]

    public init(navigationOrder: Timed<[String]?>? = nil, homeShortcuts: Timed<[String]?>? = nil,
                firstStepsDismissed: Timed<Bool>? = nil, notices: [NoticeChange] = []) {
        self.navigationOrder = navigationOrder; self.homeShortcuts = homeShortcuts
        self.firstStepsDismissed = firstStepsDismissed; self.notices = notices
    }

    /// The later update wins per field and per notice key.
    public func plus(_ later: PreferencesUpdate) -> PreferencesUpdate {
        var notices = self.notices.filter { n in !later.notices.contains { $0.key == n.key } }
        notices.append(contentsOf: later.notices)
        return PreferencesUpdate(navigationOrder: later.navigationOrder ?? navigationOrder,
                                 homeShortcuts: later.homeShortcuts ?? homeShortcuts,
                                 firstStepsDismissed: later.firstStepsDismissed ?? firstStepsDismissed,
                                 notices: notices)
    }
}

/// Where the preferences live (QRY-GetMyPreferences / CMD-UpdateMyPreferences).
public protocol PreferencesBackend: Sendable {
    func load() async throws -> MemberPreferences
    func save(_ update: PreferencesUpdate) async throws
}

/// Where a member's unsent changes wait on the device (one entry per member; `nil` clears it).
public protocol PendingPreferencesStorage: Sendable {
    func read(member: String) -> Data?
    func write(member: String, _ value: Data?)
}

/// Unsent changes in the app's `UserDefaults`, one key per member.
public struct UserDefaultsPendingStorage: PendingPreferencesStorage, @unchecked Sendable {
    private let defaults: UserDefaults
    public init(defaults: UserDefaults = .standard) { self.defaults = defaults }
    private func key(_ member: String) -> String { "mfp.preferences.pending.\(member)" }
    public func read(member: String) -> Data? { defaults.data(forKey: key(member)) }
    public func write(member: String, _ value: Data?) {
        if let value { defaults.set(value, forKey: key(member)) } else { defaults.removeObject(forKey: key(member)) }
    }
}

private let isoFractional = Date.ISO8601FormatStyle(includingFractionalSeconds: true)

private func millis(_ iso: String?) -> Double {
    guard let iso else { return 0 }
    if let d = try? isoFractional.parse(iso) { return d.timeIntervalSince1970 }
    return (try? Date.ISO8601FormatStyle().parse(iso))?.timeIntervalSince1970 ?? 0
}

private func newer<T>(_ a: Timed<T>?, _ b: Timed<T>?) -> Timed<T>? {
    guard let a else { return b }
    guard let b else { return a }
    return millis(b.updatedAt) >= millis(a.updatedAt) ? b : a  // a tie goes to the update (two changes in the same instant)
}

/// The member's preferences on this device: one per signed-in member (the app sets the backend on sign-in and clears it
/// on sign-out, so nobody inherits another member's, DEC-034).
@MainActor @Observable
public final class MemberPreferencesStore {
    public private(set) var preferences = MemberPreferences()
    /// Changes not yet accepted by the service (offline or failed).
    public private(set) var pending = false
    /// The service answered at least once in this session.
    public private(set) var loaded = false

    public enum Change<T> { case keep, set(T) }

    @ObservationIgnored public private(set) var member: String?
    @ObservationIgnored private var backend: (any PreferencesBackend)?
    @ObservationIgnored private var queued: PreferencesUpdate?
    @ObservationIgnored private var sending: PreferencesUpdate?
    @ObservationIgnored private var flushing = false
    /// One per session: the backend can be the same instance for every account, so a reply compares this instead.
    @ObservationIgnored private var generation = 0
    @ObservationIgnored private var retryTask: Task<Void, Never>?
    @ObservationIgnored private var retryDelay: Duration = .zero
    @ObservationIgnored private let storage: (any PendingPreferencesStorage)?
    @ObservationIgnored private let now: () -> Date
    @ObservationIgnored private let retryFirst: Duration
    @ObservationIgnored private let retryMax: Duration

    /// `retryFirst`: first wait before resending after a failure; it doubles up to `retryMax`.
    public init(storage: (any PendingPreferencesStorage)? = nil, now: @escaping () -> Date = Date.init,
                retryFirst: Duration = .seconds(2), retryMax: Duration = .seconds(60)) {
        self.storage = storage; self.now = now; self.retryFirst = retryFirst; self.retryMax = retryMax
    }

    /// A new session (or none): forgets everything and, with a backend, reads the member's preferences. The member's
    /// changes that closing the app interrupted show at once and are sent again; signing out clears them from the device.
    @discardableResult
    public func configure(_ backend: (any PreferencesBackend)?, member: String?) -> Task<Void, Never> {
        if backend == nil, let previous = self.member { storage?.write(member: previous, nil) }
        cancelRetry()
        retryDelay = .zero
        generation += 1
        self.backend = backend
        self.member = backend == nil ? nil : member
        sending = nil
        flushing = false
        queued = readPending()
        preferences = queued.map { MemberPreferences().applying($0) } ?? MemberPreferences()
        pending = queued != nil
        loaded = false
        guard backend != nil else { return Task {} }
        return Task { await refresh() }
    }

    /// Changes preferences now and sends them; each field gets the current time.
    @discardableResult
    public func update(navigationOrder: Change<[String]?> = .keep, homeShortcuts: Change<[String]?> = .keep,
                       firstStepsDismissed: Bool? = nil, dismissNotice: String? = nil, restoreNotice: String? = nil) -> Task<Void, Never> {
        let at = isoFractional.format(now())
        var update = PreferencesUpdate()
        if case .set(let value) = navigationOrder { update.navigationOrder = Timed(value, at: at) }
        if case .set(let value) = homeShortcuts { update.homeShortcuts = Timed(value, at: at) }
        if let firstStepsDismissed { update.firstStepsDismissed = Timed(firstStepsDismissed, at: at) }
        if let dismissNotice { update.notices.append(NoticeChange(key: dismissNotice, dismissed: true, updatedAt: at)) }
        if let restoreNotice { update.notices.append(NoticeChange(key: restoreNotice, dismissed: false, updatedAt: at)) }
        queued = queued.map { $0.plus(update) } ?? update
        // On the device before sending: closing the app now still keeps the change (RF-APP-NAV-010 C01).
        persist()
        preferences = preferences.applying(update)
        pending = true
        return Task { await flush() }
    }

    /// Reads the service and keeps, per field, what is newer than this device's (unsent changes stay on top).
    public func refresh() async {
        guard let source = backend else { return }
        let session = generation
        guard let remote = try? await source.load(), session == generation else { return }
        var merged = remote.applying(preferences.asUpdate)
        for local in [sending, queued].compactMap({ $0 }) { merged = merged.applying(local) }
        preferences = merged
        loaded = true
        if queued != nil { await flush() }
    }

    /// Sends what is waiting (the app calls it when the connection returns).
    public func retry() async {
        cancelRetry()
        await flush()
    }

    private func flush() async {
        guard !flushing else { return }
        flushing = true
        let session = generation
        while let source = backend, let update = queued {
            sending = update
            queued = nil
            do {
                try await source.save(update)
            } catch {
                // Another session started meanwhile: its state was reset, nothing of this member goes on.
                guard session == generation else { return }
                sending = nil
                queued = queued.map { update.plus($0) } ?? update
                persist()
                pending = true
                flushing = false
                scheduleRetry()
                return
            }
            guard session == generation else { return }
            sending = nil
            retryDelay = .zero
            persist()
        }
        guard session == generation else { return }
        flushing = false
        pending = queued != nil
    }

    /// After a failure (a 5xx, a timeout, no connection): resend later, waiting longer each time.
    private func scheduleRetry() {
        guard retryTask == nil else { return }
        retryDelay = retryDelay == .zero ? retryFirst : min(retryDelay * 2, retryMax)
        let wait = retryDelay
        retryTask = Task { [weak self] in
            try? await Task.sleep(for: wait)
            guard !Task.isCancelled, let self else { return }
            self.retryTask = nil
            await self.flush()
        }
    }

    private func cancelRetry() {
        retryTask?.cancel()
        retryTask = nil
    }

    private func readPending() -> PreferencesUpdate? {
        guard let member, let data = storage?.read(member: member) else { return nil }
        return try? JSONDecoder().decode(PreferencesUpdate.self, from: data)
    }

    /// Writes what this member still has to send (the update on its way and the queued one), or clears it.
    private func persist() {
        guard let member, let storage else { return }
        let unsent = sending.map { s in queued.map { s.plus($0) } ?? s } ?? queued
        storage.write(member: member, unsent.flatMap { try? JSONEncoder().encode($0) })
    }
}
