import Foundation
import MFPNotifications

// Dublê dos avisos locais (ADR-0067): só os testes ligam o MFPTesting.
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
