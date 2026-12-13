import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao004Tests {
    func pullover() async throws -> (World, WorkoutSession) {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        return (w, s)
    }

    @Test("[RF-SAU-EXECUCAO-004] C01 Descanso automático")
    func automatic() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        let rest = try #require(s.rest)
        #expect(rest.totalSeconds == 60)
        #expect(rest.remaining(at: w.clock.now) == 60)
        w.clock.advance(2)
        #expect(rest.remaining(at: w.clock.now) == 58)
    }

    @Test("[RF-SAU-EXECUCAO-004] C02 Ajustar e pular")
    func adjustAndSkip() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.adjustRest(&s, by: 15, at: w.clock.now)
        #expect(s.rest?.remaining(at: w.clock.now) == 75)
        SessionRules.adjustRest(&s, by: -15 * 10, at: w.clock.now)
        #expect(s.rest?.remaining(at: w.clock.now) == 0)
        SessionRules.adjustRest(&s, by: 15 * 50, at: w.clock.now)
        #expect(s.rest?.remaining(at: w.clock.now) == 600)
        SessionRules.skipRest(&s)
        #expect(s.rest == nil)
        #expect(s.current?.currentSetIndex == 1)
    }

    @Test("[RF-SAU-EXECUCAO-004] C03 Fim do descanso com o app em segundo plano")
    func background() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.persist(s, language: .ptBR)
        // O fim do descanso é um instante absoluto: o aviso local é marcado para ele, mesmo com o app suspenso.
        let glance = try #require(await w.alerts.updates.last.flatMap { SessionGlance($0, language: .ptBR) })
        #expect(glance.exerciseName == "Pullover com halter")
        #expect(glance.setNumber == 3 && glance.setCount == 3)
        #expect(glance.restEndsAt == w.clock.now.addingTimeInterval(60))
        w.clock.advance(5 * 60)
        #expect(s.rest?.remaining(at: w.clock.now) == 0)
    }

    @Test("[RF-SAU-EXECUCAO-004] C04 Treino visível fora do app (apps mobile)")
    func liveActivity() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.persist(s, language: .ptBR)
        let glance = try #require(SessionGlance(s, language: .ptBR))
        #expect(glance.workoutName == "Puxar 1")
        #expect(glance.loadKg == 14 && glance.reps == 12)
        #expect(glance.restTotalSeconds == 60)
        #expect(await w.alerts.updates.count == 1)
        // "Pular descanso" e "+15 s" fora do app mexem na mesma sessão.
        SessionRules.adjustRest(&s, by: 15, at: w.clock.now)
        #expect(SessionGlance(s, language: .ptBR)?.restEndsAt == w.clock.now.addingTimeInterval(75))
        _ = try await w.uc.save(s)
        #expect(await w.alerts.ended == 1)
    }

    @Test("[RF-SAU-EXECUCAO-004] C05 Web sem segundo plano")
    func webOnly() async throws {
        // No iOS há segundo plano: o aviso fora do app vale (C03/C04); a permissão é pedida na primeira sessão guiada.
        let w = await World(decided: false)
        #expect(await w.alerts.notificationsDecided() == false)
        _ = try await w.start("w-pull1")
        #expect(await w.alerts.permissionRequests == 0)
        #expect(await w.alerts.requestNotifications())
        #expect(await w.alerts.notificationsDecided())
    }

    @Test("[RF-SAU-EXECUCAO-004] C06 Superset")
    func superset() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "barbell-curl"))
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest == nil)
        #expect(s.current?.exercise.id == "triceps-rope-pushdown")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest?.totalSeconds == 150)
    }

    @Test("[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos")
    func sound() {
        #expect((0...10).filter(RestCues.pulse) == [1, 2, 3])
    }

    @Test("[RF-SAU-EXECUCAO-004] C08 Movimento reduzido")
    func reducedMotion() async throws {
        // O contador é um número derivado do instante final: sem animação, ele só troca de valor a cada segundo.
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        let rest = try #require(s.rest)
        let values = (0...61).map { rest.remaining(at: w.clock.now.addingTimeInterval(Double($0))) }
        #expect(values.first == 60 && values.last == 0)
        #expect(zip(values, values.dropFirst()).allSatisfy { $0 - $1 <= 1 })
    }
}
