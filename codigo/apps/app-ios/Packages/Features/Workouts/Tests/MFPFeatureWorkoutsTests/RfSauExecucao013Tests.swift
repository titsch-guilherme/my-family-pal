import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureWorkouts

// RF-SAU-EXECUCAO-013 Carga na unidade do usuário no iOS: o serviço guarda kg com duas casas; a tela mostra e recebe lb
// com até uma (RN-SAU-EXECUCAO-016, DEC-647). Cada cenário roda com lb na própria tarefa (as outras suítes, em paralelo,
// ficam com a unidade do app).

@Suite struct RfSauExecucao013Tests {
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
        // O iPhone ainda não sugere carga (etapa B); o passo vale para a carga digitada: 135 lb + 5 lb é 140 lb.
        await inPounds {
            #expect(Fmt.shownLoad(Fmt.storedLoad(135 + 5)) == 140)
            #expect(Fmt.shownLoad(Fmt.storedLoad(30.9 + 2)) == 32.9)
        }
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
