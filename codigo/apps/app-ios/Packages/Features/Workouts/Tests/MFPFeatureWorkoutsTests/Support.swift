import Foundation
import MFPCommon
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// Mundo dos cenários do módulo 03 (treinos) no iOS: a família semente dos protótipos (Guilherme, Marina e o dependente
// Theo) no serviço em memória, com "hoje" = terça, 8 de dezembro de 2026.

/// Relógio que o teste adianta.
final class TestClock: MFPClock, @unchecked Sendable {
    private let lock = NSLock()
    private var value: Date
    init(_ now: Date = FakeWorkoutsGateway.now) { value = now }
    var now: Date { lock.withLock { value } }
    func advance(_ seconds: TimeInterval) { lock.withLock { value = value.addingTimeInterval(seconds) } }
}

/// The account signed in on the device.
final class Account: @unchecked Sendable {
    private let lock = NSLock()
    private var value: String? = "u-1"
    var user: String? { get { lock.withLock { value } } set { lock.withLock { value = newValue } } }
}

/// Ids previsíveis e únicos.
final class CountingIDs: IDGenerator, @unchecked Sendable {
    private let lock = NSLock()
    private var n = 0
    func uuid() -> String { lock.withLock { n += 1; return "id-\(n)" } }
    func randomHex(byteCount: Int) -> String { String(repeating: "ab", count: byteCount) }
}

struct World {
    static let g = FakeWorkoutsGateway.guilherme, m = FakeWorkoutsGateway.marina, t = FakeWorkoutsGateway.theo
    static let lia = "m-lia1"

    let gateway: FakeWorkoutsGateway
    let store: InMemorySessionStore
    let alerts: RecordingRestAlerts
    let clock: TestClock
    let uc: WorkoutsUseCases
    let account = Account()

    init(viewer: String = World.g, seed: FakeWorkoutsGateway.Seed = .prototype, withLia: Bool = false, decided: Bool = true) async {
        gateway = FakeWorkoutsGateway(viewer: viewer, seed: seed)
        if withLia {
            await gateway.addMember(HealthMember(id: World.lia, name: "Lia", kind: .dependent, hasAccount: true, guardians: [World.g], avatarTone: 4))
        }
        store = InMemorySessionStore()
        alerts = RecordingRestAlerts(decided: decided)
        clock = TestClock()
        uc = WorkoutsUseCases(gateway: gateway, store: store, alerts: alerts, clock: clock, ids: CountingIDs(),
                              currentUser: { [account] in account.user })
    }

    func viewer() async throws -> Viewer { try await gateway.viewer() }
    func member(_ id: String) async throws -> HealthMember { try await gateway.members().first { $0.id == id }! }
    func workout(_ id: String) async -> Workout { await gateway.workout(id)! }
    func workout(named name: String, of member: String = World.g) async throws -> Workout {
        try await gateway.workouts(memberId: member).first { $0.name == name }!
    }

    /// Inicia um treino do membro como o usuário atual.
    func start(_ workoutId: String?, member: String = World.g, replacing: Bool = false) async throws -> WorkoutSession {
        let w: Workout? = if let workoutId { await workout(workoutId) } else { nil }
        let target = try await self.member(member)
        return await withHistories(try await uc.start(workout: w, member: target, viewer: viewer(), freeName: "Treino livre", replacing: replacing))
    }

    /// "Cardio e core" of the prototype: Corrida (1 × 20:00), Prancha (3 × 30 s) and Prancha lateral (2 × 30 s, one side at a
    /// time), with `current` on screen and the exercises before it done.
    func cardio(current: Int, elapsed: TimeInterval = 0) async throws -> WorkoutSession {
        func item(_ id: String, _ sets: Int, _ seconds: Int) -> WorkoutItem {
            WorkoutItem(id: "cc-\(id)", exercise: ex(id), sets: Array(repeating: SetTarget(durationSeconds: seconds), count: sets), restSeconds: 60)
        }
        let workout = Workout(id: "w-cardio-core", memberId: World.g, name: "Cardio e core", manualMinutes: 30,
                              items: [item("running", 1, 1200), item("plank", 3, 30), item("side-bridge", 2, 30)])
        clock.advance(-elapsed)
        var s = try await uc.start(workout: workout, member: member(World.g), viewer: viewer(), freeName: "Treino livre", replacing: false)
        clock.advance(elapsed)
        for (e, last) in [[1270], [30, 28, 25], [25, 20]].enumerated() {
            s.exercises[e].history = [ExerciseHistoryEntry(sessionId: "h-0", date: at(12, 2), workoutName: workout.name, sets: last.map { LoggedSet(durationSeconds: $0) })]
            s.exercises[e].historyRead = true
            for i in s.exercises[e].sets.indices where e < current { SessionRules.logSet(&s, exercise: e, set: i, at: clock.now) }
        }
        s.rest = nil
        s.currentIndex = current
        await store.save(s)
        return s
    }

    /// A sessão como a tela a deixa quando os históricos chegam.
    func withHistories(_ started: WorkoutSession) async -> WorkoutSession {
        var s = started
        for id in SessionRules.withoutHistory(s) {
            if let history = await uc.history(for: s, exerciseId: id) { SessionRules.withHistory(&s, exerciseId: id, history) }
        }
        await store.save(s)
        return s
    }
}

/// Exercício do catálogo do serviço semente.
/// A saved workout as the assistant leaves it: the numbers of a finished session, and what it can still take to the workout.
func savedSession(of s: WorkoutSession, id: String = "s-saved", workoutName: String?, changes: SavedChanges? = nil, canSaveAsWorkout: Bool = false,
                  note: String? = nil) -> SavedSession {
    let end = s.endedAt ?? s.startedAt
    return SavedSession(id: id, memberId: s.memberId, workoutName: workoutName, performedAt: s.startedAt, summary: SessionSummary(s, endedAt: end),
                        changes: changes, canSaveAsWorkout: canSaveAsWorkout, note: note)
}

func ex(_ id: String) -> Exercise { FakeWorkoutsGateway.exercises.first { $0.id == id }! }

func at(_ month: Int, _ day: Int, _ hour: Int = 9, _ minute: Int = 0) -> Date { FakeWorkoutsGateway.at(month, day, hour, minute) }

extension WorkoutSession {
    func index(of exerciseId: String) -> Int { exercises.firstIndex { $0.exercise.id == exerciseId }! }
}
