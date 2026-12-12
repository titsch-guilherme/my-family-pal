import Foundation

/// Sessão em andamento em memória (testes e capturas).
public actor InMemorySessionStore: SessionStore {
    var sessions: [String: WorkoutSession] = [:]
    var uploads: [WorkoutSession] = []
    public init(_ initial: [WorkoutSession] = []) { for s in initial { sessions[s.memberId] = s } }
    public func load(memberId: String) async -> WorkoutSession? { sessions[memberId] }
    public func save(_ s: WorkoutSession) async { sessions[s.memberId] = s }
    public func clear(memberId: String) async { sessions[memberId] = nil }
    public func pendingUploads() async -> [WorkoutSession] { uploads }
    public func enqueueUpload(_ s: WorkoutSession) async { uploads.removeAll { $0.id == s.id }; uploads.append(s) }
    public func removeUpload(id: String) async { uploads.removeAll { $0.id == id } }
}

/// Sessão em andamento guardada em arquivo no aparelho (RN-SAU-EXECUCAO-010): sobrevive ao app fechado ou reiniciado.
public actor FileSessionStore: SessionStore {
    struct Snapshot: Codable { var sessions: [String: WorkoutSession] = [:]; var uploads: [WorkoutSession] = [] }
    let url: URL
    var state: Snapshot

    public init(directory: URL = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]) {
        url = directory.appendingPathComponent("workout-sessions.json")
        state = (try? JSONDecoder().decode(Snapshot.self, from: Data(contentsOf: url))) ?? Snapshot()
    }

    private func flush() {
        try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? JSONEncoder().encode(state).write(to: url, options: .atomic)
    }

    public func load(memberId: String) async -> WorkoutSession? { state.sessions[memberId] }
    public func save(_ s: WorkoutSession) async { state.sessions[s.memberId] = s; flush() }
    public func clear(memberId: String) async { state.sessions[memberId] = nil; flush() }
    public func pendingUploads() async -> [WorkoutSession] { state.uploads }
    public func enqueueUpload(_ s: WorkoutSession) async { state.uploads.removeAll { $0.id == s.id }; state.uploads.append(s); flush() }
    public func removeUpload(id: String) async { state.uploads.removeAll { $0.id == id }; flush() }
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
    public func sessionChanged(_ s: WorkoutSession, language: AppLanguage) async { updates.append(s) }
    public func sessionEnded() async { ended += 1 }
}
