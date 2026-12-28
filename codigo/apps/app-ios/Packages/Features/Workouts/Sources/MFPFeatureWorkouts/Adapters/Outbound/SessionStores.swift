import Foundation

/// Sessão em andamento guardada em arquivo no aparelho (RN-SAU-EXECUCAO-010): sobrevive ao app fechado ou reiniciado.
public actor FileSessionStore: SessionStore {
    struct Snapshot: Codable { var sessions: [String: WorkoutSession] = [:]; var uploads: [WorkoutSession] = []; var notUpdated: Set<String>? }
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
    public func open() async -> [WorkoutSession] { Array(state.sessions.values) }
    public func save(_ s: WorkoutSession) async { state.sessions[s.memberId] = s; flush() }
    public func clear(memberId: String) async { state.sessions[memberId] = nil; flush() }
    public func pendingUploads() async -> [WorkoutSession] { state.uploads }
    public func enqueueUpload(_ s: WorkoutSession) async { state.uploads.removeAll { $0.id == s.id }; state.uploads.append(s); flush() }
    public func removeUpload(id: String) async { state.uploads.removeAll { $0.id == id }; flush() }
    public func leaveNotUpdatedNotice(user: String?) async { state.notUpdated = (state.notUpdated ?? []).union([user ?? ""]); flush() }
    public func takeNotUpdatedNotice(user: String?) async -> Bool {
        guard state.notUpdated?.remove(user ?? "") != nil else { return false }
        flush()
        return true
    }
}

/// Avisos que não fazem nada: o fallback fora do iOS (sem ActivityKit) e o padrão de quem não passa avisos. Não guarda
/// nada; os dublês que registram as chamadas ficam em `MFPFeatureWorkoutsFakes` (ADR-0051, ADR-0067).
public struct SilentRestAlerts: RestAlerts {
    public init() {}
    public func notificationsDecided() async -> Bool { true }
    public func requestNotifications() async -> Bool { false }
    public func declineNotifications() async {}
    public func soundOn() async -> Bool { true }
    public func setSound(_ on: Bool) async {}
    public func sessionChanged(_ s: WorkoutSession, language: AppLanguage) async {}
    public func sessionEnded() async {}
}
