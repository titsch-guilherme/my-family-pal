import Foundation
import Network
import Observation

/// Is there a connection now? (00-compartilhado, data and connection, RF-APP-DADOS-003/-004; ADR-0042). Screens show what is
/// stored with the "Sem conexão" notice and block the actions that change family data while `isOnline` is false;
/// when it comes back, they refresh on their own (`onReconnect`).
@MainActor
public protocol ConnectivityMonitor: AnyObject {
    var isOnline: Bool { get }
    /// Called each time the connection comes back.
    func onReconnect(_ action: @escaping @MainActor () -> Void)
}

/// Fixed connection, for tests and previews; `set(_:)` simulates dropping and coming back.
@Observable @MainActor
public final class FixedConnectivity: ConnectivityMonitor {
    public private(set) var isOnline: Bool
    @ObservationIgnored private var reconnect: [@MainActor () -> Void] = []
    public init(online: Bool = true) { isOnline = online }
    public func onReconnect(_ action: @escaping @MainActor () -> Void) { reconnect.append(action) }
    public func set(_ online: Bool) {
        let back = online && !isOnline
        isOnline = online
        if back { reconnect.forEach { $0() } }
    }
}

/// System network (`NWPathMonitor`): connected when the path is satisfied.
@Observable @MainActor
public final class SystemConnectivity: ConnectivityMonitor {
    public private(set) var isOnline = true
    @ObservationIgnored private var reconnect: [@MainActor () -> Void] = []
    @ObservationIgnored private let monitor = NWPathMonitor()

    public init() {
        monitor.pathUpdateHandler = { [weak self] path in
            let online = path.status == .satisfied
            Task { @MainActor in self?.update(online) }
        }
        monitor.start(queue: DispatchQueue(label: "mfp.connectivity"))
    }

    public func onReconnect(_ action: @escaping @MainActor () -> Void) { reconnect.append(action) }

    private func update(_ online: Bool) {
        let back = online && !isOnline
        isOnline = online
        if back { reconnect.forEach { $0() } }
    }
}
