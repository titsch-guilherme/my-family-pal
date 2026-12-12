import Foundation
import Network
import Observation

/// Há conexão agora? (00-compartilhado, dados e conexão, RF-APP-DADOS-003/-004; ADR-0042). As telas mostram o que está
/// guardado com o aviso "Sem conexão" e bloqueiam as ações que mudam dados da família enquanto `isOnline` é falso;
/// quando volta, atualizam sozinhas (`onReconnect`).
@MainActor
public protocol ConnectivityMonitor: AnyObject {
    var isOnline: Bool { get }
    /// Chamado cada vez que a conexão volta.
    func onReconnect(_ action: @escaping @MainActor () -> Void)
}

/// Conexão fixa, para testes e previews; `set(_:)` simula cair e voltar.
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

/// Rede do sistema (`NWPathMonitor`): conectado quando o caminho está satisfeito.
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
