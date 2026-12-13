import Foundation
#if canImport(UserNotifications)
import UserNotifications
#endif

// Avisos locais do app (ADR-0039): autorização pedida na hora certa, aviso agendado para um instante e cancelado
// quando o instante muda. Sem push do servidor.

/// Um aviso local agendado para um instante.
public struct LocalAlert: Sendable, Equatable {
    public let id: String
    public let title: String
    public let body: String
    public let fireAt: Date
    /// Som da pasta do app (ex.: "rest-countdown.wav"); nil = som padrão.
    public let sound: String?
    public init(id: String, title: String, body: String, fireAt: Date, sound: String? = nil) {
        self.id = id; self.title = title; self.body = body; self.fireAt = fireAt; self.sound = sound
    }
}

public protocol LocalNotifier: Sendable {
    /// A pessoa já respondeu ao pedido do sistema (permitiu ou negou)?
    func authorizationDecided() async -> Bool
    func requestAuthorization() async -> Bool
    /// Agenda (ou reagenda, pelo mesmo id).
    func schedule(_ alert: LocalAlert) async
    func cancel(id: String) async
}

#if canImport(UserNotifications)
/// `UNUserNotificationCenter`.
public struct SystemLocalNotifier: LocalNotifier {
    public init() {}

    public func authorizationDecided() async -> Bool {
        await UNUserNotificationCenter.current().notificationSettings().authorizationStatus != .notDetermined
    }

    public func requestAuthorization() async -> Bool {
        (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) ?? false
    }

    public func schedule(_ alert: LocalAlert) async {
        let content = UNMutableNotificationContent()
        content.title = alert.title
        content.body = alert.body
        content.sound = alert.sound.map { UNNotificationSound(named: UNNotificationSoundName($0)) } ?? .default
        content.interruptionLevel = .timeSensitive
        let interval = max(1, alert.fireAt.timeIntervalSinceNow)
        let request = UNNotificationRequest(identifier: alert.id, content: content,
                                            trigger: UNTimeIntervalNotificationTrigger(timeInterval: interval, repeats: false))
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: [alert.id])
        try? await center.add(request)
    }

    public func cancel(id: String) async {
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [id])
        UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: [id])
    }
}
#endif

/// Registra os avisos (testes e capturas).
public actor RecordingNotifier: LocalNotifier {
    public private(set) var scheduled: [LocalAlert] = []
    public private(set) var cancelled: [String] = []
    var decided: Bool
    public init(decided: Bool = true) { self.decided = decided }
    public func authorizationDecided() async -> Bool { decided }
    public func requestAuthorization() async -> Bool { decided = true; return true }
    public func schedule(_ alert: LocalAlert) async { scheduled.removeAll { $0.id == alert.id }; scheduled.append(alert) }
    public func cancel(id: String) async { scheduled.removeAll { $0.id == id }; cancelled.append(id) }
}
