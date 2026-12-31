import Foundation
import MFPContracts
import MFPTesting
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// The FinishWorkoutSession the iOS app sends is the shared fixture of `codigo/contratos/health/fixtures`, which the
/// health service runs through the real command (cr01 SAU-001, SAU-017), and a refused save never loses the workout
/// (cr01 SAU-002).
@Suite struct FinishBodyContractTests {
    static let start = ISO8601DateFormatter().date(from: "2026-12-08T10:00:00Z")!

    static func fixtureSession() -> WorkoutSession {
        let at = { (minutes: Double) in start.addingTimeInterval(minutes * 60) }
        let bench = SessionExercise(id: "e-1", exercise: ex("barbell-bench-press"), sets: [
            SessionSet(target: SetTarget(reps: 10, loadKg: 60), value: LoggedSet(loadKg: 60, reps: 10), done: true, completedAt: at(5)),
            SessionSet(target: SetTarget(reps: 10, loadKg: 60), value: LoggedSet(loadKg: 60, reps: 10)),
            SessionSet(target: SetTarget(reps: 8, loadKg: 62.5), value: LoggedSet(loadKg: 62.5, reps: 8), done: true, completedAt: at(12)),
        ], restSeconds: 90)
        let plank = SessionExercise(id: "e-2", exercise: ex("plank"), sets: [
            SessionSet(target: SetTarget(durationSeconds: 45), value: LoggedSet(durationSeconds: 45), done: true, completedAt: at(20)),
        ], restSeconds: 60, addedToday: true)
        var s = WorkoutSession(id: "S-FIXTURE-IOS", memberId: "guilherme", recordedBy: "guilherme", workoutId: nil, workoutName: "Treino livre",
                               startedAt: start, exercises: [bench, plank])
        s.lastActivityAt = at(40)
        s.endedAt = at(40)
        return s
    }

    static func json(_ data: Data) throws -> NSDictionary {
        try #require(try JSONSerialization.jsonObject(with: data) as? NSDictionary)
    }

    @Test("[RF-SAU-EXECUCAO-009] C02 the Finish body is the shared fixture the service accepts")
    func fixture() throws {
        let url = try ContractSchema.url("health", "fixtures", "FinishWorkoutSession").deletingLastPathComponent()
            .appendingPathComponent("FinishWorkoutSession.ios.json")
        let fixture = try #require(try Self.json(Data(contentsOf: url))["body"] as? NSDictionary)
        let request = HTTPWorkoutsGateway.finishRequest(Self.fixtureSession(), familyId: "f-1", options: .init())
        let body = NSMutableDictionary(dictionary: try Self.json(JSONEncoder().encode(request)))
        body.removeObject(forKey: "familyId")
        // MFP_UPDATE_FIXTURES=1 swift test: writes the body this build sends; then run the service test before committing.
        if ProcessInfo.processInfo.environment["MFP_UPDATE_FIXTURES"] == "1" {
            let file: NSDictionary = ["body": body, "expect": ["setCount": 3]]
            try JSONSerialization.data(withJSONObject: file, options: [.prettyPrinted, .sortedKeys]).write(to: url)
        }
        #expect(body == fixture, "The body changed: if the service accepts the new one (rf-sau-execucao-contrato.test.ts), write it to \(url.path): \(body)")
    }

    @Test("cr01 SAU-001 every set goes in its place, and only done sets say when they were logged (DIV-165)")
    func completedAt() throws {
        let request = HTTPWorkoutsGateway.finishRequest(Self.fixtureSession(), familyId: "f-1", options: .init())
        let sets = request.exercises[0].sets
        #expect(sets.map(\.setIndex) == [0, 1, 2])
        #expect(sets.map { $0.completedAt != nil } == [true, false, true])
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 O corpo diz o que foi trocado e o que foi acrescentado hoje (DIV-166)")
    func replaced() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.swap(&s, to: ex("dumbbell-pullover"), history: nil)
        SessionRules.addExercise(&s, ex("plank"), id: "novo", history: nil)
        let data = try JSONEncoder().encode(HTTPWorkoutsGateway.finishRequest(s, familyId: "f-1", options: .init(updateWorkout: true)))
        let sent = try #require(try Self.json(data)["exercises"] as? [NSDictionary])
        #expect(sent[0]["replacesExerciseId"] as? String == "pull-up")
        #expect(sent[1]["exerciseId"] as? String == "plank" && sent[1]["replacesExerciseId"] is NSNull)
        // O que veio do treino e não mudou não leva o campo.
        #expect(sent.dropFirst(2).allSatisfy { $0["replacesExerciseId"] == nil })
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 O corpo leva a versão do treino que a sessão copiou, e só quando o serviço a disse (DIV-2349)", arguments: [3, nil] as [Int?])
    func workoutVersion(version: Int?) async throws {
        let w = await World()
        if let version { await w.gateway.setVersion("w-pull1", version) }
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        // As kept on the device, where the session waits for the network.
        let kept = try JSONDecoder().decode(WorkoutSession.self, from: JSONEncoder().encode(s))
        let sent = try Self.json(JSONEncoder().encode(HTTPWorkoutsGateway.finishRequest(kept, familyId: "f-1", options: .init())))
        #expect(sent["workoutVersion"] as? Int == version)
        // An older service refuses the field, even null.
        #expect((sent["workoutVersion"] == nil) == (version == nil))
    }

    @Test("[RF-SAU-EXECUCAO-004] C10 O novo descanso vai com o treino salvo (DIV-230)")
    func restSent() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        let before = s.exercises[0].restSeconds
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.adjustRest(&s, by: 15, at: w.clock.now)
        SessionRules.keepRest(&s, at: w.clock.now)
        let request = HTTPWorkoutsGateway.finishRequest(s, familyId: "f-1", options: .init(updateWorkout: true))
        #expect(request.updateWorkout == true && request.exercises[0].restSeconds == before + 15)
    }

    @Test("cr01 SAU-002 a save the service refuses keeps the session on the device")
    func refusedKeepsTheSession() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.persist(s, language: .ptBR)
        await w.gateway.refuseFinish(WorkoutsError(.validation, "no-sets-done"))
        await #expect(throws: WorkoutsError.self) { try await w.uc.save(s) }
        #expect(await w.uc.ongoing(memberId: World.g)?.id == s.id, "the session is still open to retry or discard")
        #expect(await w.store.pendingUploads().isEmpty)
        await w.gateway.refuseFinish(nil)
        #expect(try await w.uc.save(s) == .saved)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
    }

    @Test("cr01 SAU-002 a queued session the service refuses by rule leaves the queue; a network failure keeps it")
    func syncDropsOnlyDefinitiveRefusals() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.gateway.setOffline(true)
        #expect(try await w.uc.save(s) == .savedOffline)
        await w.uc.syncPending()
        #expect(await w.store.pendingUploads().count == 1)
        await w.gateway.setOffline(false)
        await w.gateway.refuseFinish(WorkoutsError(.validation, "invalid"))
        await w.uc.syncPending()
        #expect(await w.store.pendingUploads().isEmpty)
    }
}
