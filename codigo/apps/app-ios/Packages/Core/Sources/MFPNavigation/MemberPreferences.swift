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

/// App language of the account (RF-IDF-MEMBRO-011, ADR-0082): `en-US` or `pt-BR`; `nil` follows the system.
public enum AppLanguage: String, Codable, CaseIterable, Sendable {
    case english = "en-US"
    case portuguese = "pt-BR"

    /// The language the system gives the app: pt* is pt-BR, anything else en-US (RN-IDF-MEMBRO-015, RNF-I18N-001).
    public static func of(preferredLanguages: [String] = Locale.preferredLanguages) -> AppLanguage {
        preferredLanguages.first?.hasPrefix("pt") == true ? .portuguese : .english
    }
}

/// Units of the account (RF-IDF-MEMBRO-012, RN-IDF-MEMBRO-017 and -018, ADR-0082): one unit per group; `nil` follows
/// the language. Values stay in SI everywhere; the choice only changes how they are shown and typed (RN-IDF-MEMBRO-019).
public struct UnitChoice: Codable, Equatable, Hashable, Sendable {
    public enum Mass: String, Codable, CaseIterable, Sendable { case kg, lb }
    public enum Length: String, Codable, CaseIterable, Sendable { case cm, `in` }
    public enum Food: String, Codable, CaseIterable, Sendable { case metric, us }

    public var bodyWeight: Mass
    public var bodyMeasures: Length
    public var trainingLoad: Mass
    public var food: Food

    public init(bodyWeight: Mass, bodyMeasures: Length, trainingLoad: Mass, food: Food) {
        self.bodyWeight = bodyWeight; self.bodyMeasures = bodyMeasures; self.trainingLoad = trainingLoad; self.food = food
    }

    public static let international = UnitChoice(bodyWeight: .kg, bodyMeasures: .cm, trainingLoad: .kg, food: .metric)
    public static let imperial = UnitChoice(bodyWeight: .lb, bodyMeasures: .in, trainingLoad: .lb, food: .us)

    /// The units in use: the account's choice, else the default of the language (RF-IDF-MEMBRO-012 C01).
    public static func effective(_ choice: UnitChoice?, language: AppLanguage) -> UnitChoice {
        choice ?? (language == .english ? .imperial : .international)
    }

    public enum System: Sendable { case international, imperial }

    /// The simple mode these units match, or `nil` when the groups mix systems (granular mode, C03).
    public var system: System? { self == .international ? .international : self == .imperial ? .imperial : nil }
}

/// Conversion of RN-IDF-MEMBRO-019: values are stored in SI with two decimals and shown with up to two.
public enum UnitConversion {
    public enum Shown: String, Sendable { case kg, lb, cm, `in`, g, oz, ml, floz = "fl oz" }

    /// How many SI units one shown unit is.
    static func factor(_ unit: Shown) -> Double {
        switch unit {
        case .kg, .cm, .g, .ml: 1
        case .lb: 0.45359237
        case .in: 2.54
        case .oz: 28.349523125
        case .floz: 29.5735295625
        }
    }

    private static func round2(_ value: Double) -> Double { (value * 100).rounded() / 100 }

    /// A value stored in SI, as shown in `unit`. The stored value never changes (C04).
    public static func fromSi(_ value: Double, _ unit: Shown) -> Double { round2(value / factor(unit)) }

    /// A value typed in `unit`, as stored in SI (C05: it shows again as typed).
    public static func toSi(_ value: Double, _ unit: Shown) -> Double { round2(value * factor(unit)) }

    /// A value stored in SI, as a screen of the app shows it (DEC-647): up to two decimals in kg, cm, g and ml, up to one
    /// in lb, in, oz and fl oz, so a value typed in them comes back the same (135 lb is stored as 61,23 kg).
    public static func shown(_ value: Double, _ unit: Shown) -> Double {
        switch unit {
        case .lb, .in, .oz, .floz: (value / factor(unit) * 10).rounded() / 10
        default: round2(value / factor(unit))
        }
    }
}

