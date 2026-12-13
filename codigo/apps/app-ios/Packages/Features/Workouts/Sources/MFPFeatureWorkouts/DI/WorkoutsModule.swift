import Foundation
import MFPCommon
import MFPNetworking
import MFPNotifications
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

    /// Avisos do descanso do aparelho: Live Activity e aviso local no iOS (ADR-0039); `now` é o relógio do módulo.
    public static func systemRestAlerts(now: @escaping @Sendable () -> Date = { Date() }) -> any RestAlerts {
        #if canImport(ActivityKit) && os(iOS)
        LiveActivityRestAlerts(notifier: SystemLocalNotifier(), presenter: ActivityKitPresenter(), now: now)
        #else
        RecordingRestAlerts()
        #endif
    }

    /// Envia as sessões salvas sem rede (ao voltar para o app e na atualização em segundo plano).
    public func syncPending() async { await useCases.syncPending() }

    /// Raiz de Saúde → Treinos; `sectionNav` é o seletor de seção do destino Saúde (o app o desenha) e `onDepthChange`
    /// avisa quando a tela sai da raiz (para esconder a TabBar no celular).
    @MainActor public func makeRootView(sectionNav: AnyView = AnyView(EmptyView()), onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        WorkoutsRootView(useCases: useCases, sectionNav: sectionNav, onDepthChange: onDepthChange)
    }
}

/// Relógio a partir de uma função (o relógio dos protótipos corre desde a abertura).
public struct FunctionClock: MFPClock {
    let fn: @Sendable () -> Date
    public init(_ fn: @escaping @Sendable () -> Date) { self.fn = fn }
    public var now: Date { fn() }
}
