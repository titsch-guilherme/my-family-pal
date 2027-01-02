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
        #expect(pullUp.sets.map(\.value.reps) == [6, 5, 5])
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

    @Test("[RF-SAU-EXECUCAO-002] C10 Carga da série anterior")
    func previousLoadRule() async throws {
        var (w, s, i) = try await pullover()
        // Sem carga sugerida nas séries (exercício novo, sem sessão anterior).
        for k in s.exercises[i].sets.indices { s.exercises[i].sets[k].value.loadKg = nil }
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 20, reps: 12), at: w.clock.now)
        #expect(s.exercises[i].sets.dropFirst().map(\.value.loadKg) == [20, 20])
    }
}

/// Os campos da série atual na tela (mockado: o modelo da ExecucaoTreino com o gateway em memória).
@MainActor @Suite struct RfSauExecucao002FieldTests {
    /// A tela da sessão no Pullover com halter (14 kg × 12 sugeridos).
    @MainActor func screen() async throws -> (World, SessionModel, Int) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        SessionRules.go(&s, to: i)
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        return (w, m, i)
    }

    @Test("[RF-SAU-EXECUCAO-002] C01 Valores sugeridos nos campos")
    @MainActor func suggestedFields() async throws {
        let (_, m, _) = try await screen()
        #expect(m.loadText == "14" && m.repsText == "12" && !m.typed)
    }

    @Test("[RF-SAU-EXECUCAO-002] C03 Ajustar antes de registrar pelos campos")
    @MainActor func adjustFields() async throws {
        let (_, m, i) = try await screen()
        m.repsText = "10"
        #expect(m.logTyped())
        #expect(m.session?.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 10))
        // Os campos passam à série 2, com os valores dela.
        #expect(m.loadText == "14" && m.repsText == "12")
    }

    @Test("[RF-SAU-EXECUCAO-002] C04 Registrar pela tecla de envio do teclado")
    @MainActor func sendKey() async throws {
        // A barra do teclado numérico chama o mesmo registro do botão "Registrar série".
        let (_, m, i) = try await screen()
        m.repsText = "11"
        m.logTyped()
        let s = try #require(m.session)
        #expect(s.exercises[i].sets[0].done && s.exercises[i].sets[0].value.reps == 11 && s.rest != nil)
    }

    @Test("[RF-SAU-EXECUCAO-002] C08 Registrar ao fechar o teclado")
    @MainActor func closeKeyboard() async throws {
        let (_, m, i) = try await screen()
        m.repsText = "10"
        m.keyboardClosed()
        let s = try #require(m.session)
        #expect(s.exercises[i].sets[0].done && s.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 10))
        #expect(s.rest?.totalSeconds == 60)
        // Fechar de novo, sem digitar, não registra a série 2.
        m.keyboardClosed()
        #expect(m.session?.exercises[i].sets[1].done == false)
    }

    @Test("[RF-SAU-EXECUCAO-002] C08 O campo da folha que toma o foco não registra a série, e o digitado fica")
    @MainActor func sheetTakesTheFocus() async throws {
        let (_, m, i) = try await screen()
        m.repsText = "10"
        m.openNote()
        m.keyboardClosed()
        #expect(m.session?.exercises[i].sets[0].done == false && m.repsText == "10")
        m.sheet = nil
        m.keyboardClosed()
        #expect(m.session?.exercises[i].sets[0].done == true)
    }

    @Test("[RF-SAU-EXECUCAO-002] C09 Fechar o teclado com campo vazio")
    @MainActor func closeKeyboardEmpty() async throws {
        let (_, m, i) = try await screen()
        m.loadText = ""
        m.keyboardClosed()
        let s = try #require(m.session)
        #expect(!s.exercises[i].sets[0].done && s.rest == nil)
        #expect(!m.logTyped())
    }

    @Test("[RF-SAU-EXECUCAO-002] C10 Carga da série anterior")
    @MainActor func previousLoad() async throws {
        let (w, m, _) = try await screen()
        // Um exercício sem alvo de carga e sem sessão anterior, acrescentado hoje.
        await m.add(ex("dumbbell-shrug"))
        let i = try #require(m.session?.currentIndex)
        var s = try #require(m.session)
        SessionRules.withHistory(&s, exerciseId: s.exercises[i].exercise.id, [])
        m.flow.session = s
        m.syncFields()
        #expect(m.loadText == "")
        m.loadText = "20"; m.repsText = "12"
        #expect(m.logTyped())
        #expect(m.session?.exercises[i].sets[1].value.loadKg == 20)
        #expect(m.loadText == "20")
        _ = w
    }

    @Test("[RF-SAU-EXECUCAO-002] C11 Carga com duas casas decimais")
    @MainActor func twoDecimals() async throws {
        let (w, m, i) = try await screen()
        m.loadText = "23,75"
        #expect(m.logTyped())
        let s = try #require(m.session)
        #expect(s.exercises[i].sets[0].value.loadKg == 23.75)
        #expect(Fmt.kg(23.75) == "23,75 kg")
        let row = try #require(SessionSummary(s, endedAt: w.clock.now).exercises.first { $0.exercise.exercise.id == "dumbbell-pullover" })
        #expect(row.exercise.sets[0].value.loadKg == 23.75)
    }
    @Test("[RF-SAU-EXECUCAO-002] C02 Registrar com um toque na tela")
    @MainActor func oneTapScreen() async throws {
        let (_, m, i) = try await screen()
        m.logCurrentSet()
        let s = try #require(m.session)
        #expect(s.exercises[i].sets[0].done && s.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 12))
        #expect(s.rest?.totalSeconds == 60)
    }

    @Test("[RF-SAU-EXECUCAO-002] C05 Registrar pelo check da linha na tela")
    @MainActor func rowCheckScreen() async throws {
        let (_, m, i) = try await screen()
        m.logSet(exercise: i, set: 0)
        let s = try #require(m.session)
        #expect(s.exercises[i].sets[0].done && s.rest != nil)
    }

    @Test("[RF-SAU-EXECUCAO-002] C06 Peso corporal na tela")
    @MainActor func bodyweightScreen() async throws {
        let (_, m, _) = try await screen()
        m.go(to: 0)
        m.syncFields()
        #expect(m.loadText == "" && m.repsText == "6")
        #expect(m.logTyped())
        let set = try #require(m.session?.exercises[0].sets[0])
        #expect(set.done && set.value.loadKg == nil && set.value.reps == 6)
    }

    @Test("[RF-SAU-EXECUCAO-002] C07 Corrigir série já registrada na tela")
    @MainActor func correctScreen() async throws {
        let (_, m, i) = try await screen()
        m.logCurrentSet()
        m.edit(exercise: i, set: 0, value: LoggedSet(loadKg: 16, reps: 12))
        let set = try #require(m.session?.exercises[i].sets[0])
        #expect(set.done && set.value == LoggedSet(loadKg: 16, reps: 12) && set.record)
    }

    @Test("[RF-SAU-EXECUCAO-002] C01 Valores sugeridos quando o histórico chega depois da tela")
    @MainActor func lateHistory() async throws {
        let (_, m, i) = try await screen()
        // Sem alvo de carga e com o histórico ainda por ler, o campo abre em branco.
        var s = try #require(m.session)
        s.exercises[i].historyRead = false
        for k in s.exercises[i].sets.indices { s.exercises[i].sets[k].value.loadKg = nil }
        m.flow.session = s
        m.syncFields()
        #expect(m.loadText == "" && !m.typed)
        // Repetições já digitadas ficam; a carga da última vez aparece no campo.
        m.repsText = "10"
        SessionRules.withHistory(&s, exerciseId: s.exercises[i].exercise.id, [RfSauExecucao012Tests.session(1, 20, [12, 12, 12])])
        m.flow.session = s
        m.syncFields()
        #expect(m.loadText == "20" && m.repsText == "10")
        #expect(m.logTyped())
        #expect(m.session?.exercises[i].sets[0].value == LoggedSet(loadKg: 20, reps: 10))
    }

    @Test("[RF-SAU-EXECUCAO-002] C03 Valores que o serviço não aceita não são registrados", arguments: [("14", "0"), ("14", "201"), ("1000", "12")])
    @MainActor func outOfRange(_ load: String, _ reps: String) async throws {
        let (_, m, i) = try await screen()
        m.loadText = load; m.repsText = reps
        #expect(!m.logTyped())
        #expect(m.session?.exercises[i].sets[0].done == false)
    }
}
