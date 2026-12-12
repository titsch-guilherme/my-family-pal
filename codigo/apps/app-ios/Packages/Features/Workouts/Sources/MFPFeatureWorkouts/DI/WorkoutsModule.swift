import Foundation
import MFPCommon
import MFPNetworking
import SwiftUI

/// Composição do módulo Treinos: o app escolhe o gateway (HTTP ou fake), o depósito da sessão e os avisos.
public final class WorkoutsModule: Sendable {
    public let useCases: WorkoutsUseCases

    public init(gateway: any WorkoutsGateway, store: any SessionStore, alerts: any RestAlerts,
                clock: any MFPClock = SystemClock(), ids: any IDGenerator = SystemIDGenerator()) {
        useCases = WorkoutsUseCases(gateway: gateway, store: store, alerts: alerts, clock: clock, ids: ids)
    }

    /// Serviço real: HTTP pelos contratos `health`, sessão em andamento guardada no aparelho.
    public convenience init(client: APIClient, alerts: any RestAlerts = RecordingRestAlerts()) {
        self.init(gateway: HTTPWorkoutsGateway(client: client), store: FileSessionStore(), alerts: alerts)
    }

    /// App sem serviço (dev) e capturas: dados de exemplo dos protótipos e o "hoje" deles.
    public static func fake(gateway: FakeWorkoutsGateway = FakeWorkoutsGateway(), store: any SessionStore = InMemorySessionStore(),
                            alerts: any RestAlerts = RecordingRestAlerts(), now: @escaping @Sendable () -> Date = FakeWorkoutsGateway.prototypeClock()) -> WorkoutsModule {
        WorkoutsModule(gateway: gateway, store: store, alerts: alerts, clock: FunctionClock(now))
    }

    @MainActor public func makeRootView() -> some View {
        WorkoutsPlaceholderView(title: T.workoutsTitle)
    }
}

/// Relógio a partir de uma função (o relógio dos protótipos corre desde a abertura).
public struct FunctionClock: MFPClock {
    let fn: @Sendable () -> Date
    public init(_ fn: @escaping @Sendable () -> Date) { self.fn = fn }
    public var now: Date { fn() }
}
