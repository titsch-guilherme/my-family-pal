import Foundation
import MFPCommon
import MFPFeatureWorkouts

// Dublês da sessão de treino (ADR-0051, ADR-0067): só o app MyFamilyPalMock, as capturas e os testes ligam este produto,
// então nada disto entra nos builds Dev e Prod distribuídos.

/// Sessão em andamento em memória (testes e capturas).
public actor InMemorySessionStore: SessionStore {
    var sessions: [String: WorkoutSession] = [:]
    var uploads: [WorkoutSession] = []
    public init(_ initial: [WorkoutSession] = []) { for s in initial { sessions[s.memberId] = s } }
    public func load(memberId: String) async -> WorkoutSession? { sessions[memberId] }
    public func open() async -> [WorkoutSession] { Array(sessions.values) }
    public func save(_ s: WorkoutSession) async { sessions[s.memberId] = s }
    public func clear(memberId: String) async { sessions[memberId] = nil }
    public func pendingUploads() async -> [WorkoutSession] { uploads }
    public func enqueueUpload(_ s: WorkoutSession) async { uploads.removeAll { $0.id == s.id }; uploads.append(s) }
    public func removeUpload(id: String) async { uploads.removeAll { $0.id == id } }
    private var notUpdated: Set<String> = []
    public func leaveNotUpdatedNotice(user: String?) async { notUpdated.insert(user ?? "") }
    public func takeNotUpdatedNotice(user: String?) async -> Bool { notUpdated.remove(user ?? "") != nil }
}

/// Avisos que não fazem nada (testes, capturas e macOS); registra as chamadas para os testes.
public actor RecordingRestAlerts: RestAlerts {
    public private(set) var permissionRequests = 0
    public private(set) var updates: [WorkoutSession] = []
    public private(set) var ended = 0
    var decided: Bool
    let grant: Bool
    public init(decided: Bool = true, grant: Bool = true) { self.decided = decided; self.grant = grant }
    public func notificationsDecided() async -> Bool { decided }
    public func requestNotifications() async -> Bool { permissionRequests += 1; decided = true; return grant }
    public func declineNotifications() async { decided = true }
    public private(set) var sound = true
    public func soundOn() async -> Bool { sound }
    public func setSound(_ on: Bool) async { sound = on }
    public func sessionChanged(_ s: WorkoutSession, language: AppLanguage) async { updates.append(s) }
    public func sessionEnded() async { ended += 1 }
}

/// Registra o que seria mostrado (testes e capturas).
public actor RecordingActivityPresenter: SessionActivityPresenting {
    public private(set) var shown: [SessionGlance] = []
    public private(set) var ended = 0
    public init() {}
    public func show(_ glance: SessionGlance, sessionId: String) async { shown.append(glance) }
    public func end() async { ended += 1 }
}