/// The units in use now (the account's choice, else the default of the app language), for the screens of every feature
/// (RN-SAU-EXECUCAO-016, RN-SAU-PROGRESSO-012). The app keeps it current; tests set it. International until then. A view
/// that reads `units` redraws when it changes.
@Observable
public final class UnitsInUse: @unchecked Sendable {
    public nonisolated(unsafe) static let shared = UnitsInUse()

    private var stored: UnitChoice = .international

    /// Units for the code running in this task only (tests run in parallel and each sets its own); nil = the app's.
    @TaskLocal public static var override: UnitChoice?

    /// The units in use; a view that reads it redraws when the app's change.
    public var units: UnitChoice { Self.override ?? stored }

    public func set(_ units: UnitChoice) {
        if stored != units { stored = units }
    }
}

/// Rest end sound of the account (RF-SAU-EXECUCAO-014, RN-SAU-EXECUCAO-013); `nil` is the default, Classic. An unknown
/// value (a newer app wrote it) reads as Classic, never as a failed read.
public enum RestSound: String, Codable, CaseIterable, Sendable {
    case classic, low

    public init(from decoder: Decoder) throws {
        self = RestSound(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .classic
    }

    /// The file of each sound in the app bundle (05-design/design-system/sons).
    public var fileName: String { self == .low ? "rest-countdown-grave.wav" : "rest-countdown.wav" }
}

/// The rest end sound in use now (the account's choice, else Classic). The app keeps it current; tests set it.
public final class RestSoundInUse: @unchecked Sendable {
    public nonisolated(unsafe) static let shared = RestSoundInUse()
    private let lock = NSLock()
    private var stored: RestSound = .classic

    public var sound: RestSound { lock.withLock { stored } }
    public func set(_ sound: RestSound) { lock.withLock { stored = sound } }
}

public struct MemberPreferences: Codable, Equatable, Sendable {
    /// Destination ids (`nutrition`), Home left out; `nil` value = default order.
    public var navigationOrder: Timed<[String]?>?
    /// Shortcut ids (`assistant`, `health/measurements`); `nil` value = never chosen.
    public var homeShortcuts: Timed<[String]?>?
    public var firstStepsDismissed: Timed<Bool>?
    /// App language of the account (RF-IDF-MEMBRO-011); `nil` value = the system's.
    public var language: Timed<AppLanguage?>?
    /// Units of the account (RF-IDF-MEMBRO-012); `nil` value = the default of the language.
    public var units: Timed<UnitChoice?>?
    /// Record of the Home's streak, in days (RN-INI-PAINEL-009): the largest value stays, not the latest (INI-P-21).
    public var homeBestStreak: Timed<Int>?
    /// Rest end sound of the account (RF-SAU-EXECUCAO-014); `nil` value = Classic.
    public var restSound: Timed<RestSound?>?
    /// Dismissed notice keys (`failed-invite:<id>`, `draft-menu:<menuId>`, `no-menu:<weekStart>`).
    public var dismissedNotices: [DismissedNotice]

    public init(navigationOrder: Timed<[String]?>? = nil, homeShortcuts: Timed<[String]?>? = nil,
                firstStepsDismissed: Timed<Bool>? = nil, language: Timed<AppLanguage?>? = nil, units: Timed<UnitChoice?>? = nil,
                homeBestStreak: Timed<Int>? = nil, restSound: Timed<RestSound?>? = nil, dismissedNotices: [DismissedNotice] = []) {
        self.navigationOrder = navigationOrder; self.homeShortcuts = homeShortcuts
        self.firstStepsDismissed = firstStepsDismissed; self.language = language; self.units = units
        self.homeBestStreak = homeBestStreak; self.restSound = restSound; self.dismissedNotices = dismissedNotices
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
                                 language: newer(language, update.language), units: newer(units, update.units),
                                 homeBestStreak: largest(homeBestStreak, update.homeBestStreak), restSound: newer(restSound, update.restSound),
                                 dismissedNotices: dismissed)
    }

