import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino011Tests {
    @Test("[RF-SAU-TREINO-011] C01 Séries diferentes")
    func differentSets() async throws {
        let w = await World()
        var legs = await w.workout("w-legs1")
        legs.items[1].sets = [SetTarget(reps: 12, loadKg: 140), SetTarget(reps: 12, loadKg: 150), SetTarget(reps: 10, loadKg: 150)]
        try await w.uc.updateWorkout(legs, member: w.member(World.g), viewer: w.viewer())
        let saved = await w.workout("w-legs1").items[1].sets
        #expect(saved.map(\.reps) == [12, 12, 10])
        #expect(saved.map(\.loadKg) == [140, 150, 150])
    }

    @Test("[RF-SAU-TREINO-011] C02 Séries iguais")
    func sameSets() async {
        let w = await World()
        let press = await w.workout("w-legs1").items[1]
        #expect(press.sets == Array(repeating: SetTarget(reps: 12, loadKg: 150), count: 3))
    }

    @Test("[RF-SAU-TREINO-011] C03 Ajuste em lote")
    func applyForward() {
        let sets = [SetTarget(reps: 12, loadKg: 140), SetTarget(reps: 12, loadKg: 150), SetTarget(reps: 10, loadKg: 150)]
        let out = WorkoutRules.applyLoadForward(sets, from: 0)
        #expect(out.map(\.loadKg) == [140, 140, 140])
        #expect(out.map(\.reps) == [12, 12, 10])
    }

    @Test("[RF-SAU-TREINO-011] C01 Séries diferentes: o alvo por tempo se digita e aparece como na execução (RN-SAU-EXECUCAO-017, DIV-2300)")
    @MainActor func typedTimes() {
        let plank = Exercise(id: "plank", names: .init("Prancha"), primary: [], equipment: .bodyweight, logType: .duration, origin: .base)
        let shown = [45, 60, 90, 3_900]
        let item = WorkoutItem(id: "a", exercise: plank, sets: shown.map { SetTarget(durationSeconds: $0) })
        #expect(SetsSheet.reps(of: item) == ["45 s", "1:00", "1:30", "1:05:00"])
        func seconds(_ reps: [String]) -> [Int?] {
            SetsSheet.targets(loads: reps.map { _ in "" }, reps: reps, logType: .duration).map(\.durationSeconds)
        }
        // Opened and saved without a change, each set keeps its time.
        #expect(seconds(SetsSheet.reps(of: item)) == shown)
        #expect(seconds(["45", "45 s", "1:30", "1:05:00"]) == [45, 45, 90, 3_900])
        #expect(!SetsSheet.unreadableTime(["45", "45 s", "1:30", "1:05:00", ""], logType: .duration))
        for wrong in ["abc", "1:75", "0", "7:00:00"] { #expect(SetsSheet.unreadableTime(["1:00", wrong], logType: .duration), "\(wrong)") }
        // Repetitions are not a time.
        #expect(!SetsSheet.unreadableTime(["10", "abc"], logType: .weightReps))
        #expect(SetsSheet.targets(loads: ["60"], reps: ["10"], logType: .weightReps) == [SetTarget(reps: 10, loadKg: 60)])
    }
}
