import Foundation
import MFPCommon
import MFPNetworking
import MFPNotifications
import SwiftUI

/// Composition of the Workouts module: each app variant picks the gateway (ADR-0051: HTTP in Dev and Prod, the
/// in-memory one of `MFPFeatureWorkoutsFakes` only in Mock), the session store and the alerts.
public final class WorkoutsModule: Sendable {
    public let useCases: WorkoutsUseCases

    public init(gateway: any WorkoutsGateway, store: any SessionStore, alerts: any RestAlerts,
                clock: any MFPClock = SystemClock(), ids: any IDGenerator = SystemIDGenerator(),
                currentUser: @escaping @Sendable () async -> String? = { nil }) {
        useCases = WorkoutsUseCases(gateway: gateway, store: store, alerts: alerts, clock: clock, ids: ids, currentUser: currentUser)
    }

    /// Serviço real: HTTP pelos contratos `health`, sessão em andamento guardada no aparelho.
    /// `currentUser`: the signed-in user, who owns what is waiting to be sent.
    public convenience init(client: APIClient, alerts: any RestAlerts = SilentRestAlerts(), currentUser: @escaping @Sendable () async -> String?) {
        self.init(gateway: HTTPWorkoutsGateway(client: client), store: FileSessionStore(), alerts: alerts, currentUser: currentUser)
    }

    /// Avisos do descanso do aparelho: Live Activity e aviso local no iOS (ADR-0039); `now` é o relógio do módulo.
    public static func systemRestAlerts(now: @escaping @Sendable () -> Date = { Date() }) -> any RestAlerts {
        #if canImport(ActivityKit) && os(iOS)
        LiveActivityRestAlerts(notifier: SystemLocalNotifier(), presenter: ActivityKitPresenter(), now: now)
        #else
        SilentRestAlerts()
        #endif
    }

    /// Envia as sessões salvas sem rede (ao voltar para o app e na atualização em segundo plano).
    public func syncPending() async { await useCases.syncPending() }

    /// A pessoa saiu da conta: as sessões em andamento saem do aparelho com ela.
    public func signedOut() async { await useCases.signedOut() }

    /// The person left the family but not the account: who they are and what was read of that family are read again. The
    /// sessions on the device stay, because they may still have sets to send.
    public func leftFamily() async { await useCases.leftFamily() }

    /// A conta foi bloqueada: também sai o que ainda não tinha sido enviado (RN-IDF-AUTH-015).
    public func accountBlocked() async { await useCases.accountBlocked() }

    /// Raiz de Saúde → Treinos; `sectionNav` é o seletor de seção do destino Saúde (o app o desenha) e `onDepthChange`
    /// avisa quando a tela sai da raiz (para esconder a TabBar no celular).
    /// `sessionBar`: o cartão do treino em andamento, que pede para abrir a execução (RF-SAU-EXECUCAO-015).
    /// `savedSession`: abre o resumo desse treino já salvo (RF-SAU-EXECUCAO-017).
    /// `resuming`: o Início pediu o treino em andamento de quem está usando (RF-INI-PAINEL-004); `onResumed` diz que já abriu.
    @MainActor public func makeRootView(sectionNav: AnyView = AnyView(EmptyView()), sessionBar: SessionBarModel? = nil, savedSession: String? = nil,
                                        onSavedSessionClosed: @escaping (_ back: Bool) -> Void = { _ in }, onDepthChange: @escaping (Bool) -> Void = { _ in },
                                        resuming: Bool = false, onResumed: @escaping () -> Void = {}) -> some View {
        WorkoutsRootView(useCases: useCases, flow: WorkoutsFlow(destination: .shared), sectionNav: sectionNav, sessionBar: sessionBar, savedSession: savedSession,
                         onSavedSessionClosed: onSavedSessionClosed, onDepthChange: onDepthChange, resuming: resuming, onResumed: onResumed)
    }

    /// O treino em andamento para as telas principais do app (RF-SAU-EXECUCAO-015).
    @MainActor public func makeSessionBarModel() -> SessionBarModel { SessionBarModel(useCases: useCases) }
}

/// Relógio a partir de uma função (o relógio dos protótipos corre desde a abertura).
public struct FunctionClock: MFPClock {
    let fn: @Sendable () -> Date
    public init(_ fn: @escaping @Sendable () -> Date) { self.fn = fn }
    public var now: Date { fn() }
}