    /// These preferences as an update (each field with its own time).
    var asUpdate: PreferencesUpdate {
        PreferencesUpdate(navigationOrder: navigationOrder, homeShortcuts: homeShortcuts, firstStepsDismissed: firstStepsDismissed,
                          language: language, units: units, homeBestStreak: homeBestStreak, restSound: restSound,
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
    public var language: Timed<AppLanguage?>?
    public var units: Timed<UnitChoice?>?
    public var homeBestStreak: Timed<Int>?
    public var restSound: Timed<RestSound?>?
    public var notices: [NoticeChange]

    public init(navigationOrder: Timed<[String]?>? = nil, homeShortcuts: Timed<[String]?>? = nil,
                firstStepsDismissed: Timed<Bool>? = nil, language: Timed<AppLanguage?>? = nil, units: Timed<UnitChoice?>? = nil,
                homeBestStreak: Timed<Int>? = nil, restSound: Timed<RestSound?>? = nil, notices: [NoticeChange] = []) {
        self.navigationOrder = navigationOrder; self.homeShortcuts = homeShortcuts
        self.firstStepsDismissed = firstStepsDismissed; self.language = language; self.units = units
        self.homeBestStreak = homeBestStreak; self.restSound = restSound; self.notices = notices
    }

    /// The later update wins per field and per notice key.
    public func plus(_ later: PreferencesUpdate) -> PreferencesUpdate {
        var notices = self.notices.filter { n in !later.notices.contains { $0.key == n.key } }
        notices.append(contentsOf: later.notices)
        return PreferencesUpdate(navigationOrder: later.navigationOrder ?? navigationOrder,
                                 homeShortcuts: later.homeShortcuts ?? homeShortcuts,
                                 firstStepsDismissed: later.firstStepsDismissed ?? firstStepsDismissed,
                                 language: later.language ?? language, units: later.units ?? units,
                                 homeBestStreak: largest(homeBestStreak, later.homeBestStreak), restSound: later.restSound ?? restSound, notices: notices)
    }

    /// What of this update the service's read does not show yet: each field (and notice) newer than in `remote`;
    /// `nil` when the read shows all of it.
    func notYetRead(in remote: MemberPreferences) -> PreferencesUpdate? {
        func ahead<T>(_ mine: Timed<T>?, _ theirs: Timed<T>?) -> Timed<T>? {
            guard let mine else { return nil }
            guard let theirs else { return mine }
            return millis(theirs.updatedAt) < millis(mine.updatedAt) ? mine : nil
        }
        let left = notices.filter { n in
            let there = remote.dismissedNotices.first { $0.key == n.key }
            return n.dismissed ? there.map { millis($0.dismissedAt) < millis(n.updatedAt) } ?? true
                               : there.map { millis($0.dismissedAt) < millis(n.updatedAt) } ?? false
        }
        let record = homeBestStreak.flatMap { $0.value > remote.homeBestStreak?.value ?? 0 ? $0 : nil }
        let rest = PreferencesUpdate(navigationOrder: ahead(navigationOrder, remote.navigationOrder),
                                     homeShortcuts: ahead(homeShortcuts, remote.homeShortcuts),
                                     firstStepsDismissed: ahead(firstStepsDismissed, remote.firstStepsDismissed),
                                     language: ahead(language, remote.language), units: ahead(units, remote.units),
                                     homeBestStreak: record, restSound: ahead(restSound, remote.restSound), notices: left)
        return rest == PreferencesUpdate() ? nil : rest
    }
}

/// Where the preferences live (QRY-GetMyPreferences / CMD-UpdateMyPreferences).
public protocol PreferencesBackend: Sendable {
    func load() async throws -> MemberPreferences
    func save(_ update: PreferencesUpdate) async throws
}

/// Where a member's unsent changes wait on the device (one entry per member; `nil` clears it). The changes the service
/// accepted and its read does not show yet use the entry `MemberPreferencesStore.sentEntry(member)`.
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

private func largest(_ a: Timed<Int>?, _ b: Timed<Int>?) -> Timed<Int>? {
    guard let a else { return b }
    guard let b else { return a }
    return b.value > a.value ? b : a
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
    /// Changes the service accepted and its read has not shown yet: the read model follows the command a moment later
    /// (CQRS), so opening the app right after would show the old order (RF-APP-NAV-010 C01). Kept on the device.
    @ObservationIgnored private var sent: PreferencesUpdate?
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
        if backend == nil, let previous = self.member {
            storage?.write(member: previous, nil)
            storage?.write(member: Self.sentEntry(previous), nil)
        }
        cancelRetry()
        retryDelay = .zero
        generation += 1
        self.backend = backend
        self.member = backend == nil ? nil : member
        sending = nil
        flushing = false
        queued = read(member)
        sent = member.flatMap { read(Self.sentEntry($0)) }
        let accepted = sent.map { MemberPreferences().applying($0) } ?? MemberPreferences()
        preferences = queued.map { accepted.applying($0) } ?? accepted
        pending = queued != nil
        loaded = false
        guard backend != nil else { return Task {} }
        return Task { await refresh() }
    }

    /// Changes preferences now and sends them; each field gets the current time.
    @discardableResult
    public func update(navigationOrder: Change<[String]?> = .keep, homeShortcuts: Change<[String]?> = .keep,
                       firstStepsDismissed: Bool? = nil, language: Change<AppLanguage?> = .keep, units: Change<UnitChoice?> = .keep,
                       homeBestStreak: Int? = nil, restSound: Change<RestSound?> = .keep, dismissNotice: String? = nil,
                       restoreNotice: String? = nil) -> Task<Void, Never> {
        let at = isoFractional.format(now())
        var update = PreferencesUpdate()
        if case .set(let value) = navigationOrder { update.navigationOrder = Timed(value, at: at) }
        if case .set(let value) = homeShortcuts { update.homeShortcuts = Timed(value, at: at) }
        if let firstStepsDismissed { update.firstStepsDismissed = Timed(firstStepsDismissed, at: at) }
        if case .set(let value) = language { update.language = Timed(value, at: at) }
        if case .set(let value) = units { update.units = Timed(value, at: at) }
        if let homeBestStreak { update.homeBestStreak = Timed(homeBestStreak, at: at) }
        if case .set(let value) = restSound { update.restSound = Timed(value, at: at) }
        if let dismissNotice { update.notices.append(NoticeChange(key: dismissNotice, dismissed: true, updatedAt: at)) }
        if let restoreNotice { update.notices.append(NoticeChange(key: restoreNotice, dismissed: false, updatedAt: at)) }
        queued = queued.map { $0.plus(update) } ?? update
        // On the device before sending: closing the app now still keeps the change (RF-APP-NAV-010 C01).
        persist()
        preferences = preferences.applying(update)
        pending = true
        return Task { await flush() }
    }

    /// On the iPhone the app's language is chosen in the system Settings (RN-IDF-MEMBRO-016): the language in use goes to
    /// the account, so the devices without a choice of their own follow it. Sent only when the account says otherwise,
    /// after the service answered (an unknown account value would otherwise be overwritten blindly).
    @discardableResult
    public func reportSystemLanguage(_ system: AppLanguage = .of()) -> Task<Void, Never>? {
        guard loaded, (preferences.language?.value ?? nil) != system else { return nil }
        return update(language: .set(system))
    }

    /// Reads the service and keeps, per field, what is newer than this device's (unsent changes stay on top).
    public func refresh() async {
        guard let source = backend else { return }
        let session = generation
        guard let remote = try? await source.load(), session == generation else { return }
        // What the service accepted stays until its read shows it.
        if let accepted = sent {
            sent = accepted.notYetRead(in: remote)
            persistSent()
        }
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
            sent = sent.map { $0.plus(update) } ?? update
            persistSent()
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

    /// The storage entry of the accepted changes the service's read has not shown yet.
    public static func sentEntry(_ member: String) -> String { "sent.\(member)" }

    private func read(_ entry: String?) -> PreferencesUpdate? {
        guard let entry, let data = storage?.read(member: entry) else { return nil }
        return try? JSONDecoder().decode(PreferencesUpdate.self, from: data)
    }

    private func persistSent() {
        guard let member, let storage else { return }
        storage.write(member: Self.sentEntry(member), sent.flatMap { try? JSONEncoder().encode($0) })
    }

    /// Writes what this member still has to send (the update on its way and the queued one), or clears it.
    private func persist() {
        guard let member, let storage else { return }
        let unsent = sending.map { s in queued.map { s.plus($0) } ?? s } ?? queued
        storage.write(member: member, unsent.flatMap { try? JSONEncoder().encode($0) })
    }
}
