import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureWorkouts

// RF-SAU-EXECUCAO-013 Carga na unidade do usuário no iOS: o serviço guarda kg com duas casas; a tela mostra e recebe lb
// com até uma (RN-SAU-EXECUCAO-016, DEC-647). Cada cenário roda com lb na própria tarefa (as outras suítes, em paralelo,
// ficam com a unidade do app).

@MainActor @Suite struct RfSauExecucao013Tests {
    private func inPounds(_ body: () async throws -> Void) async rethrows {
        try await UnitsInUse.$override.withValue(.imperial) { try await body() }
    }

    @Test("[RF-SAU-EXECUCAO-013] C01 Carga sugerida em libras") func suggestedInPounds() async {
        await inPounds {
            #expect(Fmt.shownLoad(14) == 30.9)
            #expect(Fmt.kg(14) == "\(Fmt.number(30.9)) lb")
            #expect(Fmt.loadUnit == "lb")
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C02 Registrar em libras") func loggedInPounds() async {
        await inPounds {
            #expect(Fmt.storedLoad(135) == 61.23)
            #expect(Fmt.shownLoad(61.23) == 135)
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C03 Botões de passo em libras") func stepsInPounds() async {
        // 5 lb na barra e na máquina, 2 lb nos halteres, sobre a carga como a tela mostra: 135 lb + 5 lb é 140 lb.
        #expect(LoadSuggestion.stepLoad(61.23, .barbell, 1, inPounds: true) == 63.5)
        #expect(LoadSuggestion.stepLoad(61.23, .machine, -1, inPounds: true) == 58.97)
        #expect(LoadSuggestion.stepLoad(14, .dumbbellPair, 1, inPounds: true) == 14.92)
        #expect(LoadSuggestion.stepLoad(14, .dumbbellPair, 1) == 15)
        await inPounds { #expect(Fmt.shownLoad(63.5) == 140 && Fmt.shownLoad(14.92) == 32.9) }
        let h = [RfSauExecucao012Tests.session(1, 14, [12, 12, 12]), RfSauExecucao012Tests.session(3, 14, [12, 12, 12]),
                 RfSauExecucao012Tests.session(5, 14, [12, 12, 12])]
        let raise = LoadSuggestion.of(h, targets: RfSauExecucao012Tests.targets, equipment: .dumbbellPair, inPounds: true)
        #expect(raise?.change == .raise && raise?.loadKg == 14.92)
    }

    @Test("[RF-SAU-EXECUCAO-013] C04 Alvo do treino em libras") func targetInPounds() async throws {
        try await inPounds {
            #expect(Fmt.target([SetTarget(reps: 12, loadKg: 100), SetTarget(reps: 12, loadKg: 100), SetTarget(reps: 12, loadKg: 100)])
                    .hasSuffix("\(Fmt.number(220.5)) lb"))
            // 225 lb digitadas ficam 102,06 kg, que o treino aceita (o contrato pede múltiplo de 0,01).
            let w = await World()
            var legs = await w.workout("w-legs1")
            legs.items[1].sets = [SetTarget(reps: 12, loadKg: Fmt.storedLoad(225))]
            try await w.uc.updateWorkout(legs, member: w.member(World.g), viewer: w.viewer())
            #expect(await w.workout("w-legs1").items[1].sets.map(\.loadKg) == [102.06])
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C05 Volume e recordes em libras") func volumeInPounds() async {
        await inPounds {
            #expect(Fmt.integer(Fmt.shownLoad(6748)) == Fmt.integer(14876.8))
            #expect(Fmt.kg(19.5) == "\(Fmt.number(43)) lb")
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C06 Treino de outro membro na unidade de quem vê") func viewerUnits() async {
        // A unidade é a de quem usa o app (UnitsInUse), nunca a do dono do treino.
        await inPounds { #expect(Fmt.kg(45) == "\(Fmt.number(99.2)) lb") }
        #expect(UnitsInUse.$override.withValue(.international) { Fmt.kg(45) } == "\(Fmt.number(45)) kg")
    }
}

/// As cargas em lb na tela da execução e no resumo (mockado: SessionModel e SummaryModel sobre os repositórios em memória).
@MainActor @Suite struct RfSauExecucao013ScreenTests {
    @MainActor private func inPounds(_ body: @MainActor () async throws -> Void) async rethrows {
        try await UnitsInUse.$override.withValue(.imperial) { try await body() }
    }

    @Test("[RF-SAU-EXECUCAO-013] C01 Carga sugerida em libras na tela")
    @MainActor func suggestedShown() async throws {
        try await inPounds {
            // O Pullover com halter vem com 14 kg por halter: o campo da série 1 mostra 30,9.
            let (m, _) = try await RfSauExecucao012ScreenTests().screen([])
            #expect(m.loadText == Fmt.number(30.9))
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C02 Registrar em libras na tela")
    @MainActor func loggedShown() async throws {
        try await inPounds {
            let (m, i) = try await RfSauExecucao012ScreenTests().screen([])
            m.loadText = "135"
            #expect(m.logTyped())
            #expect(m.session?.exercises[i].sets[0].value.loadKg == 61.23)
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C03 Botões de passo em libras na tela")
    @MainActor func stepShown() async throws {
        try await inPounds {
            let (m, i) = try await RfSauExecucao012ScreenTests().screen(RfSauExecucao012ScreenTests.three)
            let g = try #require(m.loadSuggestion)
            // 30,9 lb + 2 lb nos halteres: 32,9 lb, guardados como 14,92 kg.
            #expect(g.change == .raise && g.loadKg == 14.92 && Fmt.kg(g.loadKg) == "\(Fmt.number(32.9)) lb")
            m.useSuggestion()
            #expect(m.loadText == Fmt.number(32.9) && m.session?.exercises[i].sets.allSatisfy { $0.value.loadKg == 14.92 } == true)
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C04 Alvo do treino em libras na tela")
    @MainActor func targetShown() async throws {
        try await inPounds {
            let w = await World()
            // O alvo guardado em 100 kg volta do treino e aparece em lb.
            var legs = await w.workout("w-legs1")
            legs.items[1].sets = Array(repeating: SetTarget(reps: 12, loadKg: 100), count: 3)
            try await w.uc.updateWorkout(legs, member: w.member(World.g), viewer: w.viewer())
            let press = await w.workout("w-legs1").items[1]
            #expect(Fmt.target(press.sets).hasSuffix("\(Fmt.number(220.5)) lb"))
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C05 Volume e recordes em libras na tela")
    @MainActor func volumeShown() async throws {
        try await inPounds {
            let (_, s) = try await RfSauExecucao007ScreenTests().summaryScreen { m, f in
                m.go(to: f.session!.index(of: "dumbbell-pullover"))
                for _ in 0..<3 { m.logCurrentSet(LoggedSet(loadKg: 14, reps: 12)); m.skipRest() }
            }
            // 3 × 12 × 14 kg por halter, nos dois halteres: 1.008 kg, 2.222 lb.
            #expect(s.volumeKg == 1_008 && Fmt.integer(Fmt.shownLoad(s.volumeKg)) == Fmt.integer(2_222.3))
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C06 Treino de outro membro na unidade de quem vê na tela")
    @MainActor func otherMemberShown() async throws {
        try await inPounds {
            // O treino de Marina, aberto por quem usa lb: as cargas aparecem em lb.
            let w = await World()
            let f = WorkoutsFlow(memberId: World.m)
            f.session = try await w.start("w-marina-a", member: World.m)
            let m = SessionModel(useCases: w.uc, flow: f)
            m.syncFields()
            let kg = try #require(m.session?.current?.sets.first?.value.loadKg)
            #expect(m.loadText == Fmt.number(Fmt.shownLoad(kg)) && Fmt.loadUnit == "lb")
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C01 A carga sugerida registrada sem digitar não muda")
    @MainActor func untouchedLoadStays() async throws {
        try await inPounds {
            // 14 kg aparecem como 30,9 lb; reler o texto daria 14,02 kg e um recorde que não houve.
            let (m, i) = try await RfSauExecucao012ScreenTests().screen(RfSauExecucao012ScreenTests.three)
            m.repsText = "11"
            #expect(m.logTyped())
            let set = try #require(m.session?.exercises[i].sets[0])
            #expect(set.value == LoggedSet(loadKg: 14, reps: 11) && !set.record)
        }
    }

    @Test("[RF-SAU-EXECUCAO-013] C02 Carga de mil libras ou mais nos campos")
    @MainActor func thousandPounds() async throws {
        try await inPounds {
            let (m, i) = try await RfSauExecucao012ScreenTests().screen([])
            var s = try #require(m.session)
            // 1.000 lb: com o separador de milhar no campo, a leitura daria 1 lb.
            SessionRules.applyLoad(&s, exercise: i, kg: 453.59)
            m.flow.session = s
            m.syncFields()
            #expect(m.loadText == "1000" && SessionModel.load(m.loadText) == 1_000)
        }
    }
}
