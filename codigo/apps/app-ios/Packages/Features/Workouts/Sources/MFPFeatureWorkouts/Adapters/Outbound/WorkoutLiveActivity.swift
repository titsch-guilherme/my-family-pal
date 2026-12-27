#if canImport(ActivityKit) && os(iOS)
import ActivityKit
import AppIntents
import Foundation

/// Live Activity da sessão (ADR-0039): nome do treino fixo; exercício, série e descanso no estado.
public struct WorkoutActivityAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable, Sendable {
        public var exerciseName: String
        public var setNumber: Int
        public var setCount: Int
        /// "14 kg × 12", "5", "0:45".
        public var setTarget: String
        public var restEndsAt: Date?
        public var restTotalSeconds: Int?
        /// "Em pausa" fora do app, sem aviso de fim do descanso (RF-SAU-EXECUCAO-011 C03).
        public var paused: Bool?
        public var restPausedLeft: Int?
        /// The clock of a set done by time, in the place of the rest (RF-SAU-EXECUCAO-016 C11).
        public var clock: SessionGlance.Clock?

        public init(exerciseName: String, setNumber: Int, setCount: Int, setTarget: String, restEndsAt: Date?, restTotalSeconds: Int?,
                    paused: Bool? = nil, restPausedLeft: Int? = nil, clock: SessionGlance.Clock? = nil) {
            self.clock = clock
            self.exerciseName = exerciseName; self.setNumber = setNumber; self.setCount = setCount; self.setTarget = setTarget
            self.restEndsAt = restEndsAt; self.restTotalSeconds = restTotalSeconds
            self.paused = paused; self.restPausedLeft = restPausedLeft
        }

        public init(_ g: SessionGlance) {
            let target: String
            if let reps = g.reps, let load = g.loadKg { target = T.healthSetWeightReps(Fmt.kg(load), "\(reps)") }
            else if let reps = g.reps { target = "\(reps)" }
            else { target = g.durationSeconds.map(Fmt.setTime) ?? "" }
            self.init(exerciseName: g.exerciseName, setNumber: g.setNumber, setCount: g.setCount, setTarget: target,
                      restEndsAt: g.restEndsAt, restTotalSeconds: g.restTotalSeconds,
                      paused: g.paused ? true : nil, restPausedLeft: g.restPausedLeft, clock: g.clock)
        }
    }

    public var sessionId: String
    public var workoutName: String
    public init(sessionId: String, workoutName: String) { self.sessionId = sessionId; self.workoutName = workoutName }
}

/// Abre, atualiza e encerra a Live Activity.
public struct ActivityKitPresenter: SessionActivityPresenting {
    public init() {}

    public func show(_ glance: SessionGlance, sessionId: String) async {
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
        let content = ActivityContent(state: WorkoutActivityAttributes.ContentState(glance), staleDate: nil)
        let current = Activity<WorkoutActivityAttributes>.activities
        if let activity = current.first(where: { $0.attributes.sessionId == sessionId }) {
            await activity.update(content)
            return
        }
        for other in current { await other.end(nil, dismissalPolicy: .immediate) }
        _ = try? Activity.request(attributes: WorkoutActivityAttributes(sessionId: sessionId, workoutName: glance.workoutName), content: content)
    }

    public func end() async {
        for activity in Activity<WorkoutActivityAttributes>.activities { await activity.end(nil, dismissalPolicy: .immediate) }
    }
}

/// Ponte das ações da Live Activity para a sessão aberta no app (as intents rodam no processo do app).
@MainActor public enum WorkoutLiveActivityBridge {
    public static weak var session: SessionModel?
}

/// "Pular descanso" na Live Activity.
public struct SkipRestIntent: LiveActivityIntent {
    // O AppIntents exige um título constante; a intent não aparece em Atalhos nem na Siri (só o botão da Live Activity,
    // que mostra o texto do catálogo), então o título é a chave do catálogo.
    public static let title: LocalizedStringResource = "session.skipRest"
    public static let isDiscoverable = false
    public init() {}
    public func perform() async throws -> some IntentResult {
        await MainActor.run { WorkoutLiveActivityBridge.session?.skipRest() }
        return .result()
    }
}

/// "Parar e registrar", "Concluir série" or "Trocar de lado" in the Live Activity.
public struct NextOfSetClockIntent: LiveActivityIntent {
    public static let title: LocalizedStringResource = "session.stopAndLog"
    public static let isDiscoverable = false
    public init() {}
    public func perform() async throws -> some IntentResult {
        await MainActor.run { WorkoutLiveActivityBridge.session?.nextOfClockOutside() }
        return .result()
    }
}

/// "Pausar" and "Retomar" of the clock of the set in the Live Activity.
public struct ToggleSetClockIntent: LiveActivityIntent {
    public static let title: LocalizedStringResource = "session.pause"
    public static let isDiscoverable = false
    public init() {}
    public func perform() async throws -> some IntentResult {
        await MainActor.run { WorkoutLiveActivityBridge.session?.toggleClock() }
        return .result()
    }
}

/// "+15 s" na Live Activity.
public struct AddRestIntent: LiveActivityIntent {
    public static let title: LocalizedStringResource = "session.plusSeconds"
    public static let isDiscoverable = false
    public init() {}
    public func perform() async throws -> some IntentResult {
        await MainActor.run { WorkoutLiveActivityBridge.session?.adjustRest(by: 15) }
        return .result()
    }
}
#endif
