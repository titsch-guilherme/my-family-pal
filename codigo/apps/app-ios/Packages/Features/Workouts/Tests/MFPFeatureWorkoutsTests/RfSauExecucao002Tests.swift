import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao002Tests {
    /// Sessão do Puxar 1 no Pullover com halter (alvo 12 repetições, sem carga; última sessão com 14 kg).
    func pullover() async throws -> (World, WorkoutSession, Int) {
        let w = await World()
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        SessionRules.go(&s, to: i)
        return (w, s, i)
    }

    @Test("[RF-SAU-EXECUCAO-002] C01 Valores sugeridos")
    func suggested() async throws {
        let (_, s, i) = try await pullover()
        #expect(s.exercises[i].sets.map(\.value) == Array(repeating: LoggedSet(loadKg: 14, reps: 12), count: 3))
    }

    @Test("[RF-SAU-EXECUCAO-002] C02 Registrar com um toque")
    func oneTap() async throws {
        var (w, s, i) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.exercises[i].sets[0].done && s.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 12))
        #expect(s.exercises[i].currentSetIndex == 1)
        #expect(s.rest?.totalSeconds == 60)
    }

    @Test("[RF-SAU-EXECUCAO-002] C03 Ajustar antes de registrar")
    func adjust() async throws {
        var (w, s, i) = try await pullover()
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 14, reps: 10), at: w.clock.now)
        #expect(s.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 10))
    }

    @Test("[RF-SAU-EXECUCAO-002] C04 Registrar pela tecla de envio do teclado")
    func keyboardSend() async throws {
        // A tecla de envio do campo de repetições chama o mesmo registro do botão, com o valor digitado.
        var (w, s, i) = try await pullover()
        var typed = s.exercises[i].sets[0].value
        typed.reps = 10
        SessionRules.logCurrentSet(&s, value: typed, at: w.clock.now)
        #expect(s.exercises[i].sets[0].done && s.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 10))
    }

    @Test("[RF-SAU-EXECUCAO-002] C05 Registrar pelo check da linha")
    func rowCheck() async throws {
        var (w, s, i) = try await pullover()
        SessionRules.logSet(&s, exercise: i, set: 0, at: w.clock.now)
        #expect(s.exercises[i].sets[0].done && s.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 12))
        #expect(s.rest != nil)
    }

    @Test("[RF-SAU-EXECUCAO-002] C06 Peso corporal")
    func bodyweight() async throws {
        let w = await World()
        let s = try await w.start("w-pull1")
        let pullUp = s.exercises[0]
        #expect(pullUp.exercise.name(.ptBR) == "Barra fixa")
        #expect(!pullUp.exercise.logType.hasLoad && pullUp.exercise.logType.hasReps)
        #expect(pullUp.sets.map(\.value.reps) == [6, 5, 5, 5])
        #expect(pullUp.sets.allSatisfy { $0.value.loadKg == nil })
        #expect(pullUp.restSeconds == 120)
    }

    @Test("[RF-SAU-EXECUCAO-002] C07 Corrigir série já registrada")
    func correct() async throws {
        var (w, s, i) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.exercises[i].sets[0].record == false)
        let before = SessionSummary(s, endedAt: w.clock.now).volumeKg
        SessionRules.correct(&s, exercise: i, set: 0, value: LoggedSet(loadKg: 16, reps: 12))
        #expect(SessionSummary(s, endedAt: w.clock.now).volumeKg == before + 2 * 12 * 2)
        #expect(s.exercises[i].sets[0].record == true)
    }
}
