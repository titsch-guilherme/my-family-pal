import Foundation
import Testing
@testable import MFPFeatureWorkouts

/// Indicação de aumentar, manter ou diminuir a carga (RF-SAU-EXECUCAO-012, RN-SAU-EXECUCAO-015).
@Suite struct RfSauExecucao012Tests {
    static func day(_ d: Int) -> Date { Date(timeIntervalSince1970: 1_765_000_000 + Double(d) * 86_400) }

    /// Uma sessão com as repetições de cada série, todas na mesma carga.
    static func session(_ d: Int, _ kg: Double, _ reps: [Int]) -> ExerciseHistoryEntry {
        ExerciseHistoryEntry(sessionId: "s\(d)", date: day(d), workoutName: "Puxar 1", sets: reps.map { LoggedSet(loadKg: kg, reps: $0) })
    }

    static let targets: [Int?] = [12, 12, 12]

    @Test("[RF-SAU-EXECUCAO-012] C01 Aumentar")
    func raise() {
        let h = [Self.session(1, 14, [12, 12, 13]), Self.session(3, 14, [12, 12, 12]), Self.session(5, 14, [14, 12, 12])]
        let g = LoadSuggestion.of(h, targets: Self.targets, equipment: .dumbbellSingle)
        #expect(g == LoadSuggestion(change: .raise, loadKg: 15, currentKg: 14))
    }

    @Test("[RF-SAU-EXECUCAO-012] C02 Diminuir")
    func lower() {
        let h = [Self.session(1, 14, [12, 12, 12]), Self.session(3, 14, [12, 10, 9]), Self.session(5, 14, [11, 10, 12])]
        let g = LoadSuggestion.of(h, targets: Self.targets, equipment: .dumbbellSingle)
        #expect(g?.change == .lower && g?.loadKg == 13)
    }

    @Test("[RF-SAU-EXECUCAO-012] C03 Manter")
    func keep() {
        let h = [Self.session(1, 14, [12, 12, 12]), Self.session(3, 14, [12, 12, 10]), Self.session(5, 14, [12, 12, 11])]
        let g = LoadSuggestion.of(h, targets: Self.targets, equipment: .dumbbellSingle)
        #expect(g?.change == .keep && g?.loadKg == 14 && g?.newLoad == false)
        // Todas no alvo, mas a carga mudou no meio: mantém e diz quando subir (DEC-565 k).
        let changed = [Self.session(1, 13, [12, 12, 12]), Self.session(3, 14, [12, 12, 12]), Self.session(5, 14, [12, 12, 12])]
        #expect(LoadSuggestion.of(changed, targets: Self.targets, equipment: .dumbbellSingle)?.newLoad == true)
    }

    @Test("[RF-SAU-EXECUCAO-012] C04 Histórico insuficiente")
    func tooFew() {
        let h = [Self.session(3, 14, [12, 12, 12]), Self.session(5, 14, [12, 12, 12])]
        #expect(LoadSuggestion.of(h, targets: Self.targets, equipment: .dumbbellSingle) == nil)
    }
}

/// A indicação na tela da execução (mockado: SessionModel sobre os repositórios em memória).
@Suite struct RfSauExecucao012ScreenTests {
    /// O Pullover com halter atual, com o histórico dado (14 kg × 12 sugeridos nos campos).
    @MainActor func screen(_ history: [ExerciseHistoryEntry]) async throws -> (SessionModel, Int) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        SessionRules.go(&s, to: i)
        s.exercises[i].history = history
        s.exercises[i].historyRead = true
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        return (m, i)
    }

    static let three = [RfSauExecucao012Tests.session(1, 14, [12, 12, 12]), RfSauExecucao012Tests.session(3, 14, [12, 12, 12]),
                        RfSauExecucao012Tests.session(5, 14, [12, 13, 12])]

    @Test("[RF-SAU-EXECUCAO-012] C01 Aumentar na tela")
    @MainActor func raiseShown() async throws {
        let (m, _) = try await screen(Self.three)
        let g = try #require(m.loadSuggestion)
        #expect(g.change == .raise && m.suggestionUsable)
        #expect(g.loadKg == 15 && g.currentKg == 14)
    }

    @Test("[RF-SAU-EXECUCAO-012] C04 Histórico insuficiente na tela")
    @MainActor func noneShown() async throws {
        let (m, _) = try await screen(Array(Self.three.prefix(2)))
        #expect(m.loadSuggestion == nil)
    }

    @Test("[RF-SAU-EXECUCAO-012] C05 A sugestão não muda a carga")
    @MainActor func untilTapped() async throws {
        let (m, i) = try await screen(Self.three)
        // A indicação aparece e o campo continua com a carga da RN-SAU-EXECUCAO-003.
        #expect(m.loadSuggestion != nil && m.loadText == "14")
        #expect(m.session?.exercises[i].sets.allSatisfy { $0.value.loadKg == 14 } == true)
        // "Usar" leva 15 kg ao campo e às séries que faltam; a indicação some, porque não há o que mudar.
        m.useSuggestion()
        #expect(m.loadText == "15" && m.session?.exercises[i].sets.allSatisfy { $0.value.loadKg == 15 } == true)
        #expect(m.loadSuggestion == nil)
        // Depois da primeira série, a indicação não volta.
        #expect(m.logTyped() && m.loadSuggestion == nil)
    }

    @Test("[RF-SAU-EXECUCAO-012] C01 Sem indicação para dependente")
    @MainActor func noneForDependent() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.t)
        var s = try await w.start("w-theo-a", member: World.t)
        // Três sessões com todas as séries no alvo: para um adulto, a indicação seria aumentar.
        s.exercises[0].history = [1, 3, 5].map { RfSauExecucao012Tests.session($0, 8, [12, 12, 12]) }
        s.exercises[0].historyRead = true
        #expect(LoadSuggestion.of(s.exercises[0])?.change == .raise)
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        // Antes de ler a família vale o que ficou com a sessão; depois, a família.
        #expect(m.loadSuggestion == nil)
        await m.loadMembers()
        #expect(m.loadSuggestion == nil)
    }
}
