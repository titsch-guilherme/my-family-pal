import Foundation
import Network
import Observation

/// Is there a connection now? (00-compartilhado, data and connection, RF-APP-DADOS-003/-004; ADR-0042). Screens show what is
/// stored with the "Sem conexão" notice and block the actions that change family data while `isOnline` is false;
/// when it comes back, they refresh on their own (`onReconnect`).
@MainActor
public protocol ConnectivityMonitor: AnyObject {
    var isOnline: Bool { get }
    /// Called each time the connection comes back, while the returned registration is kept: dropping it (or calling
    /// `cancel()`) stops the calls, so a screen that closed leaves nothing behind (CMP-006 of cr01).
    @discardableResult
    func onReconnect(_ action: @escaping @MainActor () -> Void) -> ReconnectRegistration
}

/// Keeps an `onReconnect` action registered; released or cancelled, the action is removed.
@MainActor
public final class ReconnectRegistration {
    private var remove: (@MainActor () -> Void)?
    init(remove: @escaping @MainActor () -> Void) { self.remove = remove }
    public func cancel() {
        remove?()
        remove = nil
    }
    isolated deinit { cancel() }
}

/// The reconnect actions of a monitor, by registration.
@MainActor
final class ReconnectActions {
    private var actions: [UUID: @MainActor () -> Void] = [:]
    var count: Int { actions.count }

    func add(_ action: @escaping @MainActor () -> Void) -> ReconnectRegistration {
        let key = UUID()
        actions[key] = action
        return ReconnectRegistration { [weak self] in self?.actions[key] = nil }
    }

    func run() { actions.values.forEach { $0() } }
}

/// Fixed connection, for tests and previews; `set(_:)` simulates dropping and coming back.
@Observable @MainActor
public final class FixedConnectivity: ConnectivityMonitor {
    public private(set) var isOnline: Bool
    @ObservationIgnored private let reconnect = ReconnectActions()
    public init(online: Bool = true) { isOnline = online }
    @discardableResult
    public func onReconnect(_ action: @escaping @MainActor () -> Void) -> ReconnectRegistration { reconnect.add(action) }
    /// Actions still registered (tests: a closed screen leaves none).
    public var reconnectActions: Int { reconnect.count }
    public func set(_ online: Bool) {
        let back = online && !isOnline
        isOnline = online
        if back { reconnect.run() }
    }
}

/// System network (`NWPathMonitor`): connected when the path is satisfied.
@Observable @MainActor
public final class SystemConnectivity: ConnectivityMonitor {
    public private(set) var isOnline = true
    @ObservationIgnored private let reconnect = ReconnectActions()
    @ObservationIgnored private let monitor = NWPathMonitor()

    public init() {
        monitor.pathUpdateHandler = { [weak self] path in
            let online = path.status == .satisfied
            Task { @MainActor in self?.update(online) }
        }
        monitor.start(queue: DispatchQueue(label: "mfp.connectivity"))
    }

    @discardableResult
    public func onReconnect(_ action: @escaping @MainActor () -> Void) -> ReconnectRegistration { reconnect.add(action) }

    private func update(_ online: Bool) {
        let back = online && !isOnline
        isOnline = online
        if back { reconnect.run() }
    }
}
